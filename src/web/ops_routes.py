"""Starlette HTTP routes for Phase 2 operational features."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Callable
from urllib.parse import quote

from starlette.requests import Request
from starlette.responses import FileResponse, JSONResponse, Response
from starlette.routing import Route

from src.web import payload_filter as PF
from src.web import permissions as P
from src.web.ops_store import OpsStore

OPS_JS = Path(__file__).resolve().parent / "ops_phase2.js"


def _json(data: Any, status: int = 200) -> JSONResponse:
    return JSONResponse(data, status_code=status, headers={"Cache-Control": "no-store"})


def _can_manage_courses(role: str) -> bool:
    return P.role_has(role, "*") or P.role_has(role, "courses.edit") or role in ("admin", "executive")


def _can_mark_attendance(role: str) -> bool:
    return _can_manage_courses(role) or P.role_has(role, "students.edit") or P.role_has(role, "porsline.import") or role in ("office_head", "alumni_officer", "speech_flag")


def _can_followup(role: str) -> bool:
    return _can_mark_attendance(role) or P.role_has(role, "students.view")


def _load_taxonomy_workgroups() -> list[str]:
    for p in (Path(__file__).resolve().parents[2] / "data" / "storage" / "taxonomy.json", Path("data/storage/taxonomy.json")):
        if p.exists():
            try:
                tax = json.loads(p.read_text(encoding="utf-8"))
                out = [str(w.get("name") or "").strip() for w in (tax.get("workgroups") or []) if w.get("name")]
                if out:
                    return out
            except Exception:
                pass
    return []


def build_ops_routes(auth: Any, current_fn: Callable[[Request], Any], log_fn: Callable[..., None], api: Any = None) -> list[Route]:
    db_path = Path(auth.db_path).resolve().parent / "web_ops.sqlite3"
    store = OpsStore(db_path)

    def _course_allowed(user: Any, course: dict[str, Any] | None) -> bool:
        if not course:
            return False
        if PF.is_scoped_role(user.role):
            return PF.matches_speech_scope(course.get("workgroup"), course.get("title"))
        return True

    async def ops_js(request: Request) -> Response:
        if not OPS_JS.exists():
            return _json({"ok": False, "error": "ops_phase2.js not found"}, 404)
        return FileResponse(OPS_JS, media_type="application/javascript", headers={"Cache-Control": "no-store"})

    async def ops_summary(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if PF.is_scoped_role(user.role):
            courses = [c for c in store.list_courses() if _course_allowed(user, c)]
            counts = {"planned": 0, "ready": 0, "active": 0, "held": 0}
            for c in courses:
                if c["status"] in counts:
                    counts[c["status"]] += 1
            fups = [f for f in store.list_followups() if PF.matches_speech_scope(f.get("course_workgroup"), f.get("course_title"))]
            summary = {"counts": counts, "pending_followups": sum(1 for f in fups if f.get("followup_status") == "pending"), "total_followups": len(fups), "total_sessions": sum(int(c.get("sessions_count") or 0) for c in courses)}
            wgs = [w for w in _load_taxonomy_workgroups() if PF.matches_speech_scope(w)]
        else:
            summary = store.get_summary()
            wgs = _load_taxonomy_workgroups()
        return _json({"ok": True, **summary, "workgroups": wgs, "can_manage_courses": _can_manage_courses(user.role), "can_mark_attendance": _can_mark_attendance(user.role), "can_followup": _can_followup(user.role)})

    async def ops_courses(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if request.method == "GET":
            items = store.list_courses(status=str(request.query_params.get("status") or "").strip())
            if PF.is_scoped_role(user.role):
                items = [c for c in items if _course_allowed(user, c)]
            return _json({"ok": True, "courses": items})
        if not _can_manage_courses(user.role):
            return _json({"ok": False, "error": "\u062a\u0639\u0631\u06cc\u0641 \u062f\u0648\u0631\u0647 \u062c\u062f\u06cc\u062f \u0641\u0642\u0637 \u0628\u0631\u0627\u06cc \u0645\u062f\u06cc\u0631\u06cc\u062a \u0645\u062c\u0627\u0632 \u0627\u0633\u062a."}, 403)
        try:
            body = await request.json()
            c = store.create_course(title=str(body.get("title") or ""), workgroup=str(body.get("workgroup") or ""), teacher=str(body.get("teacher") or ""), status=str(body.get("status") or "planned"), start_date=str(body.get("start_date") or ""), end_date=str(body.get("end_date") or ""), location=str(body.get("location") or ""), capacity=int(body.get("capacity") or 0), notes=str(body.get("notes") or ""), created_by=user.display_name or user.username)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops:course_create", "ok", user)
        return _json({"ok": True, "course": c})

    async def ops_course_detail(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        cid = int(request.path_params["cid"])
        cur = store.get_course(cid)
        if not cur:
            return _json({"ok": False, "error": "\u062f\u0648\u0631\u0647 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f."}, 404)
        if not _course_allowed(user, cur):
            return _json({"ok": False, "error": PF.SCOPE_DENY_MSG}, 403)
        if request.method == "GET":
            return _json({"ok": True, "course": cur})
        if not _can_manage_courses(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        if request.method == "DELETE":
            store.delete_course(cid)
            log_fn("ops:course_delete", "ok", user)
            return _json({"ok": True})
        try:
            body = await request.json()
            updated = store.update_course(cid, body if isinstance(body, dict) else {})
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops:course_update", "ok", user)
        return _json({"ok": True, "course": updated})

    async def ops_checklist_template(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if request.method == "GET":
            return _json({"ok": True, "items": store.get_checklist_template()})
        if not _can_manage_courses(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            body = await request.json()
            items = store.save_checklist_template(body.get("items") if isinstance(body, dict) else [])
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops:template_update", "ok", user)
        return _json({"ok": True, "items": items})

    async def ops_course_checklist_add(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_mark_attendance(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            cid = int(request.path_params["cid"])
            body = await request.json()
            item = store.add_checklist_item(cid, str(body.get("title") or ""), owner_role=str(body.get("owner_role") or ""), assignee=str(body.get("assignee") or ""), due_date=str(body.get("due_date") or ""))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        return _json({"ok": True, "item": item})

    async def ops_checklist_item(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_mark_attendance(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            iid = int(request.path_params["iid"])
            if request.method == "DELETE":
                store.delete_checklist_item(iid)
                return _json({"ok": True})
            body = await request.json()
            item = store.update_checklist_item(iid, body if isinstance(body, dict) else {}, actor=user.display_name or user.username)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        return _json({"ok": True, "item": item})

    async def ops_course_roster_add(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_mark_attendance(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            cid = int(request.path_params["cid"])
            if not _course_allowed(user, store.get_course(cid)):
                return _json({"ok": False, "error": PF.SCOPE_DENY_MSG}, 403)
            body = await request.json()
            members = body.get("members") if isinstance(body, dict) and isinstance(body.get("members"), list) else [body]
            res = store.add_roster_members(cid, members)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops:roster_add", "ok", user)
        return _json({"ok": True, **res})

    async def ops_roster_delete(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_mark_attendance(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            store.remove_roster_member(int(request.path_params["rid"]))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 404)
        return _json({"ok": True})

    async def ops_course_sessions(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_mark_attendance(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            cid = int(request.path_params["cid"])
            if not _course_allowed(user, store.get_course(cid)):
                return _json({"ok": False, "error": PF.SCOPE_DENY_MSG}, 403)
            body = await request.json()
            sheet = store.create_session(cid, str(body.get("session_date") or ""), title=str(body.get("title") or ""), notes=str(body.get("notes") or ""), created_by=user.display_name or user.username)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops:session_create", "ok", user)
        return _json({"ok": True, "session": sheet})

    async def ops_session_delete(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_manage_courses(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            store.delete_session(int(request.path_params["sid"]))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 404)
        return _json({"ok": True})

    async def ops_session_attendance(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        sid = int(request.path_params["sid"])
        if request.method == "GET":
            try:
                sheet = store.get_session_sheet(sid)
            except ValueError as exc:
                return _json({"ok": False, "error": str(exc)}, 404)
            if PF.is_scoped_role(user.role) and not PF.matches_speech_scope(sheet.get("course_workgroup"), sheet.get("course_title")):
                return _json({"ok": False, "error": PF.SCOPE_DENY_MSG}, 403)
            return _json({"ok": True, "session": sheet})
        if not _can_mark_attendance(user.role):
            return _json({"ok": False, "error": "\u0634\u0645\u0627 \u0645\u062c\u0648\u0632 \u062b\u0628\u062a \u062d\u0636\u0648\u0631 \u0648 \u063a\u06cc\u0627\u0628 \u0646\u062f\u0627\u0631\u06cc\u062f."}, 403)
        try:
            body = await request.json()
            marks = body.get("marks") if isinstance(body, dict) and isinstance(body.get("marks"), list) else [body]
            sheet = store.mark_attendance(sid, marks, actor=user.display_name or user.username)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops:attendance_mark", "ok", user)
        return _json({"ok": True, "session": sheet})

    async def ops_course_attendance_csv(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        try:
            cid = int(request.path_params["cid"])
            if not _course_allowed(user, store.get_course(cid)):
                return _json({"ok": False, "error": PF.SCOPE_DENY_MSG}, 403)
            fname, data = store.export_course_attendance_csv(cid)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 404)
        disp = f"attachment; filename=\"attendance_{cid}.csv\"; filename*=UTF-8''{quote(fname)}"
        return Response(content=data, media_type="text/csv; charset=utf-8", headers={"Content-Disposition": disp, "Cache-Control": "no-store"})

    async def ops_followups(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        st = str(request.query_params.get("status") or "").strip()
        cid_raw = str(request.query_params.get("course_id") or "").strip()
        cid = int(cid_raw) if cid_raw.isdigit() else None
        items = store.list_followups(status=st, course_id=cid)
        if PF.is_scoped_role(user.role):
            items = [f for f in items if PF.matches_speech_scope(f.get("course_workgroup"), f.get("course_title"))]
        return _json({"ok": True, "followups": items})

    async def ops_followup_update(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_followup(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            fid = int(request.path_params["fid"])
            body = await request.json()
            item = store.update_followup(
                fid,
                followup_status=body.get("followup_status") if isinstance(body, dict) else None,
                reason_category=body.get("reason_category") if isinstance(body, dict) else None,
                absence_reason=body.get("absence_reason") if isinstance(body, dict) else None,
                followup_note=body.get("followup_note") if isinstance(body, dict) else None,
                actor=user.display_name or user.username,
                source_kind=str(body.get("source_kind") or "session") if isinstance(body, dict) else "session",
            )
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops:followup_update", "ok", user)
        return _json({"ok": True, "followup": item})

    async def ops_absences_create(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_followup(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            body = await request.json()
            if PF.is_scoped_role(user.role) and not PF.matches_speech_scope(body.get("workgroup"), body.get("course_title")):
                return _json({"ok": False, "error": PF.SCOPE_DENY_MSG}, 403)
            rec = store.create_student_absence(
                student_name=str(body.get("student_name") or ""),
                course_title=str(body.get("course_title") or ""),
                profile_key=str(body.get("profile_key") or ""),
                student_phone=str(body.get("student_phone") or ""),
                workgroup=str(body.get("workgroup") or ""),
                session_label=str(body.get("session_label") or ""),
                absence_date=str(body.get("absence_date") or ""),
                absence_type=str(body.get("absence_type") or "absent"),
                reason_category=str(body.get("reason_category") or ""),
                reason_detail=str(body.get("reason_detail") or ""),
                followup_status=str(body.get("followup_status") or "pending"),
                followup_note=str(body.get("followup_note") or ""),
                actor=user.display_name or user.username,
            )
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops:absence_create", "ok", user)
        return _json({"ok": True, "absence": rec})

    async def ops_absence_item(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_followup(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        aid = int(request.path_params["aid"])
        if request.method == "DELETE":
            try:
                store.delete_student_absence(aid)
            except ValueError as exc:
                return _json({"ok": False, "error": str(exc)}, 404)
            return _json({"ok": True})
        try:
            body = await request.json()
            rec = store.update_student_absence(
                aid,
                session_label=body.get("session_label") if "session_label" in body else None,
                absence_date=body.get("absence_date") if "absence_date" in body else None,
                absence_type=body.get("absence_type") if "absence_type" in body else None,
                reason_category=body.get("reason_category") if "reason_category" in body else None,
                reason_detail=body.get("reason_detail") if "reason_detail" in body else None,
                followup_status=body.get("followup_status") if "followup_status" in body else None,
                followup_note=body.get("followup_note") if "followup_note" in body else None,
                actor=user.display_name or user.username,
            )
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        return _json({"ok": True, "absence": rec})

    async def ops_student_history(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        hist = store.get_student_ops_history(
            profile_key=str(request.query_params.get("profile_key") or "").strip(),
            phone=str(request.query_params.get("phone") or "").strip(),
            name=str(request.query_params.get("name") or "").strip(),
        )
        if PF.is_scoped_role(user.role):
            hist["live_sessions"] = [r for r in hist["live_sessions"] if PF.matches_speech_scope(r.get("workgroup"), r.get("course_title"))]
            hist["absences"] = [r for r in hist["absences"] if PF.matches_speech_scope(r.get("workgroup"), r.get("course_title"))]
        return _json({"ok": True, **hist})

    async def ops_students_lookup(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        q = str(request.query_params.get("q") or "").strip().lower().replace("\u064a", "\u06cc").replace("\u0643", "\u06a9")
        results: list[dict[str, Any]] = []
        if api is not None and callable(getattr(api, "get_executive_analytics", None)):
            try:
                ef = PF.prepare_exec_filters(user.role, {})
                data = PF.filter_response(user.role, "get_executive_analytics", api.get_executive_analytics(ef), api=api)
                for p in (data.get("participants") or []):
                    nm = str(p.get("name") or "").strip()
                    ph = str(p.get("phone") or "").strip()
                    nid = str(p.get("nid") or "").strip()
                    hay = f"{nm} {ph} {nid}".lower().replace("\u064a", "\u06cc").replace("\u0643", "\u06a9")
                    if q and q not in hay:
                        continue
                    results.append({"profile_key": str(p.get("profile_key") or ""), "name": nm, "phone": ph, "nid": nid, "courses_count": int(p.get("courses_count") or 0), "vetting_status": str(p.get("vetting_status") or "normal")})
                    if len(results) >= 35:
                        break
            except Exception:
                pass
        return _json({"ok": True, "students": results})

    return [
        Route("/__web/ops_phase2.js", ops_js, methods=["GET"]),
        Route("/api/ops/summary", ops_summary, methods=["GET"]),
        Route("/api/ops/courses", ops_courses, methods=["GET", "POST"]),
        Route("/api/ops/courses/{cid:int}", ops_course_detail, methods=["GET", "POST", "DELETE"]),
        Route("/api/ops/template/checklist", ops_checklist_template, methods=["GET", "POST"]),
        Route("/api/ops/courses/{cid:int}/checklist", ops_course_checklist_add, methods=["POST"]),
        Route("/api/ops/checklist/{iid:int}", ops_checklist_item, methods=["POST", "DELETE"]),
        Route("/api/ops/courses/{cid:int}/roster", ops_course_roster_add, methods=["POST"]),
        Route("/api/ops/roster/{rid:int}", ops_roster_delete, methods=["DELETE"]),
        Route("/api/ops/courses/{cid:int}/sessions", ops_course_sessions, methods=["POST"]),
        Route("/api/ops/sessions/{sid:int}", ops_session_delete, methods=["DELETE"]),
        Route("/api/ops/sessions/{sid:int}/attendance", ops_session_attendance, methods=["GET", "POST"]),
        Route("/api/ops/courses/{cid:int}/attendance.csv", ops_course_attendance_csv, methods=["GET"]),
        Route("/api/ops/followups", ops_followups, methods=["GET"]),
        Route("/api/ops/followups/{fid:int}", ops_followup_update, methods=["POST"]),
        Route("/api/ops/absences", ops_absences_create, methods=["POST"]),
        Route("/api/ops/absences/{aid:int}", ops_absence_item, methods=["POST", "DELETE"]),
        Route("/api/ops/student-history", ops_student_history, methods=["GET"]),
        Route("/api/ops/students-lookup", ops_students_lookup, methods=["GET"]),
    ]
