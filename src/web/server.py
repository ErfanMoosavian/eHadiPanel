"""Local web edition: a Starlette app that serves the existing UI and exposes the
``AppAPI`` methods as authenticated, permission-checked RPC calls.

The browser gets a ``window.pywebview.api`` shim (see ``web_shim.js``), so the
current front-end keeps working without a rewrite.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import math
import os
import queue
import re
import secrets
import shutil
import tempfile
import threading
import time
from pathlib import Path
from typing import Any, Callable

from starlette.applications import Starlette
from starlette.requests import Request
from starlette.middleware import Middleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.responses import FileResponse, HTMLResponse, JSONResponse, RedirectResponse, Response, StreamingResponse
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles

from src.web import permissions as P
from src.web import payload_filter as PF
from src.web.id_validator import validate_identity_code
from src.web.ops_routes import build_ops_routes
from src.web.ops_phase3_routes import build_phase3_routes
from src.web.ops_forms_routes import build_forms_routes
from src.web.ops_phase5_routes import build_phase5_routes
from src.web.ops_phase6_routes import build_phase6_routes
from src.web.ops_workflow_routes import build_workflow_routes
from src.web.rbac_store import RbacStore
from src.web.rbac_routes import build_rbac_routes
from src.web.auth import AuthStore, User

WEB_DIR = Path(__file__).resolve().parent.parent / "ui" / "web"
SHIM = Path(__file__).resolve().parent / "web_shim.js"
LOGIN = Path(__file__).resolve().parent / "login.html"
TAXONOMY_PAGE = Path(__file__).resolve().parent / "taxonomy.html"
OVERRIDES_CSS = Path(__file__).resolve().parent / "web_overrides.css"
_VOICE_SCRIPT_RX = re.compile(r'<script[^>]+voice_copilot\.js[^>]*>\s*</script>', re.I)
COOKIE = "ehadi_session"
MAX_BODY = 12 * 1024 * 1024
DESKTOP_MSG = "این قابلیت در نسخه وب هنوز فعال نیست (نیاز به دیالوگ فایل یا سیستم‌عامل دارد)."
_STREAM_ID_RX = re.compile(r'"stream_id"\s*:\s*"([^"]{1,80})"')
_ID_RX = re.compile(r"^[0-9a-f]{16}$")
_BAD_NAME_RX = re.compile(r'[\\/:*?"<>|\x00-\x1f]')
DOWNLOAD_TTL = 15 * 60
STAGING_TTL = 3600
_ctx = threading.local()  # per-RPC-call file context (see WebWindow.create_file_dialog)
_SAFE_TABLE_RX = re.compile(r'^[^"\';\\\x00-\x1f]{1,160}$')


def _clean(o: Any) -> Any:
    """JSON-safe copy: NaN/inf -> None, unknown types -> str."""
    if isinstance(o, float):
        return None if (math.isnan(o) or math.isinf(o)) else o
    if isinstance(o, dict):
        return {str(k): _clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple, set)):
        return [_clean(v) for v in o]
    if o is None or isinstance(o, (str, int, bool)):
        return o
    return str(o)


def _json(data: Any, status: int = 200) -> Response:
    return Response(json.dumps(_clean(data), ensure_ascii=False), status_code=status, media_type="application/json")


def safe_name(name: str, default: str = "file") -> str:
    base = Path(str(name or "").replace("\\", "/")).name
    base = _BAD_NAME_RX.sub("_", base).strip(" .")[:150]
    return base or default


class CallFiles:
    def __init__(self, out_dir: Path, staged: list[Path]) -> None:
        self.out_dir, self.staged = out_dir, staged


def disable_desktop_side_effects() -> None:
    """The desktop code calls os.startfile() after exporting; in the web edition the browser downloads instead."""
    os.startfile = lambda *a, **k: None  # type: ignore[attr-defined]


class StreamHub:
    """Routes AI stream events only to the session that started the stream."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._queues: dict[str, queue.Queue] = {}          # token -> queue
        self._owner: dict[str, str] = {}                    # stream_id -> token

    def subscribe(self, token: str) -> queue.Queue:
        with self._lock:
            return self._queues.setdefault(token, queue.Queue(maxsize=2000))

    def drop(self, token: str) -> None:
        with self._lock:
            self._queues.pop(token, None)
            for k in [k for k, v in self._owner.items() if v == token]:
                self._owner.pop(k, None)

    def claim(self, stream_id: str, token: str) -> None:
        with self._lock:
            self._owner[stream_id] = token

    def publish(self, stream_id: str, packet: dict) -> None:
        with self._lock:
            q = self._queues.get(self._owner.get(stream_id, ""))
        if q is not None:
            try:
                q.put_nowait(packet)
            except queue.Full:
                pass


