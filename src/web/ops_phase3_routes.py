"""Starlette HTTP routes for Phase 3: exams/evaluations, scientific outputs,
installment financial support, replaceable output template, and AI profile synthesis.
"""
from __future__ import annotations

import json
import urllib.request
from pathlib import Path
from typing import Any, Callable

from starlette.requests import Request
from starlette.responses import FileResponse, JSONResponse, Response
from starlette.routing import Route

from src.web import payload_filter as PF
from src.web import permissions as P
from src.web.ops_phase3_store import OpsPhase3Store
from src.web.ops_store import OpsStore

P3_JS = Path(__file__).resolve().parent / "ops_phase3.js"
_DASH = "\u2014"
_COMMA = "\u060c "


def _json(data: Any, status: int = 200) -> JSONResponse:
    return JSONResponse(data, status_code=status, headers={"Cache-Control": "no-store"})


def _can_edit_academic(role: str) -> bool:
    return P.role_has(role, "*") or P.role_has(role, "students.edit") or P.role_has(role, "courses.edit") or role in ("admin", "executive", "office_head", "alumni_officer", "course_summary", "speech_flag")


def _can_manage_template(role: str) -> bool:
    return P.role_has(role, "*") or P.role_has(role, "courses.edit") or role in ("admin", "executive")


def _can_manage_payments(role: str) -> bool:
    return PF.can_view_finance(role) and (P.role_has(role, "*") or role in ("admin", "executive"))


