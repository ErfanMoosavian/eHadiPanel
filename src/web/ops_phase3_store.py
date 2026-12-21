"""Phase 3 operational store: per-course exams/evaluations, scientific outputs,
installment financial support, replaceable evaluation templates, and AI profile synthesis.
"""
from __future__ import annotations

import json
import re
import sqlite3
import threading
import time
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

VALID_EXAM_STATUSES = ("none", "attended", "absent")
VALID_OUTPUT_STATUSES = ("draft", "submitted", "revision", "approved", "rejected")

DEFAULT_OUTPUT_TEMPLATE: dict[str, Any] = {
    "version": 1,
    "description": "\u0642\u0627\u0644\u0628 \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u062e\u0631\u0648\u062c\u06cc\u200c\u0647\u0627\u06cc \u0639\u0644\u0645\u06cc",
    "formats": [
        "\u0645\u0642\u0627\u0644\u0647 \u0639\u0644\u0645\u06cc",
        "\u0641\u06cc\u0634 \u0645\u0646\u0628\u0631",
        "\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u062a\u062d\u0644\u06cc\u0644\u06cc",
        "\u06af\u0632\u0627\u0631\u0634 \u067e\u0698\u0648\u0647\u0634\u06cc",
        "\u062c\u0632\u0648\u0647 / \u062a\u0644\u062e\u06cc\u0635",
        "\u0645\u062d\u062a\u0648\u0627\u06cc \u0631\u0633\u0627\u0646\u0647\u200c\u0627\u06cc",
        "\u0633\u0627\u06cc\u0631",
    ],
    "criteria": [
        {"id": "c_struct", "label": "\u0627\u0646\u0633\u062c\u0627\u0645 \u0633\u0627\u062e\u062a\u0627\u0631\u06cc \u0648 \u0627\u0631\u062c\u0627\u0639\u200c\u062f\u0647\u06cc \u0645\u0639\u062a\u0628\u0631"},
        {"id": "c_depth", "label": "\u0627\u062a\u0642\u0627\u0646 \u0639\u0644\u0645\u06cc \u0648 \u062f\u0642\u062a \u0645\u062d\u062a\u0648\u0627\u06cc\u06cc"},
        {"id": "c_novelty", "label": "\u0646\u0648\u0622\u0648\u0631\u06cc \u0648 \u067e\u0627\u0633\u062e \u0628\u0647 \u0645\u0633\u0626\u0644\u0647 \u0631\u0648\u0632"},
        {"id": "c_style", "label": "\u0631\u0648\u0627\u0646\u06cc \u0646\u06af\u0627\u0631\u0634 \u0648 \u0642\u0627\u0628\u0644\u06cc\u062a \u0627\u0646\u062a\u0634\u0627\u0631"},
    ],
    "default_unit": "\u062a\u0648\u0645\u0627\u0646",
}


def _norm_phone(p: Any) -> str:
    s = str(p or "").strip()
    trans = str.maketrans("\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669", "01234567890123456789")
    digits = re.sub(r"\D+", "", s.translate(trans))
    if digits.startswith("98") and len(digits) == 12:
        digits = "0" + digits[2:]
    elif len(digits) == 10 and digits.startswith("9"):
        digits = "0" + digits
    return digits


def _norm_fa(s: Any) -> str:
    t = str(s or "").replace("\u064a", "\u06cc").replace("\u0643", "\u06a9")
    return re.sub(r"[\s\u200c]+", " ", t).strip()


def _course_key(s: Any) -> str:
    return _norm_fa(s).lower()


def _profile_key(name: str, phone: str = "", explicit: str = "") -> str:
    if explicit and explicit.strip():
        return explicit.strip()
    ph = _norm_phone(phone)
    if ph:
        return f"ph:{ph}"
    return f"nm:{_norm_fa(name).lower()}"


