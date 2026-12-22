"""Dynamic Database-Backed RBAC Engine (Roles + Per-User Grant/Deny Overrides + Workgroup Scopes)."""
from __future__ import annotations

import hashlib
import json
import sqlite3
import threading
import time
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

from src.web import permissions as P

PERM_CATALOG: list[dict[str, Any]] = [
    {
        "group": "\u062f\u0627\u0634\u0628\u0648\u0631\u062f \u0648 \u0622\u0645\u0627\u0631",
        "items": [
            {"key": "dashboard.view", "label": "\u0645\u0634\u0627\u0647\u062f\u0647 \u062f\u0627\u0634\u0628\u0648\u0631\u062f \u0648 \u0622\u0645\u0627\u0631 \u0622\u0645\u0648\u0632\u0634\u06cc"},
            {"key": "decisions.view", "label": "\u0645\u0634\u0627\u0647\u062f\u0647 \u062f\u0641\u062a\u0631\u0686\u0647 \u062a\u0635\u0645\u06cc\u0645\u200c\u0647\u0627"},
            {"key": "decisions.edit", "label": "\u062b\u0628\u062a \u0648 \u062d\u0630\u0641 \u062f\u0631 \u062f\u0641\u062a\u0631\u0686\u0647 \u062a\u0635\u0645\u06cc\u0645\u200c\u0647\u0627"},
        ],
    },
    {
        "group": "\u0627\u0645\u0648\u0631 \u0645\u0627\u0644\u06cc",
        "items": [
            {"key": "finance.view", "label": "\u0645\u0634\u0627\u0647\u062f\u0647 \u0622\u0645\u0627\u0631 \u0645\u0627\u0644\u06cc \u0648 \u0647\u0632\u06cc\u0646\u0647\u200c\u0647\u0627"},
            {"key": "finance.edit", "label": "\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0642\u0648\u0627\u0639\u062f \u0648 \u067e\u0631\u062f\u0627\u062e\u062a\u200c\u0647\u0627\u06cc \u0645\u0627\u0644\u06cc"},
        ],
    },
    {
        "group": "\u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647\u0627\u0646 \u0648 \u062b\u0628\u062a\u200c\u0646\u0627\u0645",
        "items": [
            {"key": "students.view", "label": "\u0645\u0634\u0627\u0647\u062f\u0647 \u0628\u0627\u0646\u06a9 \u062f\u0627\u0646\u0634\u200c\u067e\u0698\u0648\u0647\u0627\u0646"},
            {"key": "students.edit", "label": "\u0648\u06cc\u0631\u0627\u06cc\u0634 \u067e\u0631\u0648\u0646\u062f\u0647 \u0648 \u06cc\u06a9\u062a\u0627\u0633\u0627\u0632\u06cc"},
            {"key": "registration.view", "label": "\u0645\u0634\u0627\u0647\u062f\u0647 \u0641\u0631\u0645\u200c\u0647\u0627 \u0648 \u062b\u0628\u062a\u200c\u0646\u0627\u0645\u200c\u0647\u0627"},
            {"key": "registration.review", "label": "\u0628\u0631\u0631\u0633\u06cc \u0648 \u062a\u0623\u06cc\u06cc\u062f \u062b\u0628\u062a\u200c\u0646\u0627\u0645\u200c\u0647\u0627"},
            {"key": "blacklist.view", "label": "\u0645\u0634\u0627\u0647\u062f\u0647 \u0644\u06cc\u0633\u062a \u062e\u0627\u06a9\u0633\u062a\u0631\u06cc / \u0633\u06cc\u0627\u0647"},
            {"key": "blacklist.edit", "label": "\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0644\u06cc\u0633\u062a \u062e\u0627\u06a9\u0633\u062a\u0631\u06cc / \u0633\u06cc\u0627\u0647"},
        ],
    },
    {
        "group": "\u062f\u0648\u0631\u0647\u200c\u0647\u0627\u060c \u062d\u0636\u0648\u0631\u063a\u06cc\u0627\u0628 \u0648 \u06a9\u0627\u0631\u062a\u0627\u0628\u0644",
        "items": [
            {"key": "courses.view", "label": "\u0645\u0634\u0627\u0647\u062f\u0647 \u062f\u0648\u0631\u0647\u200c\u0647\u0627 \u0648 \u0627\u0633\u0627\u062a\u06cc\u062f"},
            {"key": "courses.edit", "label": "\u062a\u0639\u0631\u06cc\u0641 \u0648 \u0648\u06cc\u0631\u0627\u06cc\u0634 \u062f\u0648\u0631\u0647\u200c\u0647\u0627 \u0648 \u06a9\u0627\u0631\u062a\u0627\u0628\u0644"},
            {"key": "attendance.view", "label": "\u0645\u0634\u0627\u0647\u062f\u0647 \u062d\u0636\u0648\u0631\u063a\u06cc\u0627\u0628"},
            {"key": "attendance.edit", "label": "\u062b\u0628\u062a \u062d\u0636\u0648\u0631\u063a\u06cc\u0627\u0628 \u0648 \u067e\u06cc\u06af\u06cc\u0631\u06cc \u063a\u0627\u06cc\u0628\u06cc\u0646"},
        ],
    },
    {
        "group": "\u0627\u0633\u0646\u0627\u062f\u060c \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06cc \u0648 \u0633\u06cc\u0633\u062a\u0645",
        "items": [
            {"key": "documents.manage", "label": "\u0645\u062f\u06cc\u0631\u06cc\u062a \u0627\u0633\u0646\u0627\u062f \u0648 \u062f\u0628\u06cc\u0631\u062e\u0627\u0646\u0647"},
            {"key": "ai.use", "label": "\u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u0627\u0632 \u062f\u0633\u062a\u06cc\u0627\u0631 \u0647\u0648\u0634\u0645\u0646\u062f"},
            {"key": "brain.manage", "label": "\u0645\u062f\u06cc\u0631\u06cc\u062a \u0647\u0633\u062a\u0647 \u0647\u0648\u0634\u0645\u0646\u062f \u0648 \u062d\u0627\u0641\u0638\u0647"},
            {"key": "settings.edit", "label": "\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0633\u0627\u0645\u0627\u0646\u0647 \u0648 \u0628\u0631\u0646\u062f\u06cc\u0646\u06af"},
            {"key": "logs.view", "label": "\u0645\u0634\u0627\u0647\u062f\u0647 \u0633\u0644\u0627\u0645\u062a \u0633\u0627\u0645\u0627\u0646\u0647 \u0648 \u0644\u0627\u06af\u200c\u0647\u0627"},
            {"key": "backup.run", "label": "\u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u200c\u06af\u06cc\u0631\u06cc (Backup)"},
        ],
    },
]