class WebWindow:
    """Stands in for the pywebview window: ``AppAPI`` pushes AI tokens via ``evaluate_js``."""

    def __init__(self, hub: StreamHub) -> None:
        self.hub = hub

    def evaluate_js(self, js: str) -> None:
        start = js.find("(", js.find("__onAiStreamEvent(") if "__onAiStreamEvent(" in js else 0)
        end = js.rfind(")")
        if start < 0 or end <= start:
            return
        try:
            packet = json.loads(js[start + 1:end])
        except Exception:
            return
        sid = str(packet.get("stream_id", ""))
        if sid:
            self.hub.publish(sid, packet)

    def create_file_dialog(self, dialog_type: Any = None, directory: str = "", allow_multiple: bool = False,
                           save_filename: str = "", file_types: Any = ()) -> Any:
        """Web replacement for the native dialogs.

        SAVE (recognised by ``save_filename``): hand back a path inside this call's temp folder; the
        file is then offered to the browser as a download.
        OPEN: hand back the files the browser uploaded for this call, or None (= cancelled).
        """
        files = getattr(_ctx, "files", None)
        if files is None:
            return None
        if save_filename:
            return (str(files.out_dir / safe_name(save_filename)),)
        return tuple(str(p) for p in files.staged) or None

    def __getattr__(self, name: str) -> Callable[..., None]:  # minimize(), destroy(), ...
        return lambda *a, **k: None


