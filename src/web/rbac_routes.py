"""Starlette HTTP routes for Dynamic RBAC Matrix & Per-User Overrides (Admin Only)."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Callable

from starlette.requests import Request
from starlette.responses import JSONResponse, Response
from starlette.routing import Route

from src.web import permissions as P
from src.web.rbac_store import PERM_CATALOG, RbacStore


def _json(data: Any, status: int = 200) -> JSONResponse:
    return JSONResponse(data, status_code=status, headers={"Cache-Control": "no-store"})


def _list_workgroups() -> list[str]:
    for cand in (Path(__file__).resolve().parents[2] / "data" / "storage" / "taxonomy.json", Path("data/storage/taxonomy.json")):
        if cand.exists():
            try:
                tax = json.loads(cand.read_text(encoding="utf-8"))
                return [str(w.get("name") or "").strip() for w in (tax.get("workgroups") or []) if str(w.get("name") or "").strip()]
            except Exception:
                pass
    return []


def build_rbac_routes(
    auth: Any,
    rbac: RbacStore,
    current_fn: Callable[[Request], Any],
    log_fn: Callable[..., None],
    clear_cache_fn: Callable[[], None] | None = None,
) -> list[Route]:
    def _is_admin(user: Any) -> bool:
        return bool(user and (user.role == "admin" or rbac.user_has(user, P.ALL)))

    async def api_rbac_matrix(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _is_admin(user):
            return _json({"ok": False, "error": "\u0641\u0642\u0637 \u0645\u062f\u06cc\u0631 \u0627\u0631\u0634\u062f \u0628\u0647 \u0645\u0627\u062a\u0631\u06cc\u0633 \u062f\u0633\u062a\u0631\u0633\u06cc\u200c\u0647\u0627 \u062f\u0633\u062a\u0631\u0633\u06cc \u062f\u0627\u0631\u062f."}, 403)
        roles_out = [{"key": rk, "label": rdef.get("label", rk), "locked": rk == "admin", "perms": sorted(rbac.get_role_perms(rk))} for rk, rdef in P.ROLES.items()]
        users_out = []
        for u in auth.list_users():
            ov = rbac.get_user_override(u.id)
            users_out.append({
                "id": u.id, "username": u.username, "display_name": u.display_name, "role": u.role,
                "role_label": P.ROLES.get(u.role, {}).get("label", u.role), "active": u.active,
                "grant": sorted(ov["grant"]), "deny": sorted(ov["deny"]), "workgroups": ov["workgroups"],
                "effective_perms": sorted(rbac.effective_perms(u)),
            })
        return _json({"ok": True, "catalog": PERM_CATALOG, "roles": roles_out, "users": users_out, "workgroups": _list_workgroups()})

    async def api_rbac_role(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _is_admin(user):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        rk = str(request.path_params["role_key"])
        try:
            body = await request.json()
            perms = rbac.reset_role_perms(rk) if (isinstance(body, dict) and body.get("reset")) else rbac.set_role_perms(rk, (body or {}).get("perms") or [])
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        if clear_cache_fn:
            clear_cache_fn()
        log_fn(f"rbac:role:{rk}", "ok", user, count=len(perms))
        return _json({"ok": True, "role_key": rk, "perms": perms})

    async def api_rbac_user(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _is_admin(user):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        uid = int(request.path_params["uid"])
        target = auth.get_user_by_id(uid)
        if not target:
            return _json({"ok": False, "error": "\u06a9\u0627\u0631\u0628\u0631 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f."}, 404)
        if target.role == "admin":
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062f\u06cc\u0631 \u0627\u0631\u0634\u062f \u0642\u0627\u0628\u0644 \u0645\u062d\u062f\u0648\u062f\u0633\u0627\u0632\u06cc \u0646\u06cc\u0633\u062a."}, 400)
        try:
            body = await request.json()
            res = rbac.set_user_override(uid, grant=(body or {}).get("grant") or [], deny=(body or {}).get("deny") or [], workgroups=(body or {}).get("workgroups") or [])
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        if clear_cache_fn:
            clear_cache_fn()
        log_fn(f"rbac:user:{target.username}", "ok", user)
        return _json({"ok": True, "user_id": uid, **res})

    return [
        Route("/api/rbac/matrix", api_rbac_matrix, methods=["GET"]),
        Route("/api/rbac/role/{role_key}", api_rbac_role, methods=["POST"]),
        Route("/api/rbac/user/{uid:int}", api_rbac_user, methods=["POST"]),
    ]
