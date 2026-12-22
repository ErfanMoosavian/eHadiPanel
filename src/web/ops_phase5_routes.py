"""Phase 5: Production Health, Safe Online Backup (ZIP) & Mobile PWA Manifest routes."""
from __future__ import annotations

import datetime
import json
import os
import re
import sqlite3
import tempfile
import zipfile
from pathlib import Path
from typing import Any, Callable

from starlette.requests import Request
from starlette.responses import FileResponse, JSONResponse, Response
from starlette.routing import Route

from src.web import permissions as P

P5_JS = Path(__file__).resolve().parent / "ops_phase5.js"
UI_MOTION_JS = Path(__file__).resolve().parent / "ui_motion.js"
ID_VAL_JS = Path(__file__).resolve().parent / "id_validator.js"
SAFE_NAME_RX = re.compile(r"^ehadi_backup_\d{8}_\d{6}\.zip$")

ICON_SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
    '<stop offset="0%" stop-color="#114d4c"/><stop offset="100%" stop-color="#0d7a6f"/>'
    '</linearGradient></defs>'
    '<rect width="512" height="512" rx="112" fill="url(#g)"/>'
    '<path d="M256 112 L372 176 L372 336 L256 400 L140 336 L140 176 Z" fill="rgba(255,255,255,0.14)"/>'
    '<circle cx="256" cy="256" r="84" fill="#ffffff"/>'
    '<circle cx="256" cy="256" r="54" fill="#114d4c"/>'
    '<circle cx="256" cy="256" r="22" fill="#f59e0b"/>'
    '</svg>'
)


def _json(data: Any, status: int = 200) -> JSONResponse:
    return JSONResponse(data, status_code=status, headers={"Cache-Control": "no-store"})


def _can_backup(role: str) -> bool:
    return P.role_has(role, "*") or P.role_has(role, "backup.run") or role in ("admin", "executive")


def _safe_sqlite_snapshot(src_db: Path, dst_db: Path) -> None:
    src = sqlite3.connect(str(src_db), timeout=10)
    try:
        dst = sqlite3.connect(str(dst_db))
        try:
            src.backup(dst)
        finally:
            dst.close()
    finally:
        src.close()


def create_full_backup_zip(data_dir: Path, backups_dir: Path) -> dict[str, Any]:
    backups_dir.mkdir(parents=True, exist_ok=True)
    ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    fname = f"ehadi_backup_{ts}.zip"
    out_zip = backups_dir / fname
    included: list[str] = []

    with tempfile.TemporaryDirectory() as td:
        td_p = Path(td)
        with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for db_name in ("web_ops.sqlite3", "web_auth.sqlite3"):
                db_src = data_dir / db_name
                if db_src.exists():
                    snap = td_p / db_name
                    _safe_sqlite_snapshot(db_src, snap)
                    zf.write(snap, arcname=f"data/{db_name}")
                    included.append(f"data/{db_name}")
            storage_dir = data_dir / "storage"
            if storage_dir.exists():
                for jf in sorted(storage_dir.glob("*.json")):
                    if jf.is_file() and jf.stat().st_size <= 5 * 1024 * 1024:
                        zf.write(jf, arcname=f"data/storage/{jf.name}")
                        included.append(f"data/storage/{jf.name}")
            meta = {"created_at": datetime.datetime.now().isoformat(timespec="seconds"), "files": included, "version": "web-phase5"}
            zf.writestr("backup_meta.json", json.dumps(meta, ensure_ascii=False, indent=2))

    all_zips = sorted(backups_dir.glob("ehadi_backup_*.zip"), key=lambda p: p.stat().st_mtime, reverse=True)
    for old in all_zips[20:]:
        try:
            old.unlink()
        except Exception:
            pass
    return {"name": fname, "size": out_zip.stat().st_size, "files_count": len(included)}