def create_app(api: Any, auth: AuthStore, secure_cookie: bool = False, audit: Callable[..., None] | None = None,
               work_dir: Path | str | None = None, max_upload_mb: int | None = None,
               services: list[Any] | tuple[Any, ...] = ()) -> Starlette:
    hub = StreamHub()
    work = Path(work_dir) if work_dir else Path(tempfile.mkdtemp(prefix="ehadi_web_"))
    (work / "staging").mkdir(parents=True, exist_ok=True)
    (work / "out").mkdir(parents=True, exist_ok=True)
    max_upload = (max_upload_mb or int(os.environ.get("EHADI_MAX_UPLOAD_MB", "1024"))) * 1024 * 1024
    downloads: dict[str, dict] = {}
    rbac = RbacStore(auth.db_path)
    P.bind_rbac_store(rbac)
    dl_lock = threading.Lock()
    rpc_cache_lock = threading.Lock()
    rpc_cache: dict[str, tuple[float, Any]] = {}
    rpc_inflight: dict[str, threading.Event] = {}
    CACHED_READ_RPCS = frozenset({
        'get_executive_analytics', 'get_bi_dashboard', 'get_dashboard_stats',
        'get_event_pipelines', 'get_data_health', 'get_letters', 'get_decisions',
    })
    RPC_CACHE_TTL = 1800.0
    NON_MUTATING_RPCS = frozenset({
        'log_frontend_error', 'run_health_check', 'check_ai_status', 'ping',
        'export_filtered_participants_excel', 'export_bi_excel', 'export_executive_report',
        'get_teacher_profile', 'get_participant_profile',
    })
    def _role_bucket(role_name: str) -> str:
        if PF.is_scoped_role(role_name):
            return 'scoped:' + role_name
        return 'full_fin' if PF.can_view_finance(role_name) else 'full_nofin'

    def sweep() -> None:
        now = time.time()
        with dl_lock:
            for k in [k for k, v in downloads.items() if v["expires"] < now]:
                shutil.rmtree(downloads.pop(k)["dir"], ignore_errors=True)
        for root in ((work / "staging").glob("*/*"), (work / "out").glob("*")):
            for d in root:
                try:
                    if d.is_dir() and now - d.stat().st_mtime > STAGING_TTL:
                        shutil.rmtree(d, ignore_errors=True)
                except OSError:
                    pass

    def staging_root(token: str) -> Path:
        return work / "staging" / hashlib.sha256(token.encode()).hexdigest()[:16]
    if hasattr(api, "set_window"):
        api.set_window(WebWindow(hub))

    def log(action: str, status: str, user: User | None, **details: Any) -> None:
        if audit:
            audit(action, "web", status, {"user": user.username if user else "-", **details})

    def current(request: Request) -> User | None:
        return auth.user_for_token(request.cookies.get(COOKIE))

    def client_ip(request: Request) -> str:
        return request.client.host if request.client else ""

    # ---- pages -----------------------------------------------------------
    async def index(request: Request) -> Response:
        if not current(request):
            return RedirectResponse("/login", status_code=303)
        html = (WEB_DIR / "index.html").read_text(encoding="utf-8")
        shim_tag = '<script src="/__web/web_shim.js"></script>'
        css_tag = '<link rel="stylesheet" href="/__web/web_overrides.css">'
        html = html.replace("<head>", "<head>" + shim_tag, 1) if "<head>" in html else shim_tag + html
        html = html.replace("</head>", css_tag + "</head>", 1) if "</head>" in html else html + css_tag
        html = _VOICE_SCRIPT_RX.sub("", html)
        return HTMLResponse(html, headers={"Cache-Control": "no-store"})

    async def login_page(request: Request) -> Response:
        return HTMLResponse(LOGIN.read_text(encoding="utf-8"), headers={"Cache-Control": "no-store"})

    async def taxonomy_page(request: Request) -> Response:
        if not current(request):
            return RedirectResponse("/login", status_code=303)
        html = TAXONOMY_PAGE.read_text(encoding="utf-8")
        return HTMLResponse(html, headers={"Cache-Control": "no-store"})

    async def shim(request: Request) -> Response:
        return FileResponse(SHIM, media_type="application/javascript", headers={"Cache-Control": "no-store"})

    async def overrides_css(request: Request) -> Response:
        return FileResponse(OVERRIDES_CSS, media_type="text/css", headers={"Cache-Control": "no-store"})

    # ---- auth API --------------------------------------------------------
    async def api_login(request: Request) -> Response:
        try:
            body = await request.json()
        except Exception:
            return _json({"ok": False, "error": "درخواست نامعتبر."}, 400)
        token = await asyncio.to_thread(auth.login, str(body.get("username", "")), str(body.get("password", "")), client_ip(request))
        if not token:
            log("login", "denied", None, username=str(body.get("username", ""))[:40], ip=client_ip(request))
            return _json({"ok": False, "error": "نام کاربری یا رمز عبور درست نیست، یا حساب موقتاً قفل شده است."}, 401)
        user = auth.user_for_token(token)
        log("login", "ok", user, ip=client_ip(request))
        resp = _json({"ok": True})
        resp.set_cookie(COOKIE, token, httponly=True, samesite="strict", secure=secure_cookie, max_age=12 * 3600, path="/")
        return resp

    async def api_logout(request: Request) -> Response:
        user = current(request)
        auth.logout(request.cookies.get(COOKIE))
        hub.drop(request.cookies.get(COOKIE, ""))
        log("logout", "ok", user)
        resp = _json({"ok": True})
        resp.delete_cookie(COOKIE, path="/")
        return resp

    avatars_dir = Path(auth.db_path).resolve().parent / "web_avatars"
    avatars_dir.mkdir(parents=True, exist_ok=True)
    _MAX_AVATAR_BYTES = 2 * 1024 * 1024

    def _is_admin(u: User | None) -> bool:
        return bool(u and P.role_has(u.role, "users.manage"))

    def _detect_avatar_ext(data: bytes) -> tuple[str, str] | None:
        if data.startswith(b"\x89PNG\r\n\x1a\n"):
            return ".png", "image/png"
        if data.startswith(b"\xff\xd8\xff"):
            return ".jpg", "image/jpeg"
        if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
            return ".webp", "image/webp"
        return None

    def _unlink_avatar(filename: str) -> None:
        if not filename or "/" in filename or "\\" in filename or ".." in filename:
            return
        try:
            target = (avatars_dir / filename).resolve()
            if target.parent == avatars_dir.resolve() and target.is_file():
                target.unlink(missing_ok=True)
        except Exception:
            pass

    def _user_payload(u: User, include_perms: bool = False) -> dict[str, Any]:
        av = getattr(u, "avatar_file", "") or ""
        jt = getattr(u, "job_title", "") or ""
        ver = Path(av).stem if av else ""
        data: dict[str, Any] = {
            "ok": True,
            "id": u.id,
            "username": u.username,
            "display_name": u.display_name,
            "job_title": jt,
            "role": u.role,
            "role_label": P.ROLES[u.role]["label"],
            "active": u.active,
            "has_avatar": bool(av),
            "avatar_url": f"/api/avatar/{u.id}?v={ver}" if av else "",
        }
        if include_perms:
            perms = P.ROLES[u.role]["perms"]
            data["permissions"] = ["*"] if P.ALL in perms else sorted(perms)
            data["is_admin"] = P.ALL in perms
        return data

    async def _save_avatar_for(target_uid: int, request: Request, actor: User) -> Response:
        data = await request.body()
        if not data:
            return _json({"ok": False, "error": "\u0641\u0627\u06cc\u0644 \u0627\u0631\u0633\u0627\u0644\u06cc \u06cc\u06a9 \u062a\u0635\u0648\u06cc\u0631 \u0645\u0639\u062a\u0628\u0631 PNG/JPG/WebP \u0646\u06cc\u0633\u062a."}, 400)
        if len(data) > _MAX_AVATAR_BYTES:
            return _json({"ok": False, "error": "\u062d\u062c\u0645 \u062a\u0635\u0648\u06cc\u0631 \u0628\u06cc\u0634 \u0627\u0632 \u06f2 \u0645\u06af\u0627\u0628\u0627\u06cc\u062a \u0627\u0633\u062a."}, 413)
        det = _detect_avatar_ext(data)
        if not det:
            return _json({"ok": False, "error": "\u0641\u0627\u06cc\u0644 \u0627\u0631\u0633\u0627\u0644\u06cc \u06cc\u06a9 \u062a\u0635\u0648\u06cc\u0631 \u0645\u0639\u062a\u0628\u0631 PNG/JPG/WebP \u0646\u06cc\u0633\u062a."}, 400)
        ext, _ = det
        fname = f"u{target_uid}_{secrets.token_hex(8)}{ext}"
        dest = (avatars_dir / fname).resolve()
        if dest.parent != avatars_dir.resolve():
            return _json({"ok": False, "error": "\u0634\u0646\u0627\u0633\u0647 \u06a9\u0627\u0631\u0628\u0631 \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        dest.write_bytes(data)
        try:
            old_fn = auth.set_avatar(target_uid, fname)
        except ValueError as exc:
            dest.unlink(missing_ok=True)
            return _json({"ok": False, "error": str(exc)}, 404)
        _unlink_avatar(old_fn)
        u = auth.get_user_by_id(target_uid)
        log("avatar:update", "ok", actor)
        return _json(_user_payload(u, include_perms=(u.id == actor.id)) if u else {"ok": True})

    async def _delete_avatar_for(target_uid: int, actor: User) -> Response:
        try:
            old_fn = auth.set_avatar(target_uid, "")
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 404)
        _unlink_avatar(old_fn)
        u = auth.get_user_by_id(target_uid)
        log("avatar:delete", "ok", actor)
        return _json(_user_payload(u, include_perms=(u.id == actor.id)) if u else {"ok": True})

    async def api_me(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False}, 401)
        return _json(_user_payload(user, include_perms=True))

    async def api_me_profile(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False}, 401)
        try:
            body = await request.json()
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a JSON \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        dn = body.get("display_name") if isinstance(body, dict) else None
        jt = body.get("job_title") if (isinstance(body, dict) and _is_admin(user)) else None
        try:
            updated = auth.update_user(user.id, display_name=dn, job_title=jt)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        log("profile:update", "ok", user)
        return _json(_user_payload(updated, include_perms=True))

    async def api_me_password(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False}, 401)
        try:
            body = await request.json()
            cur_pw = str(body.get("current_password") or "")
            new_pw = str(body.get("new_password") or "")
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a JSON \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        try:
            auth.change_own_password(user.id, cur_pw, new_pw, keep_token=request.cookies.get(COOKIE))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        log("profile:password", "ok", user)
        return _json({"ok": True})

    async def api_me_avatar(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False}, 401)
        if request.method == "DELETE":
            return await _delete_avatar_for(user.id, user)
        return await _save_avatar_for(user.id, request, user)

    async def api_get_avatar(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False}, 401)
        try:
            uid = int(request.path_params["uid"])
        except Exception:
            return _json({"ok": False, "error": "\u0634\u0646\u0627\u0633\u0647 \u06a9\u0627\u0631\u0628\u0631 \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        if uid != user.id and not _is_admin(user):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0641\u0642\u0637 \u0628\u0631\u0627\u06cc \u0645\u062f\u06cc\u0631 \u0627\u0631\u0634\u062f \u0645\u062c\u0627\u0632 \u0627\u0633\u062a."}, 403)
        target_u = auth.get_user_by_id(uid)
        av = (getattr(target_u, "avatar_file", "") or "") if target_u else ""
        if not av or "/" in av or "\\" in av or ".." in av:
            return _json({"ok": False, "error": "\u067e\u06cc\u062f\u0627 \u0646\u0634\u062f."}, 404)
        fpath = (avatars_dir / av).resolve()
        if fpath.parent != avatars_dir.resolve() or not fpath.is_file():
            return _json({"ok": False, "error": "\u067e\u06cc\u062f\u0627 \u0646\u0634\u062f."}, 404)
        return FileResponse(
            fpath,
            headers={"Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff"},
        )

    async def api_admin_users(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _is_admin(user):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0641\u0642\u0637 \u0628\u0631\u0627\u06cc \u0645\u062f\u06cc\u0631 \u0627\u0631\u0634\u062f \u0645\u062c\u0627\u0632 \u0627\u0633\u062a."}, 403)
        if request.method == "GET":
            users = [_user_payload(u) for u in auth.list_users()]
            roles = [{"id": k, "label": v["label"]} for k, v in P.ROLES.items()]
            return _json({"ok": True, "users": users, "roles": roles})
        try:
            body = await request.json()
            u = auth.create_user(
                str(body.get("username") or ""),
                str(body.get("display_name") or ""),
                str(body.get("role") or ""),
                str(body.get("password") or ""),
                job_title=str(body.get("job_title") or ""),
            )
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a JSON \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log("admin:user_create", "ok", user)
        return _json({"ok": True, "user": _user_payload(u)})

    async def api_admin_user_update(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _is_admin(user):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0641\u0642\u0637 \u0628\u0631\u0627\u06cc \u0645\u062f\u06cc\u0631 \u0627\u0631\u0634\u062f \u0645\u062c\u0627\u0632 \u0627\u0633\u062a."}, 403)
        try:
            uid = int(request.path_params["uid"])
            body = await request.json()
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a JSON \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        dn = body.get("display_name") if "display_name" in body else None
        jt = body.get("job_title") if "job_title" in body else None
        rl = body.get("role") if "role" in body else None
        act = bool(body["active"]) if "active" in body else None
        pw = str(body.get("password") or "")
        if uid == user.id and ((act is False) or (rl is not None and rl != "admin")):
            return _json({"ok": False, "error": "\u0646\u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u062d\u0633\u0627\u0628 \u06cc\u0627 \u0646\u0642\u0634 \u0645\u062f\u06cc\u0631\u0650 \u062e\u0648\u062f\u062a\u0627\u0646 \u0631\u0627 \u063a\u06cc\u0631\u0641\u0639\u0627\u0644 \u06cc\u0627 \u062a\u0646\u0632\u0644 \u062f\u0647\u06cc\u062f."}, 400)
        if pw and len(pw) < 8:
            return _json({"ok": False, "error": "\u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0628\u0627\u06cc\u062f \u062d\u062f\u0627\u0642\u0644 8 \u0646\u0648\u06cc\u0633\u0647 \u0628\u0627\u0634\u062f."}, 400)
        try:
            u = auth.update_user(uid, display_name=dn, job_title=jt, role=rl, active=act)
            if pw:
                auth.reset_password_by_id(uid, pw, keep_token=request.cookies.get(COOKIE) if uid == user.id else None)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        log("admin:user_update", "ok", user)
        return _json({"ok": True, "user": _user_payload(u)})

    async def api_admin_user_avatar(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _is_admin(user):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0641\u0642\u0637 \u0628\u0631\u0627\u06cc \u0645\u062f\u06cc\u0631 \u0627\u0631\u0634\u062f \u0645\u062c\u0627\u0632 \u0627\u0633\u062a."}, 403)
        try:
            uid = int(request.path_params["uid"])
        except Exception:
            return _json({"ok": False, "error": "\u0634\u0646\u0627\u0633\u0647 \u06a9\u0627\u0631\u0628\u0631 \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        if request.method == "DELETE":
            return await _delete_avatar_for(uid, user)
        return await _save_avatar_for(uid, request, user)


    # ---- RPC -------------------------------------------------------------
    def _check_args(method: str, args: list) -> str | None:
        if method == "get_bi_table_data" and not (args and isinstance(args[0], str) and _SAFE_TABLE_RX.match(args[0])):
            return "نام جدول نامعتبر است."
        if method == "save_dropped_chunk":
            name = str(args[0] if args else "")
            if Path(name.replace("\\", "/")).suffix.lower() not in P.ALLOWED_UPLOAD_EXT:
                return "نوع فایل مجاز نیست."
        return None

    def _register_downloads(token: str, out_dir: Path, result: Any) -> Any:
        files = sorted(p for p in out_dir.iterdir() if p.is_file()) if out_dir.exists() else []
        if not files:
            shutil.rmtree(out_dir, ignore_errors=True)
            return result
        items = []
        with dl_lock:
            for f in files:
                did = secrets.token_hex(8)
                downloads[did] = {"path": f, "name": f.name, "token": token, "dir": out_dir, "expires": time.time() + DOWNLOAD_TTL}
                items.append({"url": f"/api/download/{did}", "name": f.name})
        if isinstance(result, dict) and result.get("ok", True) is not False:
            result = {**result, "downloads": items, "download_url": items[0]["url"], "path": items[0]["name"]}
        return result

    def _call(user: User, token: str, method: str, args: list, staged: list[Path]) -> Any:
        fn = getattr(api, method, None)
        for svc in services:  # web-only services extend the desktop API
            if not callable(fn):
                fn = getattr(svc, method, None)
        if not callable(fn):
            return {"ok": False, "error": "متد وجود ندارد."}
        blocked = PF.check_pre_call(user.role, method, args, api=api)
        if blocked is not None:
            return blocked
        args = PF.prepare_args(user.role, method, args)
        if method == "ask_ai_stream" and args:
            hub.claim(str(args[0]), token)
        if method == "get_settings":  # never send the API key to the browser
            res = fn(*args)
            if isinstance(res, dict):
                res = {**res, "has_key": bool(res.get("api_key")), "api_key": ""}
            return res
        if method == "save_settings" and len(args) >= 2 and not str(args[0] or "").strip():
            from src.core.config import Config  # blank key = keep the stored one
            args = [Config.GEMINI_API_KEY, *args[1:]]
        if method in P.DOWNLOAD_METHODS or method in P.UPLOAD_METHODS:
            sweep()
            out_dir = work / "out" / secrets.token_hex(8)
            out_dir.mkdir(parents=True)
            _ctx.files = CallFiles(out_dir, staged)
            try:
                if method == "export_executive_report" and args and isinstance(args[0], dict) and (not PF.can_view_finance(user.role) or PF.is_scoped_role(user.role)):
                    p0 = args[0]
                    fmt = str(p0.get("format") or "pdf").lower()
                    if fmt == "xlsx":
                        from datetime import datetime
                        from src.reports.report_studio import export_analytics_excel
                        ef = PF.prepare_exec_filters(user.role, p0.get("filters") or {})
                        analytics = PF.filter_response(user.role, "get_executive_analytics", api.get_executive_analytics(ef), api=api)
                        dest = out_dir / f"eHadi_Analytics_{datetime.now().strftime('%Y%m%d_%H%M')}.xlsx"
                        result = export_analytics_excel(analytics, dest)
                    else:
                        result = fn(PF.filter_export_payload(user.role, p0), *args[1:])
                elif method == "export_table_excel" and args and isinstance(args[0], dict) and not PF.can_view_finance(user.role):
                    t0 = args[0]
                    if PF._looks_finance_text(t0.get("title"), t0.get("table_name")):
                        result = {"ok": False, "error": PF.FINANCE_DENY_MSG}
                    else:
                        result = fn(PF.filter_export_payload(user.role, t0), *args[1:])
                else:
                    result = fn(*args)
            finally:
                _ctx.files = None
                for p in staged:  # staged uploads are one-shot
                    shutil.rmtree(p.parent, ignore_errors=True)
            return _register_downloads(token, out_dir, result)
        return fn(*args)

    async def rpc(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False, "error": "نیاز به ورود."}, 401)
        method = request.path_params["method"]
        if method.startswith("_") or method in P.FORBIDDEN:
            return _json({"ok": False, "error": "این عملیات مجاز نیست."}, 403)
        if method in P.DESKTOP_ONLY:
            return _json({"ok": False, "error": DESKTOP_MSG})
        perm = P.METHOD_PERMS.get(method)
        if perm is None:
            return _json({"ok": False, "error": "متد ناشناخته."}, 404)
        if perm != "auth" and not rbac.user_has(user, perm):
            log(f"rpc:{method}", "forbidden", user)
            return _json({"ok": False, "error": "شما به این بخش دسترسی ندارید."}, 403)
        if "application/json" not in request.headers.get("content-type", ""):
            return _json({"ok": False, "error": "درخواست نامعتبر."}, 400)
        if int(request.headers.get("content-length", "0") or 0) > MAX_BODY:
            return _json({"ok": False, "error": "حجم درخواست زیاد است."}, 413)
        try:
            body = await request.json()
            args, staged_ids = body.get("args", []), body.get("staged", [])
            if not isinstance(args, list) or not isinstance(staged_ids, list):
                raise ValueError
        except Exception:
            return _json({"ok": False, "error": "آرگومان‌ها نامعتبرند."}, 400)
        bad = _check_args(method, args)
        if bad:
            return _json({"ok": False, "error": bad}, 400)
        token = request.cookies.get(COOKIE, "")
        staged: list[Path] = []
        if staged_ids:
            allowed = P.UPLOAD_METHODS.get(method)
            if allowed is None:
                return _json({"ok": False, "error": "این متد فایل نمی‌پذیرد."}, 400)
            for sid in staged_ids[:50]:
                found = list((staging_root(token) / str(sid)).glob("*")) if _ID_RX.match(str(sid)) else []
                if len(found) != 1 or found[0].suffix.lower() not in allowed:
                    return _json({"ok": False, "error": "فایل بارگذاری‌شده نامعتبر یا نوع آن مجاز نیست."}, 400)
                staged.append(found[0])
        if method == "save_participant_meta" and len(args) >= 2 and isinstance(args[1], dict):
            raw_nid = args[1].get("nid")
            if raw_nid is not None and str(raw_nid).strip():
                v_nid = validate_identity_code(raw_nid)
                if not v_nid["ok"]:
                    return _json({"ok": False, "error": v_nid["message"]}, 400)
                args[1]["nid"] = v_nid["normalized"]
        use_cache = (method in CACHED_READ_RPCS) and not staged
        force_fresh = bool(args and isinstance(args[0], dict) and args[0].get("_force"))
        cache_key = ""
        if use_cache:
            try:
                norm_args = [{k: v for k, v in a.items() if k != "_force" and v not in ("", None)} if isinstance(a, dict) else a for a in args]
                while norm_args and norm_args[-1] in ({}, False, None):
                    norm_args.pop()
                cache_key = f"{rbac.cache_bucket(user)}|{method}|{json.dumps(norm_args, sort_keys=True, ensure_ascii=False)}"
            except Exception:
                use_cache = False
        if use_cache and not force_fresh:
            wait_ev = None
            with rpc_cache_lock:
                hit = rpc_cache.get(cache_key)
                if hit and (time.time() - hit[0]) < RPC_CACHE_TTL:
                    return Response(content=hit[1], media_type="application/json", headers={"Cache-Control": "no-store"})
                wait_ev = rpc_inflight.get(cache_key)
                if wait_ev is None:
                    rpc_inflight[cache_key] = threading.Event()
            if wait_ev is not None:
                await asyncio.to_thread(wait_ev.wait, 25.0)
                with rpc_cache_lock:
                    hit2 = rpc_cache.get(cache_key)
                    if hit2:
                        return Response(content=hit2[1], media_type="application/json", headers={"Cache-Control": "no-store"})
        try:
            result = await asyncio.to_thread(_call, user, token, method, args, staged)
        except Exception as exc:  # keep internals out of the browser
            if use_cache and cache_key:
                with rpc_cache_lock:
                    ev = rpc_inflight.pop(cache_key, None)
                    if ev:
                        ev.set()
            log(f"rpc:{method}", "error", user, error=str(exc)[:200])
            return _json({"ok": False, "error": "خطای داخلی در اجرای عملیات."}, 500)
        if use_cache and cache_key:
            with rpc_cache_lock:
                if isinstance(result, dict) and result.get("ok") is not False:
                    rpc_cache[cache_key] = (time.time(), json.dumps(_clean(result), ensure_ascii=False).encode("utf-8"))
                ev = rpc_inflight.pop(cache_key, None)
                if ev:
                    ev.set()
        if not method.startswith("get_"):
            if method not in NON_MUTATING_RPCS:
                with rpc_cache_lock:
                    rpc_cache.clear()
            log(f"rpc:{method}", "ok", user)
        return _json(result)

    async def upload(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False, "error": "نیاز به ورود."}, 401)
        token = request.cookies.get(COOKIE, "")
        name = safe_name(request.query_params.get("name", ""))
        if Path(name).suffix.lower() not in P.UPLOAD_ANY_EXT:
            return _json({"ok": False, "error": "نوع فایل مجاز نیست."}, 400)
        if int(request.headers.get("content-length", "0") or 0) > max_upload:
            return _json({"ok": False, "error": "حجم فایل بیشتر از حد مجاز است."}, 413)
        sweep()
        fid = secrets.token_hex(8)
        d = staging_root(token) / fid
        d.mkdir(parents=True)
        size = 0
        try:
            with open(d / name, "wb") as fh:
                async for chunk in request.stream():
                    size += len(chunk)
                    if size > max_upload:
                        raise OverflowError
                    fh.write(chunk)
        except OverflowError:
            shutil.rmtree(d, ignore_errors=True)
            return _json({"ok": False, "error": "حجم فایل بیشتر از حد مجاز است."}, 413)
        except Exception:
            shutil.rmtree(d, ignore_errors=True)
            return _json({"ok": False, "error": "بارگذاری ناقص ماند."}, 400)
        log("upload", "ok", user, name=name, bytes=size)
        return _json({"ok": True, "id": fid, "name": name, "size": size})

    async def download(request: Request) -> Response:
        user = current(request)
        if not user:
            return _json({"ok": False, "error": "نیاز به ورود."}, 401)
        with dl_lock:
            item = downloads.get(request.path_params["did"])
        if not item or item["token"] != request.cookies.get(COOKIE, "") or not Path(item["path"]).exists():
            return _json({"ok": False, "error": "فایل پیدا نشد یا منقضی شده است."}, 404)
        return FileResponse(item["path"], filename=item["name"], headers={"Cache-Control": "no-store"})

    async def events(request: Request) -> Response:
        token = request.cookies.get(COOKIE, "")
        if not auth.user_for_token(token):
            return _json({"ok": False}, 401)
        q = hub.subscribe(token)

        async def gen():
            idle = 0.0
            try:
                while not await request.is_disconnected():
                    try:
                        pkt = q.get_nowait()
                        idle = 0.0
                        yield f"data: {json.dumps(_clean(pkt), ensure_ascii=False)}\n\n"
                    except queue.Empty:
                        await asyncio.sleep(0.25)
                        idle += 0.25
                        if idle >= 15.0:
                            idle = 0.0
                            yield ": keepalive\n\n"
            finally:
                pass

        return StreamingResponse(gen(), media_type="text/event-stream", headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"})

    routes = [
        Route("/", index), Route("/index.html", index),
        Route("/login", login_page),
        Route("/taxonomy", taxonomy_page),
        Route("/__web/web_shim.js", shim),
        Route("/__web/web_overrides.css", overrides_css),
        Route("/api/login", api_login, methods=["POST"]),
        Route("/api/logout", api_logout, methods=["POST"]),
        Route("/api/me", api_me),
        Route("/api/events", events),
        Route("/rpc/{method}", rpc, methods=["POST"]),
        Route("/api/upload", upload, methods=["POST"]),
        Route("/api/download/{did}", download),
        Route("/api/me/profile", api_me_profile, methods=["POST"]),
        Route("/api/me/password", api_me_password, methods=["POST"]),
        Route("/api/me/avatar", api_me_avatar, methods=["POST", "DELETE"]),
        Route("/api/avatar/{uid}", api_get_avatar, methods=["GET"]),
        Route("/api/admin/users", api_admin_users, methods=["GET", "POST"]),
        Route("/api/admin/users/{uid}", api_admin_user_update, methods=["POST"]),
        Route("/api/admin/users/{uid}/avatar", api_admin_user_avatar, methods=["POST", "DELETE"]),
        *build_ops_routes(auth, current, log, api=api),
        *build_phase3_routes(auth, current, log),
        *build_forms_routes(auth, current, log),
        *build_phase5_routes(auth, current, log),
        *build_phase6_routes(auth, current, log),
        *build_workflow_routes(auth, current, log),
        *build_rbac_routes(auth, rbac, current, log, clear_cache_fn=lambda: rpc_cache.clear()),
        Mount("/", app=StaticFiles(directory=str(WEB_DIR))),
    ]

    def _prewarm_heavy_caches() -> None:
        try:
            class _WarmUser:
                username = 'prewarm'
                display_name = 'prewarm'
                role = 'admin'
            wu = _WarmUser()
            for m_name, m_args in (
                ('get_bi_dashboard', []),
                ('get_executive_analytics', []),
                ('get_event_pipelines', []),
                ('get_decisions', []),
                ('get_letters', []),
            ):
                ck = f"full_fin|{m_name}|{json.dumps(m_args, sort_keys=True, ensure_ascii=False)}"
                with rpc_cache_lock:
                    if ck in rpc_cache or ck in rpc_inflight:
                        continue
                    rpc_inflight[ck] = threading.Event()
                try:
                    res = _call(wu, '', m_name, [{}] if (m_name == 'get_executive_analytics' and not m_args) else m_args, [])
                    if isinstance(res, dict) and res.get('ok') is not False:
                        blob = json.dumps(_clean(res), ensure_ascii=False).encode('utf-8')
                        with rpc_cache_lock:
                            rpc_cache[ck] = (time.time(), blob)
                except Exception:
                    pass
                finally:
                    with rpc_cache_lock:
                        ev = rpc_inflight.pop(ck, None)
                        if ev:
                            ev.set()
        except Exception:
            pass

    threading.Thread(target=_prewarm_heavy_caches, name='ehadi-prewarm', daemon=True).start()

    return Starlette(routes=routes, middleware=[Middleware(GZipMiddleware, minimum_size=1024)])