KNOWN_PERMS: frozenset[str] = frozenset(it["key"] for g in PERM_CATALOG for it in g["items"])


class RbacStore:
    def __init__(self, db_path: Path | str) -> None:
        self.db_path = str(db_path)
        self._lock = threading.RLock()
        self._role_cache: dict[str, set[str]] = {}
        self._user_cache: dict[int, dict[str, Any]] = {}
        Path(self.db_path).parent.mkdir(parents=True, exist_ok=True)
        with self._conn() as c:
            c.executescript(
                """
                CREATE TABLE IF NOT EXISTS rbac_role_perms(
                  role_key TEXT PRIMARY KEY,
                  perms_json TEXT NOT NULL,
                  updated_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS rbac_user_overrides(
                  user_id INTEGER PRIMARY KEY,
                  grant_json TEXT NOT NULL DEFAULT '[]',
                  deny_json TEXT NOT NULL DEFAULT '[]',
                  workgroups_json TEXT NOT NULL DEFAULT '[]',
                  updated_at REAL NOT NULL
                );
                """
            )
        self.reload()

    @contextmanager
    def _conn(self) -> Iterator[sqlite3.Connection]:
        with self._lock:
            c = sqlite3.connect(self.db_path, timeout=10)
            c.row_factory = sqlite3.Row
            try:
                yield c
                c.commit()
            finally:
                c.close()

    def reload(self) -> None:
        with self._conn() as c:
            r_map: dict[str, set[str]] = {rk: set(rdef.get("perms") or set()) for rk, rdef in P.ROLES.items()}
            for r in c.execute("SELECT role_key, perms_json FROM rbac_role_perms"):
                rk = str(r["role_key"])
                if rk == "admin":
                    r_map[rk] = {P.ALL}
                    continue
                if rk in r_map:
                    try:
                        r_map[rk] = {str(x) for x in json.loads(r["perms_json"] or "[]") if str(x) in KNOWN_PERMS}
                    except Exception:
                        pass
            u_map: dict[int, dict[str, Any]] = {}
            for r in c.execute("SELECT user_id, grant_json, deny_json, workgroups_json FROM rbac_user_overrides"):
                try:
                    u_map[int(r["user_id"])] = {
                        "grant": {str(x) for x in json.loads(r["grant_json"] or "[]") if str(x) in KNOWN_PERMS},
                        "deny": {str(x) for x in json.loads(r["deny_json"] or "[]") if str(x) in KNOWN_PERMS},
                        "workgroups": [str(x).strip() for x in json.loads(r["workgroups_json"] or "[]") if str(x).strip()],
                    }
                except Exception:
                    pass
            self._role_cache = r_map
            self._user_cache = u_map

    def get_role_perms(self, role: str) -> set[str]:
        if role == "admin":
            return {P.ALL}
        with self._lock:
            if role in self._role_cache:
                return set(self._role_cache[role])
        return set(P.ROLES.get(role, {}).get("perms") or set())

    def role_has(self, role: str, perm: str) -> bool:
        perms = self.get_role_perms(role)
        return P.ALL in perms or perm in perms

    def get_user_override(self, user_id: int) -> dict[str, Any]:
        with self._lock:
            ov = self._user_cache.get(int(user_id))
            if not ov:
                return {"grant": set(), "deny": set(), "workgroups": []}
            return {"grant": set(ov["grant"]), "deny": set(ov["deny"]), "workgroups": list(ov["workgroups"])}

    def effective_perms(self, user: Any) -> set[str]:
        role = getattr(user, "role", "") if not isinstance(user, str) else user
        if role == "admin":
            return {P.ALL}
        uid = getattr(user, "id", None) if not isinstance(user, str) else None
        base = self.get_role_perms(role)
        if uid is None:
            return base
        ov = self.get_user_override(int(uid))
        if P.ALL in base:
            base = set(KNOWN_PERMS)
        return (base | ov["grant"]) - ov["deny"]

    def user_has(self, user: Any, perm: str) -> bool:
        if perm == "auth":
            return bool(user)
        perms = self.effective_perms(user)
        return P.ALL in perms or perm in perms

    def get_user_workgroups(self, user: Any) -> list[str]:
        uid = getattr(user, "id", None) if not isinstance(user, str) else None
        if uid is None:
            return []
        return self.get_user_override(int(uid))["workgroups"]

    def cache_bucket(self, user: Any) -> str:
        role = getattr(user, "role", "") if not isinstance(user, str) else user
        if role == "admin":
            return "full_fin"
        perms = sorted(self.effective_perms(user))
        wgs = sorted(self.get_user_workgroups(user))
        has_fin = (P.ALL in perms) or ("finance.view" in perms)
        if role == "speech_flag" and not wgs:
            return f"scoped:speech_flag:{'fin' if has_fin else 'nofin'}"
        if not wgs:
            return "full_fin" if has_fin else "full_nofin"
        sig = hashlib.sha1(json.dumps({"f": has_fin, "w": wgs}, ensure_ascii=False).encode("utf-8")).hexdigest()[:10]
        return f"scoped_u:{sig}"

    def set_role_perms(self, role_key: str, perms: list[str]) -> list[str]:
        if role_key == "admin":
            raise ValueError("\u062f\u0633\u062a\u0631\u0633\u06cc \u0645\u062f\u06cc\u0631 \u0627\u0631\u0634\u062f \u0642\u0641\u0644 \u0627\u0633\u062a \u0648 \u0642\u0627\u0628\u0644 \u0645\u062d\u062f\u0648\u062f\u0633\u0627\u0632\u06cc \u0646\u06cc\u0633\u062a.")
        if role_key not in P.ROLES:
            raise ValueError("\u0646\u0642\u0634 \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a.")
        clean = sorted({str(x) for x in (perms or []) if str(x) in KNOWN_PERMS})
        with self._conn() as c:
            c.execute(
                "INSERT INTO rbac_role_perms(role_key, perms_json, updated_at) VALUES(?,?,?) "
                "ON CONFLICT(role_key) DO UPDATE SET perms_json=excluded.perms_json, updated_at=excluded.updated_at",
                (role_key, json.dumps(clean), time.time()),
            )
        self.reload()
        return clean

    def reset_role_perms(self, role_key: str) -> list[str]:
        if role_key not in P.ROLES or role_key == "admin":
            raise ValueError("\u0646\u0642\u0634 \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a.")
        with self._conn() as c:
            c.execute("DELETE FROM rbac_role_perms WHERE role_key=?", (role_key,))
        self.reload()
        return sorted(self.get_role_perms(role_key))

    def set_user_override(self, user_id: int, *, grant: list[str] | None = None, deny: list[str] | None = None, workgroups: list[str] | None = None) -> dict[str, Any]:
        g_clean = sorted({str(x) for x in (grant or []) if str(x) in KNOWN_PERMS})
        d_clean = sorted({str(x) for x in (deny or []) if str(x) in KNOWN_PERMS})
        w_clean = sorted({str(x).strip()[:100] for x in (workgroups or []) if str(x).strip()})
        with self._conn() as c:
            if not g_clean and not d_clean and not w_clean:
                c.execute("DELETE FROM rbac_user_overrides WHERE user_id=?", (int(user_id),))
            else:
                c.execute(
                    "INSERT INTO rbac_user_overrides(user_id, grant_json, deny_json, workgroups_json, updated_at) VALUES(?,?,?,?,?) "
                    "ON CONFLICT(user_id) DO UPDATE SET grant_json=excluded.grant_json, deny_json=excluded.deny_json, workgroups_json=excluded.workgroups_json, updated_at=excluded.updated_at",
                    (int(user_id), json.dumps(g_clean), json.dumps(d_clean), json.dumps(w_clean, ensure_ascii=False), time.time()),
                )
        self.reload()
        return {"grant": g_clean, "deny": d_clean, "workgroups": w_clean}