def _local_synthesis(student_name: str, context: dict[str, Any], evals: list[dict[str, Any]], outputs: list[dict[str, Any]], absences: list[dict[str, Any]]) -> str:
    c_cnt = int(context.get("courses_count") or len(context.get("courses") or []) or len(evals) or 0)
    groups = context.get("groups") or []
    loyalty = str(context.get("loyalty") or "").strip()
    vet = str(context.get("vetting_status") or "normal").strip()
    vet_fa = {"approved": "\u0645\u062c\u0627\u0632 / \u062a\u0623\u06cc\u06cc\u062f\u0634\u062f\u0647", "graylist": "\u0644\u06cc\u0633\u062a \u062e\u0627\u06a9\u0633\u062a\u0631\u06cc (\u0646\u06cc\u0627\u0632\u0645\u0646\u062f \u067e\u06cc\u06af\u06cc\u0631\u06cc)", "blacklist": "\u0644\u06cc\u0633\u062a \u0633\u06cc\u0627\u0647"}.get(vet, "\u0639\u0627\u062f\u06cc / \u0645\u062c\u0627\u0632")

    lines: list[str] = []
    grp_txt = _COMMA.join(groups[:4]) if groups else "\u062b\u0628\u062a\u200c\u0646\u0634\u062f\u0647"
    loy_part = f" (\u0633\u0637\u062d \u0627\u0633\u062a\u0645\u0631\u0627\u0631: {loyalty})" if loyalty else ""
    lines.append(f"\u2022 \u062c\u0627\u06cc\u06af\u0627\u0647 \u0622\u0645\u0648\u0632\u0634\u06cc: {student_name} \u062f\u0631 {c_cnt} \u062f\u0648\u0631\u0647{loy_part} \u062f\u0631 \u062d\u0648\u0632\u0647\u200c\u0647\u0627\u06cc \u00ab{grp_txt}\u00bb \u0645\u0634\u0627\u0631\u06a9\u062a \u062f\u0627\u0634\u062a\u0647 \u0648 \u0648\u0636\u0639\u06cc\u062a \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u0627\u0648 \u00ab{vet_fa}\u00bb \u0627\u0633\u062a.")

    if evals:
        pre_n = sum(1 for e in evals if e.get("pre_exam_status") == "attended")
        post_n = sum(1 for e in evals if e.get("post_exam_status") == "attended")
        notes = [f"{e['course_title']}: {e['evaluator_note'][:110]}" for e in evals if str(e.get("evaluator_note") or "").strip()]
        scores = []
        for e in evals:
            ps = e.get("pre_exam_score") or _DASH
            qs = e.get("post_exam_score") or _DASH
            if e.get("pre_exam_score") or e.get("post_exam_score"):
                scores.append(f"{e['course_title']} (\u067e\u06cc\u0634: {ps} / \u067e\u0633: {qs})")
        sc_txt = f" \u0646\u0645\u0631\u0627\u062a: {_COMMA.join(scores[:3])}." if scores else ""
        lines.append(f"\u2022 \u0622\u0632\u0645\u0648\u0646\u200c\u0647\u0627 \u0648 \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u06a9\u06cc\u0641\u06cc: {len(evals)} \u062f\u0648\u0631\u0647 \u062f\u0627\u0631\u0627\u06cc \u062b\u0628\u062a \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc (\u062d\u0636\u0648\u0631 \u062f\u0631 {pre_n} \u067e\u06cc\u0634\u200c\u0622\u0632\u0645\u0648\u0646 \u0648 {post_n} \u067e\u0633\u200c\u0622\u0632\u0645\u0648\u0646).{sc_txt}")
        if notes:
            joined_notes = " | ".join(notes[:3])
            lines.append(f"\u2022 \u062c\u0645\u0639\u200c\u0628\u0646\u062f\u06cc \u0646\u0638\u0631 \u0627\u0631\u0632\u06cc\u0627\u0628\u200c\u0647\u0627: {joined_notes}.")
    else:
        lines.append("\u2022 \u0622\u0632\u0645\u0648\u0646\u200c\u0647\u0627 \u0648 \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc: \u0647\u0646\u0648\u0632 \u0646\u0645\u0631\u0647 \u067e\u06cc\u0634\u200c\u0622\u0632\u0645\u0648\u0646/\u067e\u0633\u200c\u0622\u0632\u0645\u0648\u0646 \u06cc\u0627 \u0646\u0638\u0631 \u0627\u0631\u0632\u06cc\u0627\u0628 \u0628\u0631\u0627\u06cc \u062f\u0648\u0631\u0647\u200c\u0647\u0627\u06cc \u0627\u06cc\u0646 \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647 \u062b\u0628\u062a \u0646\u0634\u062f\u0647 \u0627\u0633\u062a.")

    if outputs:
        app_n = sum(1 for o in outputs if o.get("status") == "approved")
        fmts = list(dict.fromkeys(str(o.get("output_format") or "") for o in outputs if o.get("output_format")))
        fmt_txt = f" \u062f\u0631 \u0642\u0627\u0644\u0628\u200c\u0647\u0627\u06cc \u00ab{_COMMA.join(fmts[:3])}\u00bb." if fmts else "."
        lines.append(f"\u2022 \u062e\u0631\u0648\u062c\u06cc\u200c\u0647\u0627\u06cc \u0639\u0644\u0645\u06cc: \u0645\u062c\u0645\u0648\u0639\u0627\u064b {len(outputs)} \u062e\u0631\u0648\u062c\u06cc \u062b\u0628\u062a\u200c\u0634\u062f\u0647 ({app_n} \u0645\u0648\u0631\u062f \u062a\u0623\u06cc\u06cc\u062f \u0648 \u067e\u0630\u06cc\u0631\u0634\u200c\u0634\u062f\u0647){fmt_txt}")
    else:
        lines.append("\u2022 \u062e\u0631\u0648\u062c\u06cc\u200c\u0647\u0627\u06cc \u0639\u0644\u0645\u06cc: \u062a\u0627\u06a9\u0646\u0648\u0646 \u062e\u0631\u0648\u062c\u06cc \u0639\u0644\u0645\u06cc (\u0645\u0642\u0627\u0644\u0647\u060c \u0641\u06cc\u0634 \u0645\u0646\u0628\u0631 \u0648...) \u062b\u0628\u062a \u0646\u0634\u062f\u0647 \u0627\u0633\u062a.")

    if absences:
        exc_n = sum(1 for a in absences if a.get("absence_type") == "excused" or a.get("followup_status") == "excused")
        reasons = list(dict.fromkeys(str(x) for a in absences for x in (a.get("reason_category"), a.get("reason_detail") or a.get("absence_reason")) if x))
        rsn_txt = f" \u0639\u0644\u0644 \u0627\u0635\u0644\u06cc: {_COMMA.join(reasons[:3])}." if reasons else ""
        lines.append(f"\u2022 \u063a\u06cc\u0628\u062a\u200c\u0647\u0627 \u0648 \u067e\u06cc\u06af\u06cc\u0631\u06cc: {len(absences)} \u0645\u0648\u0631\u062f \u062b\u0628\u062a\u200c\u0634\u062f\u0647 ({exc_n} \u0645\u0648\u0631\u062f \u0645\u0648\u062c\u0647).{rsn_txt}")

    rec = (
        "\u067e\u06cc\u0634\u0646\u0647\u0627\u062f \u0645\u062f\u06cc\u0631\u06cc\u062a\u06cc: \u0628\u0627 \u062a\u0648\u062c\u0647 \u0628\u0647 \u0627\u0633\u062a\u0645\u0631\u0627\u0631 \u062d\u0636\u0648\u0631 \u0628\u0627\u0644\u0627\u060c \u0645\u0646\u0627\u0633\u0628 \u062f\u0639\u0648\u062a \u0628\u0647 \u0647\u0633\u062a\u0647\u200c\u0647\u0627\u06cc \u062a\u062e\u0635\u0635\u06cc \u0648 \u062a\u0639\u0631\u06cc\u0641 \u062e\u0631\u0648\u062c\u06cc \u0639\u0644\u0645\u06cc \u0647\u062f\u0641\u0645\u0646\u062f \u0627\u0633\u062a."
        if c_cnt >= 5 and vet != "blacklist"
        else "\u067e\u06cc\u0634\u0646\u0647\u0627\u062f \u0645\u062f\u06cc\u0631\u06cc\u062a\u06cc: \u062a\u06a9\u0645\u06cc\u0644 \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u067e\u0633\u200c\u0622\u0632\u0645\u0648\u0646 \u0648 \u067e\u06cc\u06af\u06cc\u0631\u06cc \u062a\u062d\u0648\u06cc\u0644 \u062e\u0631\u0648\u062c\u06cc \u0639\u0644\u0645\u06cc \u062f\u0631 \u062f\u0648\u0631\u0647\u200c\u0647\u0627\u06cc \u0622\u062a\u06cc \u062a\u0648\u0635\u06cc\u0647 \u0645\u06cc\u200c\u0634\u0648\u062f."
    )
    lines.append(f"\u2022 {rec}")
    return "\n".join(lines)