class OpsPhase3Store:
    def __init__(self, db_path: Path | str, template_path: Path | str | None = None) -> None:
        self.db_path = str(db_path)
        self.template_path = Path(template_path) if template_path else (
            Path(self.db_path).resolve().parent / "storage" / "output_evaluation_template.json"
        )
        self._lock = threading.RLock()
        Path(self.db_path).parent.mkdir(parents=True, exist_ok=True)
        self._ensure_template_file()
        with self._conn() as c:
            c.executescript(
                """
                CREATE TABLE IF NOT EXISTS ops_student_course_evals(
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  profile_key TEXT NOT NULL,
                  student_name TEXT NOT NULL,
                  student_phone TEXT NOT NULL DEFAULT '',
                  course_title TEXT NOT NULL,
                  course_key TEXT NOT NULL,
                  workgroup TEXT NOT NULL DEFAULT '',
                  pre_exam_status TEXT NOT NULL DEFAULT 'none',
                  pre_exam_score TEXT NOT NULL DEFAULT '',
                  post_exam_status TEXT NOT NULL DEFAULT 'none',
                  post_exam_score TEXT NOT NULL DEFAULT '',
                  evaluator_note TEXT NOT NULL DEFAULT '',
                  evaluator_name TEXT NOT NULL DEFAULT '',
                  updated_by TEXT NOT NULL DEFAULT '',
                  updated_at REAL NOT NULL,
                  UNIQUE(profile_key, course_key)
                );
                CREATE TABLE IF NOT EXISTS ops_student_outputs(
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  profile_key TEXT NOT NULL,
                  student_name TEXT NOT NULL,
                  student_phone TEXT NOT NULL DEFAULT '',
                  course_title TEXT NOT NULL,
                  course_key TEXT NOT NULL,
                  workgroup TEXT NOT NULL DEFAULT '',
                  output_format TEXT NOT NULL DEFAULT '',
                  title TEXT NOT NULL,
                  status TEXT NOT NULL DEFAULT 'draft',
                  due_stage1 TEXT NOT NULL DEFAULT '',
                  due_stage2 TEXT NOT NULL DEFAULT '',
                  due_final TEXT NOT NULL DEFAULT '',
                  criteria_json TEXT NOT NULL DEFAULT '[]',
                  final_score TEXT NOT NULL DEFAULT '',
                  evaluator_note TEXT NOT NULL DEFAULT '',
                  created_by TEXT NOT NULL DEFAULT '',
                  created_at REAL NOT NULL,
                  updated_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS ops_output_payments(
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  output_id INTEGER NOT NULL REFERENCES ops_student_outputs(id) ON DELETE CASCADE,
                  installment_no INTEGER NOT NULL DEFAULT 1,
                  paid_date TEXT NOT NULL DEFAULT '',
                  amount INTEGER NOT NULL DEFAULT 0,
                  unit TEXT NOT NULL DEFAULT '\u062a\u0648\u0645\u0627\u0646',
                  note TEXT NOT NULL DEFAULT '',
                  recorded_by TEXT NOT NULL DEFAULT '',
                  created_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS ops_student_ai_summaries(
                  profile_key TEXT PRIMARY KEY,
                  student_name TEXT NOT NULL DEFAULT '',
                  student_phone TEXT NOT NULL DEFAULT '',
                  summary_text TEXT NOT NULL DEFAULT '',
                  model_used TEXT NOT NULL DEFAULT '',
                  generated_by TEXT NOT NULL DEFAULT '',
                  generated_at REAL NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_p3_eval_key ON ops_student_course_evals(profile_key);
                CREATE INDEX IF NOT EXISTS idx_p3_eval_ph ON ops_student_course_evals(student_phone);
                CREATE INDEX IF NOT EXISTS idx_p3_out_key ON ops_student_outputs(profile_key);
                CREATE INDEX IF NOT EXISTS idx_p3_out_ph ON ops_student_outputs(student_phone);
                CREATE INDEX IF NOT EXISTS idx_p3_pay_oid ON ops_output_payments(output_id);
                """
            )

    def _ensure_template_file(self) -> None:
        try:
            self.template_path.parent.mkdir(parents=True, exist_ok=True)
            if not self.template_path.exists():
                self.template_path.write_text(json.dumps(DEFAULT_OUTPUT_TEMPLATE, ensure_ascii=False, indent=2), encoding="utf-8")
        except Exception:
            pass

    def get_output_template(self) -> dict[str, Any]:
        if self.template_path.exists():
            try:
                d = json.loads(self.template_path.read_text(encoding="utf-8"))
                if isinstance(d, dict):
                    fmts = [str(x).strip()[:80] for x in (d.get("formats") or []) if str(x).strip()]
                    crits = []
                    for i, cr in enumerate(d.get("criteria") or []):
                        if isinstance(cr, dict) and str(cr.get("label") or "").strip():
                            crits.append({"id": str(cr.get("id") or f"c_{i+1}")[:40], "label": str(cr["label"]).strip()[:140]})
                        elif isinstance(cr, str) and cr.strip():
                            crits.append({"id": f"c_{i+1}", "label": cr.strip()[:140]})
                    if fmts or crits:
                        return {"version": int(d.get("version") or 1), "formats": fmts or list(DEFAULT_OUTPUT_TEMPLATE["formats"]), "criteria": crits or list(DEFAULT_OUTPUT_TEMPLATE["criteria"]), "default_unit": str(d.get("default_unit") or DEFAULT_OUTPUT_TEMPLATE["default_unit"])[:20]}
            except Exception:
                pass
        return json.loads(json.dumps(DEFAULT_OUTPUT_TEMPLATE))

    def save_output_template(self, formats: list[str], criteria: list[dict[str, Any]], default_unit: str = "") -> dict[str, Any]:
        fmts = [str(x).strip()[:80] for x in (formats or []) if str(x).strip()]
        crits = []
        for i, cr in enumerate(criteria or []):
            if isinstance(cr, dict) and str(cr.get("label") or "").strip():
                crits.append({"id": str(cr.get("id") or f"c_{i+1}")[:40], "label": str(cr["label"]).strip()[:140]})
            elif isinstance(cr, str) and cr.strip():
                crits.append({"id": f"c_{i+1}", "label": cr.strip()[:140]})
        if not fmts:
            raise ValueError("\u062d\u062f\u0627\u0642\u0644 \u06cc\u06a9 \u0642\u0627\u0644\u0628 \u062e\u0631\u0648\u062c\u06cc \u0644\u0627\u0632\u0645 \u0627\u0633\u062a.")
        if not crits:
            raise ValueError("\u062d\u062f\u0627\u0642\u0644 \u06cc\u06a9 \u0645\u0639\u06cc\u0627\u0631 \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u0644\u0627\u0632\u0645 \u0627\u0633\u062a.")
        payload = {"version": 1, "formats": fmts, "criteria": crits, "default_unit": (default_unit or DEFAULT_OUTPUT_TEMPLATE["default_unit"]).strip()[:20]}
        self.template_path.parent.mkdir(parents=True, exist_ok=True)
        self.template_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        return payload

    @contextmanager
    def _conn(self) -> Iterator[sqlite3.Connection]:
        with self._lock:
            c = sqlite3.connect(self.db_path, timeout=10)
            c.row_factory = sqlite3.Row
            c.execute("PRAGMA foreign_keys=ON")
            try:
                yield c
                c.commit()
            finally:
                c.close()

    def upsert_course_eval(self, *, student_name: str, course_title: str, profile_key: str = "", student_phone: str = "", workgroup: str = "", pre_exam_status: str = "none", pre_exam_score: str = "", post_exam_status: str = "none", post_exam_score: str = "", evaluator_note: str = "", evaluator_name: str = "", actor: str = "") -> dict[str, Any]:
        nm = _norm_fa(student_name)
        ct = str(course_title or "").strip()[:180]
        if not nm or not ct:
            raise ValueError("\u0646\u0627\u0645 \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647 \u0648 \u0639\u0646\u0648\u0627\u0646 \u062f\u0648\u0631\u0647 \u0644\u0627\u0632\u0645 \u0627\u0633\u062a.")
        ph = _norm_phone(student_phone)
        pkey = _profile_key(nm, ph, profile_key)
        ck = _course_key(ct)
        pre_s = pre_exam_status if pre_exam_status in VALID_EXAM_STATUSES else "none"
        post_s = post_exam_status if post_exam_status in VALID_EXAM_STATUSES else "none"
        now = time.time()
        with self._conn() as c:
            c.execute(
                "INSERT INTO ops_student_course_evals(profile_key,student_name,student_phone,course_title,course_key,workgroup,pre_exam_status,pre_exam_score,post_exam_status,post_exam_score,evaluator_note,evaluator_name,updated_by,updated_at) "
                "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?) "
                "ON CONFLICT(profile_key,course_key) DO UPDATE SET student_name=excluded.student_name, student_phone=excluded.student_phone, course_title=excluded.course_title, workgroup=excluded.workgroup, pre_exam_status=excluded.pre_exam_status, pre_exam_score=excluded.pre_exam_score, post_exam_status=excluded.post_exam_status, post_exam_score=excluded.post_exam_score, evaluator_note=excluded.evaluator_note, evaluator_name=excluded.evaluator_name, updated_by=excluded.updated_by, updated_at=excluded.updated_at",
                (pkey, nm[:120], ph[:24], ct, ck, str(workgroup or "").strip()[:120], pre_s, str(pre_exam_score or "").strip()[:40], post_s, str(post_exam_score or "").strip()[:40], str(evaluator_note or "").strip()[:1200], str(evaluator_name or "").strip()[:100], (actor or "").strip()[:80], now),
            )
            return dict(c.execute("SELECT * FROM ops_student_course_evals WHERE profile_key=? AND course_key=?", (pkey, ck)).fetchone())

    def _hydrate_output(self, c: sqlite3.Connection, row: sqlite3.Row, include_finance: bool = True) -> dict[str, Any]:
        out = dict(row)
        try:
            out["criteria"] = json.loads(out.pop("criteria_json", "[]") or "[]")
        except Exception:
            out["criteria"] = []
        if include_finance:
            pays = [dict(p) for p in c.execute("SELECT * FROM ops_output_payments WHERE output_id=? ORDER BY installment_no, id", (out["id"],))]
            out["payments"] = pays
            out["total_paid"] = sum(int(p.get("amount") or 0) for p in pays)
        else:
            out["payments"] = []
            out["total_paid"] = 0
        return out

    def create_output(self, data: dict[str, Any], actor: str = "", include_finance: bool = True) -> dict[str, Any]:
        nm = _norm_fa(data.get("student_name"))
        ct = str(data.get("course_title") or "").strip()[:180]
        title = str(data.get("title") or "").strip()[:200]
        if not nm or not ct or not title:
            raise ValueError("\u0646\u0627\u0645 \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647\u060c \u062f\u0648\u0631\u0647 \u0648 \u0639\u0646\u0648\u0627\u0646 \u062e\u0631\u0648\u062c\u06cc \u0644\u0627\u0632\u0645 \u0627\u0633\u062a.")
        ph = _norm_phone(data.get("student_phone"))
        pkey = _profile_key(nm, ph, str(data.get("profile_key") or ""))
        st = str(data.get("status") or "draft")
        if st not in VALID_OUTPUT_STATUSES:
            st = "draft"
        crit = data.get("criteria") if isinstance(data.get("criteria"), list) else []
        now = time.time()
        with self._conn() as c:
            cur = c.execute(
                "INSERT INTO ops_student_outputs(profile_key,student_name,student_phone,course_title,course_key,workgroup,output_format,title,status,due_stage1,due_stage2,due_final,criteria_json,final_score,evaluator_note,created_by,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                (pkey, nm[:120], ph[:24], ct, _course_key(ct), str(data.get("workgroup") or "").strip()[:120], str(data.get("output_format") or "").strip()[:80], title, st, str(data.get("due_stage1") or "").strip()[:40], str(data.get("due_stage2") or "").strip()[:40], str(data.get("due_final") or "").strip()[:40], json.dumps(crit, ensure_ascii=False), str(data.get("final_score") or "").strip()[:40], str(data.get("evaluator_note") or "").strip()[:1000], (actor or "").strip()[:80], now, now),
            )
            row = c.execute("SELECT * FROM ops_student_outputs WHERE id=?", (cur.lastrowid,)).fetchone()
            return self._hydrate_output(c, row, include_finance=include_finance)

    def update_output(self, output_id: int, data: dict[str, Any], include_finance: bool = True) -> dict[str, Any]:
        with self._conn() as c:
            if not c.execute("SELECT id FROM ops_student_outputs WHERE id=?", (int(output_id),)).fetchone():
                raise ValueError("\u062e\u0631\u0648\u062c\u06cc \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.")
            sets, vals = [], []
            for k in ("output_format", "title", "status", "due_stage1", "due_stage2", "due_final", "final_score", "evaluator_note"):
                if k not in data:
                    continue
                v = str(data[k] or "").strip()
                if k == "title" and not v:
                    raise ValueError("\u0639\u0646\u0648\u0627\u0646 \u062e\u0631\u0648\u062c\u06cc \u0646\u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u062f \u062e\u0627\u0644\u06cc \u0628\u0627\u0634\u062f.")
                if k == "status" and v not in VALID_OUTPUT_STATUSES:
                    continue
                sets.append(f"{k}=?")
                vals.append(v[:1000 if k == "evaluator_note" else 200])
            if "criteria" in data and isinstance(data["criteria"], list):
                sets.append("criteria_json=?")
                vals.append(json.dumps(data["criteria"], ensure_ascii=False))
            if sets:
                sets.append("updated_at=?")
                vals.extend([time.time(), int(output_id)])
                c.execute(f"UPDATE ops_student_outputs SET {','.join(sets)} WHERE id=?", vals)
            updated = c.execute("SELECT * FROM ops_student_outputs WHERE id=?", (int(output_id),)).fetchone()
            return self._hydrate_output(c, updated, include_finance=include_finance)

    def delete_output(self, output_id: int) -> None:
        with self._conn() as c:
            if c.execute("DELETE FROM ops_student_outputs WHERE id=?", (int(output_id),)).rowcount == 0:
                raise ValueError("\u062e\u0631\u0648\u062c\u06cc \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.")

    def add_payment(self, output_id: int, *, amount: int, paid_date: str = "", unit: str = "", note: str = "", actor: str = "") -> dict[str, Any]:
        amt = int(amount or 0)
        if amt <= 0:
            raise ValueError("\u0645\u0628\u0644\u063a \u067e\u0631\u062f\u0627\u062e\u062a \u0628\u0627\u06cc\u062f \u0628\u06cc\u0634\u062a\u0631 \u0627\u0632 \u0635\u0641\u0631 \u0628\u0627\u0634\u062f.")
        now = time.time()
        with self._conn() as c:
            if not c.execute("SELECT id FROM ops_student_outputs WHERE id=?", (int(output_id),)).fetchone():
                raise ValueError("\u062e\u0631\u0648\u062c\u06cc \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.")
            nxt = int(c.execute("SELECT COALESCE(MAX(installment_no),0) FROM ops_output_payments WHERE output_id=?", (int(output_id),)).fetchone()[0]) + 1
            u = (unit or self.get_output_template().get("default_unit") or "\u062a\u0648\u0645\u0627\u0646").strip()[:20]
            cur = c.execute("INSERT INTO ops_output_payments(output_id,installment_no,paid_date,amount,unit,note,recorded_by,created_at) VALUES(?,?,?,?,?,?,?,?)", (int(output_id), nxt, str(paid_date or "").strip()[:40], amt, u, str(note or "").strip()[:300], (actor or "").strip()[:80], now))
            c.execute("UPDATE ops_student_outputs SET updated_at=? WHERE id=?", (now, int(output_id)))
            return dict(c.execute("SELECT * FROM ops_output_payments WHERE id=?", (cur.lastrowid,)).fetchone())

    def delete_payment(self, payment_id: int) -> None:
        with self._conn() as c:
            if c.execute("DELETE FROM ops_output_payments WHERE id=?", (int(payment_id),)).rowcount == 0:
                raise ValueError("\u0631\u06a9\u0648\u0631\u062f \u067e\u0631\u062f\u0627\u062e\u062a \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.")

    def save_ai_summary(self, *, profile_key: str, student_name: str, student_phone: str, summary_text: str, model_used: str, actor: str = "") -> dict[str, Any]:
        pkey = _profile_key(student_name, student_phone, profile_key)
        now = time.time()
        with self._conn() as c:
            c.execute(
                "INSERT INTO ops_student_ai_summaries(profile_key,student_name,student_phone,summary_text,model_used,generated_by,generated_at) VALUES(?,?,?,?,?,?,?) "
                "ON CONFLICT(profile_key) DO UPDATE SET student_name=excluded.student_name, student_phone=excluded.student_phone, summary_text=excluded.summary_text, model_used=excluded.model_used, generated_by=excluded.generated_by, generated_at=excluded.generated_at",
                (pkey, _norm_fa(student_name)[:120], _norm_phone(student_phone)[:24], summary_text.strip(), model_used[:60], (actor or "").strip()[:80], now),
            )
            return dict(c.execute("SELECT * FROM ops_student_ai_summaries WHERE profile_key=?", (pkey,)).fetchone())

    def get_student_bundle(self, *, profile_key: str = "", phone: str = "", name: str = "", include_finance: bool = True) -> dict[str, Any]:
        keys = set()
        if profile_key:
            keys.add(profile_key.strip())
        ph = _norm_phone(phone)
        if ph:
            keys.add(f"ph:{ph}")
        nm = _norm_fa(name)
        if nm:
            keys.add(f"nm:{nm.lower()}")
        if not keys and not nm:
            return {"evals": [], "outputs": [], "ai_summary": None}
        placeholders = ",".join("?" for _ in keys) if keys else "''"
        with self._conn() as c:
            evals = [dict(r) for r in c.execute(f"SELECT * FROM ops_student_course_evals WHERE profile_key IN ({placeholders}) OR (? != '' AND student_phone=?) OR (? != '' AND student_name=?) ORDER BY updated_at DESC", [*keys, ph, ph, nm, nm])]
            out_rows = c.execute(f"SELECT * FROM ops_student_outputs WHERE profile_key IN ({placeholders}) OR (? != '' AND student_phone=?) OR (? != '' AND student_name=?) ORDER BY created_at DESC", [*keys, ph, ph, nm, nm]).fetchall()
            outputs = [self._hydrate_output(c, r, include_finance=include_finance) for r in out_rows]
            ai_row = c.execute(f"SELECT * FROM ops_student_ai_summaries WHERE profile_key IN ({placeholders}) OR (? != '' AND student_phone=?) OR (? != '' AND student_name=?) ORDER BY generated_at DESC LIMIT 1", [*keys, ph, ph, nm, nm]).fetchone()
            return {"evals": evals, "outputs": outputs, "ai_summary": dict(ai_row) if ai_row else None}
