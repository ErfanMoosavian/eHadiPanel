"""Starlette HTTP routes for Phase 7 v2: Independent Executive Task Hub, Dynamic Staff CRUD & .docx Importer."""
from __future__ import annotations

from pathlib import Path
from typing import Any, Callable

from starlette.requests import Request
from starlette.responses import FileResponse, JSONResponse, Response
from starlette.routing import Route

from src.web import payload_filter as PF
from src.web import permissions as P
from src.web.ops_workflow_store import DEFAULT_COURSE_SECTIONS, OpsWorkflowStore, parse_docx_checklist

P7_JS = Path(__file__).resolve().parent / "ops_phase7.js"
MAX_DOCX_BYTES = 12 * 1024 * 1024


def _json(data: Any, status: int = 200) -> JSONResponse:
    return JSONResponse(data, status_code=status, headers={"Cache-Control": "no-store"})


def _can_manage_wf(role: str) -> bool:
    return P.role_has(role, "*") or P.role_has(role, "courses.edit") or role in ("admin", "executive", "office_head")


def build_workflow_routes(auth: Any, current_fn: Callable[[Request], Any], log_fn: Callable[..., None]) -> list[Route]:
    db_path = Path(auth.db_path).resolve().parent / "web_ops.sqlite3"
    wstore = OpsWorkflowStore(db_path)

    async def p7_js(request: Request) -> Response:
        if not P7_JS.exists():
            return _json({"ok": False, "error": "ops_phase7.js not found"}, 404)
        return FileResponse(P7_JS, media_type="application/javascript", headers={"Cache-Control": "no-store"})

    async def api_wf_overview(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        qp = request.query_params
        cid_raw = str(qp.get("course_id") or "").strip()
        cid = int(cid_raw) if cid_raw.isdigit() else None
        scoped_fn = PF.matches_speech_scope if PF.is_scoped_role(user.role) else None
        is_mgr = _can_manage_wf(user.role)
        data = wstore.get_overview(person=str(qp.get("person") or "").strip(), department=str(qp.get("department") or "").strip(), course_id=cid, q=str(qp.get("q") or "").strip(), scoped_speech_fn=scoped_fn, is_manager=is_mgr, username=user.username, display_name=user.display_name or user.username)
        return _json({"ok": True, **data, "can_manage": _can_manage_wf(user.role), "current_user": {"username": user.username, "display_name": user.display_name or user.username, "role": user.role}})

    async def api_wf_staff(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if request.method == "GET":
            is_mgr = _can_manage_wf(user.role)
            wusers = [{"username": u.username, "display_name": u.display_name or u.username, "role": u.role} for u in (auth.list_users() if is_mgr else [])]
            return _json({"ok": True, "staff": wstore.list_staff(), "web_users": wusers, "can_manage": is_mgr})
        if not _can_manage_wf(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            body = await request.json()
            res = wstore.add_staff(str((body or {}).get("name") or ""), str((body or {}).get("department") or ""), str((body or {}).get("linked_username") or ""))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops_wf:staff_add", "ok", user)
        return _json({"ok": True, **res})

    async def api_wf_staff_item(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_manage_wf(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        sid = int(request.path_params["sid"])
        try:
            if request.method == "DELETE":
                res = wstore.delete_staff(sid)
                log_fn("ops_wf:staff_del", "ok", user)
                return _json(res)
            body = await request.json()
            res = wstore.update_staff(sid, name=(body or {}).get("name") if "name" in (body or {}) else None, department=(body or {}).get("department") if "department" in (body or {}) else None, linked_username=(body or {}).get("linked_username") if "linked_username" in (body or {}) else None)
            log_fn("ops_wf:staff_upd", "ok", user)
            return _json(res)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)

    async def api_wf_course(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        cid = int(request.path_params["cid"])
        is_mgr = _can_manage_wf(user.role)
        return _json({"ok": True, "course_id": cid, "tree": wstore.get_course_tree(cid, is_manager=is_mgr, username=user.username, display_name=user.display_name or user.username), "can_manage": is_mgr})

    async def api_wf_course_seed(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_manage_wf(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        cid, reset = int(request.path_params["cid"]), False
        try:
            body = await request.json()
            reset = bool(isinstance(body, dict) and body.get("reset"))
        except Exception:
            pass
        res = wstore.seed_course(cid, reset=reset)
        log_fn("ops_wf:seed", "ok", user)
        return _json({"ok": True, **res})

    async def api_wf_course_add_task(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_manage_wf(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        cid = int(request.path_params["cid"])
        try:
            body = await request.json()
            res = wstore.add_tasks_batch(cid, body if isinstance(body, dict) else {})
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops_wf:add_task", "ok", user)
        return _json({"ok": True, **res})

    async def api_wf_task_toggle(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        tid = int(request.path_params["tid"])
        is_mgr = _can_manage_wf(user.role)
        try:
            allowed, own_lbl = wstore.can_user_toggle_task(tid, is_manager=is_mgr, username=user.username, display_name=user.display_name or user.username)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 404)
        if not allowed:
            own_txt = own_lbl or "\u062a\u0639\u06cc\u06cc\u0646\u200c\u0646\u0634\u062f\u0647"
            return _json({"ok": False, "error": f"\u0641\u0642\u0637 \u0645\u0633\u0626\u0648\u0644 \u0627\u06cc\u0646 \u0627\u0642\u062f\u0627\u0645 ({own_txt}) \u06cc\u0627 \u0645\u062f\u06cc\u0631\u0627\u0646 \u0633\u0627\u0645\u0627\u0646\u0647 \u0645\u062c\u0627\u0632 \u0628\u0647 \u062a\u06cc\u06a9 \u0632\u062f\u0646 \u0648 \u0648\u06cc\u0631\u0627\u06cc\u0634 \u0622\u0646 \u0647\u0633\u062a\u0646\u062f."}, 403)
        try:
            body = await request.json()
            if not isinstance(body, dict):
                body = {}
            res = wstore.toggle_task(
                tid,
                is_done=body.get("is_done") if "is_done" in body else None,
                session_no=body.get("session_no") if "session_no" in body else None,
                due_date=body.get("due_date") if "due_date" in body else None,
                note=body.get("note") if "note" in body else None,
                owner_person=body.get("owner_person") if ("owner_person" in body and _can_manage_wf(user.role)) else None,
                title=body.get("title") if ("title" in body and _can_manage_wf(user.role)) else None,
                actor_name=user.display_name or user.username,
                actor_role=user.role,
            )
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops_wf:toggle", "ok", user)
        return _json(res)

    async def api_wf_task_delete(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_manage_wf(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            res = wstore.delete_task(int(request.path_params["tid"]))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 404)
        log_fn("ops_wf:delete_task", "ok", user)
        return _json(res)

    async def api_wf_template(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if request.method == "GET":
            return _json({"ok": True, "template": wstore.get_template(), "can_manage": _can_manage_wf(user.role)})
        if not _can_manage_wf(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            body = await request.json()
            secs = DEFAULT_COURSE_SECTIONS if (isinstance(body, dict) and body.get("reset_default")) else (body.get("sections") if isinstance(body, dict) else [])
            tpl = wstore.save_template(secs, sync_courses=bool(isinstance(body, dict) and body.get("sync_courses", True)))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        log_fn("ops_wf:save_template", "ok", user)
        return _json({"ok": True, "template": tpl})

    async def api_wf_import_docx(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_manage_wf(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        raw = await request.body()
        if not raw or len(raw) > MAX_DOCX_BYTES:
            return _json({"ok": False, "error": "\u062d\u062c\u0645 \u0641\u0627\u06cc\u0644 \u0648\u0631\u062f \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        try:
            sections = parse_docx_checklist(raw)
            if request.query_params.get("apply") == "1":
                tpl = wstore.save_template(sections, sync_courses=True)
                log_fn("ops_wf:import_docx_apply", "ok", user)
                return _json({"ok": True, "template": tpl, "items_count": sum(len(s.get("items") or []) for s in sections)})
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062e\u0637\u0627 \u062f\u0631 \u062e\u0648\u0627\u0646\u062f\u0646 \u0641\u0627\u06cc\u0644 \u0648\u0631\u062f (.docx)."}, 400)
        return _json({"ok": True, "sections": sections, "items_count": sum(len(s.get("items") or []) for s in sections)})

    return [
        Route("/__web/ops_phase7.js", p7_js, methods=["GET"]),
        Route("/api/ops/wf/overview", api_wf_overview, methods=["GET"]),
        Route("/api/ops/wf/staff", api_wf_staff, methods=["GET", "POST"]),
        Route("/api/ops/wf/staff/{sid:int}", api_wf_staff_item, methods=["POST", "DELETE"]),
        Route("/api/ops/wf/course/{cid:int}", api_wf_course, methods=["GET"]),
        Route("/api/ops/wf/course/{cid:int}/seed", api_wf_course_seed, methods=["POST"]),
        Route("/api/ops/wf/course/{cid:int}/tasks", api_wf_course_add_task, methods=["POST"]),
        Route("/api/ops/wf/tasks/{tid:int}/toggle", api_wf_task_toggle, methods=["POST"]),
        Route("/api/ops/wf/tasks/{tid:int}", api_wf_task_delete, methods=["DELETE"]),
        Route("/api/ops/wf/template", api_wf_template, methods=["GET", "POST"]),
        Route("/api/ops/wf/template/import-docx", api_wf_import_docx, methods=["POST"]),
    ]