def _try_gemini_synthesis(student_name: str, context: dict[str, Any], evals: list[dict[str, Any]], outputs: list[dict[str, Any]], absences: list[dict[str, Any]]) -> tuple[str, str] | None:
    try:
        from src.core.config import Config
        api_key = str(getattr(Config, "GEMINI_API_KEY", "") or "").strip()
        model = str(getattr(Config, "GEMINI_MODEL", "") or "gemini-2.5-flash").strip()
    except Exception:
        return None
    if not api_key:
        return None
    clean_outputs = [{"course": o.get("course_title"), "format": o.get("output_format"), "title": o.get("title"), "status": o.get("status"), "final_score": o.get("final_score"), "evaluator_note": o.get("evaluator_note")} for o in outputs[:12]]
    clean_evals = [{"course": e.get("course_title"), "pre": e.get("pre_exam_score") or e.get("pre_exam_status"), "post": e.get("post_exam_score") or e.get("post_exam_status"), "note": e.get("evaluator_note")} for e in evals[:15]]
    clean_abs = [{"course": a.get("course_title"), "date": a.get("absence_date") or a.get("session_date"), "type": a.get("absence_type") or a.get("att_status"), "reason": a.get("reason_detail") or a.get("absence_reason") or a.get("reason_category")} for a in absences[:15]]
    bundle = {"name": student_name, "courses_count": context.get("courses_count"), "loyalty": context.get("loyalty"), "vetting_status": context.get("vetting_status"), "groups": context.get("groups", [])[:8], "notes": context.get("notes", ""), "tags": context.get("tags", []), "exams_and_evals": clean_evals, "scientific_outputs": clean_outputs, "absences": clean_abs}
    prompt = (
        "\u0634\u0645\u0627 \u0645\u0634\u0627\u0648\u0631 \u0639\u0644\u0645\u06cc-\u0622\u0645\u0648\u0632\u0634\u06cc \u0645\u0624\u0633\u0633\u0647 \u0627\u0645\u0627\u0645 \u0647\u0627\u062f\u06cc \u0647\u0633\u062a\u06cc\u062f. "
        "\u0628\u0631 \u0627\u0633\u0627\u0633 \u062f\u0627\u062f\u0647\u200c\u0647\u0627\u06cc \u0648\u0627\u0642\u0639\u06cc \u0632\u06cc\u0631\u060c \u06cc\u06a9 \u062c\u0645\u0639\u200c\u0628\u0646\u062f\u06cc \u0645\u062f\u06cc\u0631\u06cc\u062a\u06cc \u0641\u0634\u0631\u062f\u0647 \u0648 \u062f\u0642\u06cc\u0642 \u0628\u0647 \u0641\u0627\u0631\u0633\u06cc \u062f\u0631 \u06f4 \u0628\u0646\u062f \u06a9\u0648\u062a\u0627\u0647 (\u0648\u0636\u0639\u06cc\u062a \u062d\u0636\u0648\u0631 \u0648 \u063a\u06cc\u0628\u062a\u060c \u0631\u0648\u0646\u062f \u0622\u0632\u0645\u0648\u0646 \u0648 \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc\u060c \u0638\u0631\u0641\u06cc\u062a \u062e\u0631\u0648\u062c\u06cc \u0639\u0644\u0645\u06cc\u060c \u067e\u06cc\u0634\u0646\u0647\u0627\u062f \u06af\u0627\u0645 \u0628\u0639\u062f\u06cc) \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f. "
        "\u0647\u06cc\u0686 \u062f\u0627\u062f\u0647\u200c\u0627\u06cc \u062c\u0639\u0644 \u0646\u06a9\u0646\u06cc\u062f.\n"
        + json.dumps(bundle, ensure_ascii=False)
    )
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    req_body = json.dumps({"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"temperature": 0.3, "maxOutputTokens": 650}}).encode("utf-8")
    try:
        req = urllib.request.Request(url, data=req_body, method="POST", headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=18) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        cands = payload.get("candidates") or []
        parts = ((cands[0].get("content") or {}).get("parts") or []) if cands else []
        txt = "\n".join(str(p.get("text") or "") for p in parts).strip()
        if txt:
            return txt, model
    except Exception:
        return None
    return None


def build_phase3_routes(auth: Any, current_fn: Callable[[Request], Any], log_fn: Callable[..., None]) -> list[Route]:
    db_path = Path(auth.db_path).resolve().parent / "web_ops.sqlite3"
    p3 = OpsPhase3Store(db_path)
    p2 = OpsStore(db_path)

    async def p3_js(request: Request) -> Response:
        if not P3_JS.exists():
            return _json({"ok": False, "error": "ops_phase3.js not found"}, 404)
        return FileResponse(P3_JS, media_type="application/javascript", headers={"Cache-Control": "no-store"})

    async def p3_template(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if request.method == "GET":
            return _json({"ok": True, "template": p3.get_output_template(), "can_manage_template": _can_manage_template(user.role)})
        if not _can_manage_template(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            body = await request.json()
            tpl = p3.save_output_template(body.get("formats") or [], body.get("criteria") or [], default_unit=str(body.get("default_unit") or ""))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops_p3:template_save", "ok", user)
        return _json({"ok": True, "template": tpl})

    async def p3_student_bundle(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        can_fin = PF.can_view_finance(user.role)
        b = p3.get_student_bundle(profile_key=str(request.query_params.get("profile_key") or "").strip(), phone=str(request.query_params.get("phone") or "").strip(), name=str(request.query_params.get("name") or "").strip(), include_finance=can_fin)
        if PF.is_scoped_role(user.role):
            b["evals"] = [e for e in b["evals"] if PF.matches_speech_scope(e.get("workgroup"), e.get("course_title"))]
            b["outputs"] = [o for o in b["outputs"] if PF.matches_speech_scope(o.get("workgroup"), o.get("course_title"))]
        return _json({"ok": True, **b, "template": p3.get_output_template(), "can_edit": _can_edit_academic(user.role), "can_view_finance": can_fin, "can_manage_payments": _can_manage_payments(user.role), "can_manage_template": _can_manage_template(user.role)})

    async def p3_save_eval(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_edit_academic(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            body = await request.json()
            if PF.is_scoped_role(user.role) and not PF.matches_speech_scope(body.get("workgroup"), body.get("course_title")):
                return _json({"ok": False, "error": PF.SCOPE_DENY_MSG}, 403)
            ev = p3.upsert_course_eval(student_name=str(body.get("student_name") or ""), course_title=str(body.get("course_title") or ""), profile_key=str(body.get("profile_key") or ""), student_phone=str(body.get("student_phone") or ""), workgroup=str(body.get("workgroup") or ""), pre_exam_status=str(body.get("pre_exam_status") or "none"), pre_exam_score=str(body.get("pre_exam_score") or ""), post_exam_status=str(body.get("post_exam_status") or "none"), post_exam_score=str(body.get("post_exam_score") or ""), evaluator_note=str(body.get("evaluator_note") or ""), evaluator_name=str(body.get("evaluator_name") or user.display_name or user.username), actor=user.display_name or user.username)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops_p3:eval_save", "ok", user)
        return _json({"ok": True, "eval": ev})

    async def p3_outputs_create(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_edit_academic(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        try:
            body = await request.json()
            if PF.is_scoped_role(user.role) and not PF.matches_speech_scope(body.get("workgroup"), body.get("course_title")):
                return _json({"ok": False, "error": PF.SCOPE_DENY_MSG}, 403)
            out = p3.create_output(body if isinstance(body, dict) else {}, actor=user.display_name or user.username, include_finance=PF.can_view_finance(user.role))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops_p3:output_create", "ok", user)
        return _json({"ok": True, "output": out})

    async def p3_output_item(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_edit_academic(user.role):
            return _json({"ok": False, "error": "\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062c\u0627\u0632 \u0646\u06cc\u0633\u062a."}, 403)
        oid = int(request.path_params["oid"])
        if request.method == "DELETE":
            try:
                p3.delete_output(oid)
            except ValueError as exc:
                return _json({"ok": False, "error": str(exc)}, 404)
            return _json({"ok": True})
        try:
            body = await request.json()
            out = p3.update_output(oid, body if isinstance(body, dict) else {}, include_finance=PF.can_view_finance(user.role))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops_p3:output_update", "ok", user)
        return _json({"ok": True, "output": out})

    async def p3_payment_add(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_manage_payments(user.role):
            return _json({"ok": False, "error": PF.FINANCE_DENY_MSG}, 403)
        try:
            oid = int(request.path_params["oid"])
            body = await request.json()
            pay = p3.add_payment(oid, amount=int(body.get("amount") or 0), paid_date=str(body.get("paid_date") or ""), unit=str(body.get("unit") or ""), note=str(body.get("note") or ""), actor=user.display_name or user.username)
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 400)
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        log_fn("ops_p3:payment_add", "ok", user)
        return _json({"ok": True, "payment": pay})

    async def p3_payment_delete(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        if not _can_manage_payments(user.role):
            return _json({"ok": False, "error": PF.FINANCE_DENY_MSG}, 403)
        try:
            p3.delete_payment(int(request.path_params["pid"]))
        except ValueError as exc:
            return _json({"ok": False, "error": str(exc)}, 404)
        return _json({"ok": True})

    async def p3_ai_summary(request: Request) -> Response:
        user = current_fn(request)
        if not user:
            return _json({"ok": False}, 401)
        try:
            body = await request.json()
        except Exception:
            return _json({"ok": False, "error": "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a."}, 400)
        nm = str(body.get("student_name") or "").strip()
        ph = str(body.get("student_phone") or "").strip()
        pkey = str(body.get("profile_key") or "").strip()
        ctx = body.get("context") if isinstance(body.get("context"), dict) else {}
        if not nm:
            return _json({"ok": False, "error": "\u0646\u0627\u0645 \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647 \u0644\u0627\u0632\u0645 \u0627\u0633\u062a."}, 400)
        b = p3.get_student_bundle(profile_key=pkey, phone=ph, name=nm, include_finance=False)
        h = p2.get_student_ops_history(profile_key=pkey, phone=ph, name=nm)
        all_abs = (h.get("absences") or []) + [r for r in (h.get("live_sessions") or []) if r.get("att_status") in ("absent", "excused", "late")]
        gem = _try_gemini_synthesis(nm, ctx, b["evals"], b["outputs"], all_abs)
        if gem:
            txt, model_used = gem
        else:
            txt = _local_synthesis(nm, ctx, b["evals"], b["outputs"], all_abs)
            model_used = "local-analyst"
        saved = p3.save_ai_summary(profile_key=pkey, student_name=nm, student_phone=ph, summary_text=txt, model_used=model_used, actor=user.display_name or user.username)
        log_fn("ops_p3:ai_summary", "ok", user)
        return _json({"ok": True, "ai_summary": saved})

    return [
        Route("/__web/ops_phase3.js", p3_js, methods=["GET"]),
        Route("/api/ops/p3/template/outputs", p3_template, methods=["GET", "POST"]),
        Route("/api/ops/p3/student", p3_student_bundle, methods=["GET"]),
        Route("/api/ops/p3/evals", p3_save_eval, methods=["POST"]),
        Route("/api/ops/p3/outputs", p3_outputs_create, methods=["POST"]),
        Route("/api/ops/p3/outputs/{oid:int}", p3_output_item, methods=["POST", "DELETE"]),
        Route("/api/ops/p3/outputs/{oid:int}/payments", p3_payment_add, methods=["POST"]),
        Route("/api/ops/p3/payments/{pid:int}", p3_payment_delete, methods=["DELETE"]),
        Route("/api/ops/p3/ai-summary", p3_ai_summary, methods=["POST"]),
    ]