def list_backups(backups_dir: Path) -> list[dict[str, Any]]:
    if not backups_dir.exists():
        return []
    out = []
    for p in sorted(backups_dir.glob("ehadi_backup_*.zip"), key=lambda x: x.stat().st_mtime, reverse=True)[:20]:
        st = p.stat()
        out.append({"name": p.name, "size": st.st_size, "mtime": int(st.st_mtime), "created_str": datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y/%m/%d %H:%M")})
    return out


def build_phase5_routes(auth: Any, current_fn: Callable[[Request], Any], log_fn: Callable[..., None]) -> list[Route]:
    data_dir = Path(auth.db_path).resolve().parent
    backups_dir = data_dir / "backups"

    async def ops_bundle_js(request: Request) -> Response:
        base = Path(__file__).resolve().parent
        names = (
            'jalali_picker.js', 'id_validator.js', 'ops_phase2.js',
            'ops_phase3.js', 'ops_forms.js', 'ops_phase5.js',
            'ops_phase6.js', 'ops_phase7.js', 'rbac_ui.js', 'ui_motion.js',
        )
        parts = []
        for nm in names:
            fp = base / nm
            if fp.exists():
                parts.append(f'/* === {nm} === */\n' + fp.read_text(encoding='utf-8', errors='ignore'))
        return Response(content='\n;\n'.join(parts), media_type='application/javascript; charset=utf-8', headers={'Cache-Control': 'no-cache'})

    async def p5_js(request: Request) -> Response:
        if not P5_JS.exists():
            return _json({"ok": False, "error": "ops_phase5.js not found"}, 404)
        return FileResponse(P5_JS, media_type="application/javascript", headers={"Cache-Control": "no-store"})

    async def ui_motion_js(request: Request) -> Response:
        if not UI_MOTION_JS.exists():
            return _json({"ok": False, "error": "ui_motion.js not found"}, 404)
        return FileResponse(UI_MOTION_JS, media_type="application/javascript", headers={"Cache-Control": "no-store"})

    async def id_val_js(request: Request) -> Response:
        if not ID_VAL_JS.exists():
            return _json({"ok": False, "error": "id_validator.js not found"}, 404)
        return FileResponse(ID_VAL_JS, media_type="application/javascript", headers={"Cache-Control": "no-store"})

    async def pwa_manifest(request: Request) -> Response:
        manifest = {
            "name": "\u0633\u0627\u0645\u0627\u0646\u0647 \u0645\u062f\u06cc\u0631\u06cc\u062a \u0645\u0624\u0633\u0633\u0647 \u0627\u0645\u0627\u0645 \u0647\u0627\u062f\u06cc (\u0639)",
            "short_name": "\u0645\u0624\u0633\u0633\u0647 \u0627\u0645\u0627\u0645 \u0647\u0627\u062f\u06cc",
            "lang": "fa",
            "dir": "rtl",
            "start_url": "/",
            "display": "standalone",
            "background_color": "#f2f6f5",
            "theme_color": "#114d4c",
            "icons": [{"src": "/__web/ehadi-icon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any maskable"}],
        }
        return JSONResponse(manifest, media_type="application/manifest+json", headers={"Cache-Control": "public, max-age=3600"})

    async def pwa_icon(request: Request) -> Response:
        return Response(content=ICON_SVG, media_type="image/svg+xml", headers={"Cache-Control": "public, max-age=86400"})

    async def health_check(request: Request) -> Response:
        db_ok = True
        try:
            ops_db = data_dir / "web_ops.sqlite3"
            if ops_db.exists():
                c = sqlite3.connect(str(ops_db), timeout=3)
                c.execute("SELECT 1").fetchone()
                c.close()
        except Exception:
            db_ok = False
        return _json({"ok": db_ok, "db": "ok" if db_ok else "error", "version": "web-phase5"}, status=200 if db_ok else 503)

    async def p5_status(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_backup(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        ops_db = data_dir / "web_ops.sqlite3"
        auth_db = data_dir / "web_auth.sqlite3"
        pub_origin = str(os.environ.get("EHADI_PUBLIC_ORIGIN") or "").strip() or str(request.base_url).rstrip("/")
        return _json({
            "ok": True,
            "public_origin": pub_origin,
            "cookie_secure": str(os.environ.get("EHADI_COOKIE_SECURE") or "0") in ("1", "true", "yes"),
            "ops_db_kb": round(ops_db.stat().st_size / 1024, 1) if ops_db.exists() else 0,
            "auth_db_kb": round(auth_db.stat().st_size / 1024, 1) if auth_db.exists() else 0,
            "backups": list_backups(backups_dir),
        })

    async def p5_create_backup(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_backup(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            info = create_full_backup_zip(data_dir, backups_dir)
        except Exception as exc:
            return _json({"ok": False, "error": str(exc)}, 500)
        log_fn("ops_p5:backup_create", "ok", user)
        return _json({"ok": True, "backup": info, "backups": list_backups(backups_dir)})

    async def p5_download_backup(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_backup(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        fname = str(request.path_params.get("fname") or "").strip()
        if not SAFE_NAME_RX.match(fname):
            return _json({"ok": False, "error": "\u0646\u0627\u0645 \u0641\u0627\u06cc\u0644 \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        target = (backups_dir / fname).resolve()
        if target.parent != backups_dir.resolve() or not target.exists():
            return _json({"ok": False, "error": "\u0641\u0627\u06cc\u0644 \u0628\u06a9\u0627\u067e \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f."}, 404)
        return FileResponse(target, media_type="application/zip", filename=fname, headers={"Cache-Control": "no-store"})

    return [
        Route("/__web/ops_bundle.js", ops_bundle_js, methods=["GET"]),
        Route("/__web/ops_phase5.js", p5_js, methods=["GET"]),
        Route("/__web/ui_motion.js", ui_motion_js, methods=["GET"]),
        Route("/__web/id_validator.js", id_val_js, methods=["GET"]),
        Route("/manifest.webmanifest", pwa_manifest, methods=["GET"]),
        Route("/__web/ehadi-icon.svg", pwa_icon, methods=["GET"]),
        Route("/api/health", health_check, methods=["GET"]),
        Route("/api/ops/p5/status", p5_status, methods=["GET"]),
        Route("/api/ops/p5/backup", p5_create_backup, methods=["POST"]),
        Route("/api/ops/p5/backups/{fname:str}", p5_download_backup, methods=["GET"]),
    ]
