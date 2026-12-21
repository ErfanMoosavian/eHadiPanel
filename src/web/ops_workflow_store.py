"""Phase 7 v2: Independent Executive Task & Checklist Hub (Asl & Shoqooq) with Dynamic Staff Directory."""
from __future__ import annotations

import datetime
import io
import json
import re
import sqlite3
import threading
import time
import xml.etree.ElementTree as ET
import zipfile
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

DEFAULT_COURSE_SECTIONS: list[dict[str, Any]] = json.loads('[{"key": "s_01", "title": "\\u0631\\u0635\\u062f \\u0648 \\u0645\\u0633\\u0623\\u0644\\u0647\\u200c\\u06cc\\u0627\\u0628\\u06cc", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0639\\u0644\\u0645\\u06cc-\\u067e\\u0698\\u0648\\u0647\\u0634\\u06cc", "items": [{"title": "\\u0627\\u0648\\u0644\\u0648\\u06cc\\u062a\\u200c\\u0633\\u0646\\u062c\\u06cc \\u0645\\u0633\\u0627\\u0626\\u0644", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u0627\\u0631\\u062c\\u0627\\u0639 \\u0628\\u0647 \\u06a9\\u0627\\u0631\\u06af\\u0631\\u0648\\u0647\\u200c\\u0647\\u0627", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}]}, {"key": "s_02", "title": "\\u062a\\u0635\\u0648\\u06cc\\u0628 \\u0639\\u0646\\u0648\\u0627\\u0646 \\u062f\\u0631 \\u0634\\u0648\\u0631\\u0627\\u06cc \\u0639\\u0644\\u0645\\u06cc", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0639\\u0644\\u0645\\u06cc-\\u067e\\u0698\\u0648\\u0647\\u0634\\u06cc", "items": [{"title": "\\u0635\\u0648\\u0631\\u062a\\u062c\\u0644\\u0633\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u0645\\u0635\\u0648\\u0628\\u0627\\u062a", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}]}, {"key": "s_03", "title": "\\u06a9\\u0627\\u0631\\u0634\\u0646\\u0627\\u0633\\u0627\\u0646", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0639\\u0644\\u0645\\u06cc-\\u067e\\u0698\\u0648\\u0647\\u0634\\u06cc", "items": [{"title": "\\u0631\\u0635\\u062f \\u0633\\u0624\\u0627\\u0644\\u0627\\u062a \\u0648 \\u0634\\u0628\\u0647\\u0627\\u062a \\u0628\\u0647\\u200c\\u0631\\u0648\\u0632 \\u0648 \\u0627\\u0634\\u062e\\u0627\\u0635\\u06cc \\u06a9\\u0647 \\u062f\\u0631 \\u0627\\u06cc\\u0646 \\u0632\\u0645\\u06cc\\u0646\\u0647 \\u0634\\u0628\\u0647\\u0647 \\u06cc\\u0627 \\u0645\\u0633\\u0623\\u0644\\u0647 \\u062f\\u0627\\u0631\\u0646\\u062f", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u062f\\u0633\\u062a\\u0647\\u200c\\u0628\\u0646\\u062f\\u06cc \\u0645\\u0633\\u0627\\u0626\\u0644", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u0631\\u0635\\u062f \\u067e\\u0627\\u0633\\u062e\\u200c\\u0647\\u0627 \\u0627\\u0639\\u0645 \\u0627\\u0632 \\u062a\\u0623\\u0644\\u06cc\\u0641\\u0627\\u062a\\u060c \\u062f\\u0648\\u0631\\u0647\\u200c\\u0647\\u0627 \\u0648 ...", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u0627\\u0631\\u0627\\u0626\\u0647 \\u067e\\u06cc\\u0634\\u0646\\u0647\\u0627\\u062f \\u0627\\u0633\\u0627\\u062a\\u06cc\\u062f \\u062c\\u0647\\u062a \\u062f\\u0639\\u0648\\u062a", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}]}, {"key": "s_04", "title": "\\u0628\\u0631\\u0646\\u0627\\u0645\\u0647\\u200c\\u0631\\u06cc\\u0632\\u06cc \\u0639\\u0644\\u0645\\u06cc \\u0648 \\u0627\\u0633\\u0627\\u062a\\u06cc\\u062f", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0639\\u0644\\u0645\\u06cc-\\u067e\\u0698\\u0648\\u0647\\u0634\\u06cc", "items": [{"title": "\\u0628\\u0631\\u0631\\u0633\\u06cc \\u06a9\\u0627\\u0631 \\u06a9\\u0627\\u0631\\u0634\\u0646\\u0627\\u0633 \\u062f\\u0631 \\u0634\\u0648\\u0631\\u0627\\u06cc \\u0639\\u0644\\u0645\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u0627\\u0631\\u0632\\u06cc\\u0627\\u0628\\u06cc \\u0627\\u0633\\u0627\\u062a\\u06cc\\u062f \\u0642\\u0628\\u0644 \\u062f\\u0648\\u0631\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u0647\\u0645\\u0627\\u0647\\u0646\\u06af\\u06cc \\u0628\\u0627 \\u0627\\u0633\\u0627\\u062a\\u06cc\\u062f \\u0642\\u0628\\u0644 \\u062f\\u0648\\u0631\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u0647\\u0645\\u0627\\u0647\\u0646\\u06af\\u06cc \\u0628\\u0627 \\u0627\\u0633\\u0627\\u062a\\u06cc\\u062f \\u062c\\u0647\\u062a \\u0633\\u0631\\u0641\\u0635\\u0644 / \\u0639\\u0646\\u0648\\u0627\\u0646 / \\u0632\\u0645\\u0627\\u0646", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u0633\\u0631\\u0641\\u0635\\u0644\\u200c\\u0646\\u06af\\u0627\\u0631\\u06cc \\u0632\\u06cc\\u0631 \\u0646\\u0638\\u0631 \\u0627\\u0633\\u0627\\u062a\\u06cc\\u062f", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u062a\\u0639\\u06cc\\u06cc\\u0646 \\u0646\\u0648\\u0639 \\u062e\\u0631\\u0648\\u062c\\u06cc \\u0648 \\u0633\\u0624\\u0627\\u0644\\u0627\\u062a \\u0648 \\u0639\\u0646\\u0627\\u0648\\u06cc\\u0646 \\u0648 ...", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}]}, {"key": "s_05", "title": "\\u067e\\u0648\\u0633\\u062a\\u0631 \\u0648 \\u0641\\u0631\\u0645 \\u062b\\u0628\\u062a\\u200c\\u0646\\u0627\\u0645", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0631\\u0633\\u0627\\u0646\\u0647", "items": [{"title": "\\u067e\\u0648\\u0633\\u062a\\u0631 \\u2014 \\u0639\\u0646\\u0648\\u0627\\u0646 \\u0698\\u0648\\u0631\\u0646\\u0627\\u0644\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u067e\\u0648\\u0633\\u062a\\u0631 \\u2014 \\u0627\\u0637\\u0644\\u0627\\u0639\\u200c\\u0631\\u0633\\u0627\\u0646\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u067e\\u0648\\u0633\\u062a\\u0631 \\u2014 \\u0645\\u0639\\u0631\\u0641\\u06cc \\u062f\\u0648\\u0631\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u067e\\u0648\\u0633\\u062a\\u0631 \\u2014 \\u0645\\u0639\\u0631\\u0641\\u06cc \\u0627\\u0633\\u062a\\u0627\\u062f", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u067e\\u0631\\u0633\\u200c\\u0644\\u0627\\u06cc\\u0646 / \\u0633\\u0627\\u062e\\u062a \\u0641\\u0631\\u0645 \\u062b\\u0628\\u062a\\u200c\\u0646\\u0627\\u0645 \\u062f\\u0648\\u0631\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}]}, {"key": "s_06", "title": "\\u062a\\u0628\\u0644\\u06cc\\u063a\\u0627\\u062a", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0631\\u0633\\u0627\\u0646\\u0647", "items": [{"title": "\\u06af\\u0631\\u0648\\u0647 \\u0648 \\u06a9\\u0627\\u0646\\u0627\\u0644\\u200c\\u0647\\u0627\\u06cc \\u0648\\u0627\\u0628\\u0633\\u062a\\u0647", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u067e\\u06cc\\u0627\\u0645\\u06a9 \\u062a\\u0628\\u0644\\u06cc\\u063a\\u0627\\u062a\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u0645\\u062e\\u0627\\u0637\\u0628\\u06cc\\u0646 \\u0627\\u06cc\\u062a\\u0627", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u06a9\\u0627\\u0646\\u0627\\u0644\\u200c\\u0647\\u0627\\u06cc \\u062a\\u0628\\u0644\\u06cc\\u063a\\u06cc", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u0646\\u0635\\u0628 \\u067e\\u0648\\u0633\\u062a\\u0631", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f \\u0648 \\u062e\\u0648\\u0628\\u200c\\u0631\\u0648", "per_session": false}, {"title": "\\u067e\\u06cc\\u0627\\u0645\\u06a9 \\u0622\\u062e\\u0631\\u06cc\\u0646 \\u0645\\u0647\\u0644\\u062a \\u062b\\u0628\\u062a\\u200c\\u0646\\u0627\\u0645", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}]}, {"key": "s_07", "title": "\\u062a\\u0623\\u06cc\\u06cc\\u062f \\u062b\\u0628\\u062a\\u200c\\u0646\\u0627\\u0645 \\u0648 \\u067e\\u06cc\\u0627\\u0645\\u06a9\\u200c\\u0647\\u0627\\u06cc \\u067e\\u0630\\u06cc\\u0631\\u0634", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0622\\u0645\\u0648\\u0632\\u0634\\u06cc", "items": [{"title": "\\u062a\\u0623\\u06cc\\u06cc\\u062f \\u062b\\u0628\\u062a\\u200c\\u0646\\u0627\\u0645 (\\u0633\\u0646 / \\u0645\\u062d\\u0644 \\u0648\\u0644\\u0627\\u062f\\u062a / \\u0631\\u0632\\u0648\\u0645\\u0647)", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0622\\u0642\\u0627\\u06cc\\u0627\\u0646", "per_session": false}, {"title": "\\u0628\\u0631\\u0631\\u0633\\u06cc \\u0644\\u06cc\\u0633\\u062a \\u062e\\u0627\\u06a9\\u0633\\u062a\\u0631\\u06cc \\u0648 \\u0645\\u062d\\u0631\\u0648\\u0645\\u06cc\\u0646", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u0627\\u0631\\u0633\\u0627\\u0644 \\u067e\\u06cc\\u0627\\u0645\\u06a9 \\u062a\\u0623\\u06cc\\u06cc\\u062f", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u0627\\u0631\\u0633\\u0627\\u0644 \\u067e\\u06cc\\u0627\\u0645\\u06a9 \\u0622\\u062f\\u0631\\u0633", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u0627\\u0631\\u0633\\u0627\\u0644 \\u067e\\u06cc\\u0627\\u0645\\u06a9 \\u06cc\\u0627\\u062f\\u0622\\u0648\\u0631\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": true}, {"title": "\\u067e\\u06cc\\u0634\\u200c\\u0622\\u0632\\u0645\\u0648\\u0646", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}]}, {"key": "s_08", "title": "\\u0647\\u0645\\u0627\\u0647\\u0646\\u06af\\u06cc \\u0633\\u0645\\u0639\\u06cc \\u0628\\u0635\\u0631\\u06cc \\u0648 \\u062a\\u062f\\u0627\\u0631\\u06a9\\u0627\\u062a", "department": "\\u0627\\u0645\\u0648\\u0631 \\u0627\\u062c\\u0631\\u0627\\u06cc\\u06cc \\u0648 \\u0631\\u0633\\u0627\\u0646\\u0647", "items": [{"title": "\\u0647\\u0645\\u0627\\u0647\\u0646\\u06af\\u06cc \\u062a\\u0635\\u0648\\u06cc\\u0631\\u0628\\u0631\\u062f\\u0627\\u0631", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u0647\\u0645\\u0627\\u0647\\u0646\\u06af\\u06cc \\u0639\\u06a9\\u0627\\u0633", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0622\\u0642\\u0627\\u06cc\\u0627\\u0646", "per_session": false}, {"title": "\\u0647\\u0645\\u0627\\u0647\\u0646\\u06af\\u06cc \\u0635\\u0648\\u062a", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u067e\\u062e\\u0634 \\u0632\\u0646\\u062f\\u0647", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u0646\\u0638\\u0627\\u0641\\u062a", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u062e\\u0648\\u0628\\u200c\\u0631\\u0648", "per_session": false}, {"title": "\\u067e\\u0630\\u06cc\\u0631\\u0627\\u06cc\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u062e\\u0648\\u0628\\u200c\\u0631\\u0648", "per_session": true}, {"title": "\\u0628\\u0646\\u0631 \\u0648\\u0631\\u0648\\u062f\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u0628\\u0646\\u0631 \\u0646\\u0645\\u0627\\u06cc\\u0634\\u06af\\u0631", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u0627\\u06cc\\u0627\\u0628 \\u0648 \\u0630\\u0647\\u0627\\u0628 \\u0627\\u0633\\u0627\\u062a\\u06cc\\u062f", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": true}]}, {"key": "s_09", "title": "\\u0627\\u062c\\u0631\\u0627\\u06cc \\u062c\\u0644\\u0633\\u0627\\u062a \\u062f\\u0648\\u0631\\u0647", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0622\\u0645\\u0648\\u0632\\u0634\\u06cc", "items": [{"title": "\\u0622\\u0644\\u200c\\u06cc\\u0633", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u062d\\u0636\\u0648\\u0631 \\u0648 \\u063a\\u06cc\\u0627\\u0628", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": true}, {"title": "\\u0627\\u0631\\u0632\\u06cc\\u0627\\u0628\\u06cc \\u0639\\u0644\\u0645\\u06cc \\u0648 ... \\u0627\\u0633\\u0627\\u062a\\u06cc\\u062f", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": true}, {"title": "\\u0645\\u062f\\u06cc\\u0631\\u06cc\\u062a \\u06a9\\u0644\\u0627\\u0633 (\\u0633\\u0624\\u0627\\u0644\\u0627\\u062a\\u060c \\u0646\\u0638\\u0645 \\u0648 ...)", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": false}, {"title": "\\u0645\\u0639\\u0631\\u0641\\u06cc \\u062e\\u0631\\u0648\\u062c\\u06cc\\u200c\\u0645\\u062d\\u0648\\u0631\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": true}, {"title": "\\u06a9\\u0644\\u06cc\\u067e \\u067e\\u0646\\u062c\\u0631\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u06a9\\u0627\\u063a\\u0630 \\u062e\\u0631\\u0648\\u062c\\u06cc\\u200c\\u0647\\u0627", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u062e\\u0644\\u0627\\u0635\\u0647 \\u062f\\u0648\\u0631\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "per_session": true}, {"title": "\\u0646\\u0642\\u062f \\u0648 \\u0646\\u0638\\u0631 \\u0628\\u0647 \\u0627\\u0633\\u062a\\u0627\\u062f", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631 \\u0648 \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": true}, {"title": "\\u0628\\u0627\\u0631\\u06af\\u0630\\u0627\\u0631\\u06cc \\u0645\\u0642\\u0627\\u0644\\u0627\\u062a \\u0648 ...", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}]}, {"key": "s_10", "title": "\\u067e\\u06cc\\u06af\\u06cc\\u0631\\u06cc \\u063a\\u0627\\u06cc\\u0628\\u06cc\\u0646", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0622\\u0645\\u0648\\u0632\\u0634\\u06cc", "items": [{"title": "\\u062a\\u0645\\u0627\\u0633 \\u0628\\u0627 \\u063a\\u0627\\u06cc\\u0628\\u06cc\\u0646", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": true}, {"title": "\\u062d\\u0630\\u0641 \\u063a\\u0627\\u06cc\\u0628\\u06cc\\u0646 \\u0646\\u0627\\u0645\\u0646\\u0638\\u0645", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": true}, {"title": "\\u062a\\u06a9\\u0645\\u06cc\\u0644 \\u0644\\u06cc\\u0633\\u062a \\u062e\\u0627\\u06a9\\u0633\\u062a\\u0631\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}]}, {"key": "s_11", "title": "\\u0622\\u0631\\u0634\\u06cc\\u0648 \\u0648 \\u0645\\u062d\\u062a\\u0648\\u0627\\u06cc \\u0631\\u0633\\u0627\\u0646\\u0647\\u200c\\u0627\\u06cc \\u062f\\u0648\\u0631\\u0647", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0631\\u0633\\u0627\\u0646\\u0647", "items": [{"title": "\\u0622\\u0631\\u0634\\u06cc\\u0648 \\u0635\\u0648\\u062a \\u0648 \\u062a\\u0635\\u0648\\u06cc\\u0631 \\u2014 \\u062a\\u0644\\u06af\\u0631\\u0627\\u0645", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u0622\\u0631\\u0634\\u06cc\\u0648 \\u0635\\u0648\\u062a \\u0648 \\u062a\\u0635\\u0648\\u06cc\\u0631 \\u2014 \\u0647\\u0627\\u0631\\u062f", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u0622\\u0631\\u0634\\u06cc\\u0648 \\u0635\\u0648\\u062a \\u0648 \\u062a\\u0635\\u0648\\u06cc\\u0631 \\u2014 \\u0641\\u0636\\u0627\\u06cc \\u0627\\u0628\\u0631\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u0627\\u0631\\u0633\\u0627\\u0644 \\u0635\\u0648\\u062a \\u0628\\u0647 \\u0645\\u062e\\u0627\\u0637\\u0628\\u06cc\\u0646 \\u0645\\u062c\\u0627\\u0632\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": true}, {"title": "\\u06af\\u0632\\u0627\\u0631\\u0634 \\u062a\\u0635\\u0648\\u06cc\\u0631\\u06cc \\u062f\\u0648\\u0631\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0648\\u0633\\u0648\\u06cc\\u0627\\u0646", "per_session": false}, {"title": "\\u062a\\u062f\\u0648\\u06cc\\u0646 \\u062a\\u0635\\u0648\\u06cc\\u0631", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0648\\u0633\\u0648\\u06cc\\u0627\\u0646", "per_session": false}, {"title": "\\u06a9\\u0644\\u06cc\\u067e\\u200c\\u0633\\u0627\\u0632\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0648\\u0633\\u0648\\u06cc\\u0627\\u0646", "per_session": false}, {"title": "\\u0628\\u0627\\u0631\\u06af\\u0630\\u0627\\u0631\\u06cc \\u0645\\u062d\\u062a\\u0648\\u0627 \\u062f\\u0631 \\u0641\\u0636\\u0627\\u06cc \\u0645\\u062c\\u0627\\u0632\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0648\\u0633\\u0648\\u06cc\\u0627\\u0646 \\u0648 \\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u06af\\u0632\\u0627\\u0631\\u0634 \\u0646\\u0647\\u0627\\u06cc\\u06cc \\u062f\\u0648\\u0631\\u0647\\u200c\\u0647\\u0627", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0648\\u0633\\u0648\\u06cc\\u0627\\u0646", "per_session": false}, {"title": "\\u0622\\u0631\\u0634\\u06cc\\u0648 \\u062f\\u0631 \\u06a9\\u0627\\u0646\\u0627\\u0644 \\u067e\\u0634\\u062a\\u06cc\\u0628\\u0627\\u0646", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u06cc\\u06a9\\u0633\\u0627\\u0646\\u200c\\u0633\\u0627\\u0632\\u06cc \\u067e\\u0627\\u0648\\u0631\\u067e\\u0648\\u06cc\\u0646\\u062a \\u0627\\u0633\\u0627\\u062a\\u06cc\\u062f", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}]}, {"key": "s_12", "title": "\\u0646\\u0638\\u0631\\u0633\\u0646\\u062c\\u06cc\\u060c \\u0622\\u0632\\u0645\\u0648\\u0646 \\u0648 \\u06af\\u0648\\u0627\\u0647\\u06cc \\u062f\\u0648\\u0631\\u0647", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0622\\u0645\\u0648\\u0632\\u0634\\u06cc", "items": [{"title": "\\u0646\\u0638\\u0631\\u0633\\u0646\\u062c\\u06cc \\u062f\\u0648\\u0631\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": true}, {"title": "\\u0622\\u0632\\u0645\\u0648\\u0646 \\u062f\\u0648\\u0631\\u0647 \\u2014 \\u0641\\u0631\\u0627\\u062e\\u0648\\u0627\\u0646", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u0622\\u0632\\u0645\\u0648\\u0646 \\u062f\\u0648\\u0631\\u0647 \\u2014 \\u0628\\u0631\\u06af\\u0632\\u0627\\u0631\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u0622\\u0632\\u0645\\u0648\\u0646 \\u062f\\u0648\\u0631\\u0647 \\u2014 \\u062a\\u0635\\u062d\\u06cc\\u062d", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u0622\\u0632\\u0645\\u0648\\u0646 \\u062f\\u0648\\u0631\\u0647 \\u2014 \\u0648\\u0627\\u0631\\u062f \\u06a9\\u0631\\u062f\\u0646 \\u0646\\u0645\\u0631\\u0627\\u062a", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "per_session": false}, {"title": "\\u06af\\u0648\\u0627\\u0647\\u06cc \\u062f\\u0648\\u0631\\u0647 \\u2014 \\u0641\\u0631\\u0627\\u062e\\u0648\\u0627\\u0646", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u06af\\u0648\\u0627\\u0647\\u06cc \\u062f\\u0648\\u0631\\u0647 \\u2014 \\u0648\\u0627\\u0631\\u06cc\\u0632 \\u0648\\u062c\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u06af\\u0648\\u0627\\u0647\\u06cc \\u062f\\u0648\\u0631\\u0647 \\u2014 \\u0635\\u062f\\u0648\\u0631", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u06af\\u0648\\u0627\\u0647\\u06cc \\u062f\\u0648\\u0631\\u0647 \\u2014 \\u0627\\u0645\\u0636\\u0627\\u0621", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}]}, {"key": "s_13", "title": "\\u067e\\u06cc\\u06af\\u06cc\\u0631\\u06cc \\u062e\\u0631\\u0648\\u062c\\u06cc\\u200c\\u0647\\u0627\\u060c \\u062f\\u0627\\u0646\\u0634\\u200c\\u0622\\u0645\\u0648\\u062e\\u062a\\u06af\\u0627\\u0646 \\u0648 \\u062d\\u0642\\u200c\\u0627\\u0644\\u062a\\u062f\\u0631\\u06cc\\u0633", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0639\\u0644\\u0645\\u06cc-\\u067e\\u0698\\u0648\\u0647\\u0634\\u06cc", "items": [{"title": "\\u067e\\u06cc\\u06af\\u06cc\\u0631\\u06cc \\u062e\\u0631\\u0648\\u062c\\u06cc\\u200c\\u0647\\u0627 \\u2014 \\u062a\\u0635\\u0648\\u06cc\\u0628", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u067e\\u06cc\\u06af\\u06cc\\u0631\\u06cc \\u062e\\u0631\\u0648\\u062c\\u06cc\\u200c\\u0647\\u0627 \\u2014 \\u0627\\u0631\\u0632\\u06cc\\u0627\\u0628\\u06cc \\u0633\\u0627\\u062e\\u062a\\u0627\\u0631\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u067e\\u06cc\\u06af\\u06cc\\u0631\\u06cc \\u062e\\u0631\\u0648\\u062c\\u06cc\\u200c\\u0647\\u0627 \\u2014 \\u0627\\u0631\\u0632\\u06cc\\u0627\\u0628\\u06cc \\u0639\\u0644\\u0645\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u062d\\u0645\\u0627\\u06cc\\u062a \\u0627\\u0632 \\u062e\\u0631\\u0648\\u062c\\u06cc", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u0622\\u0645\\u0627\\u062f\\u0647\\u200c\\u0633\\u0627\\u0632\\u06cc \\u062e\\u0631\\u0648\\u062c\\u06cc\\u200c\\u0647\\u0627 \\u062c\\u0647\\u062a \\u0686\\u0627\\u067e \\u0648 \\u0646\\u0634\\u0631 \\u0648 ...", "owner_person": "\\u062a\\u0639\\u06cc\\u06cc\\u0646\\u200c\\u0646\\u0634\\u062f\\u0647", "per_session": false}, {"title": "\\u062a\\u0639\\u0627\\u0645\\u0644 \\u0628\\u0639\\u062f \\u0627\\u0632 \\u062f\\u0648\\u0631\\u0647 \\u2014 \\u0627\\u062f\\u0627\\u0631\\u0647 \\u06a9\\u0627\\u0646\\u0627\\u0644 \\u062f\\u0627\\u0646\\u0634\\u200c\\u0622\\u0645\\u0648\\u062e\\u062a\\u06af\\u0627\\u0646", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u062a\\u0639\\u0627\\u0645\\u0644 \\u0628\\u0639\\u062f \\u0627\\u0632 \\u062f\\u0648\\u0631\\u0647 \\u2014 \\u06a9\\u062a\\u0627\\u0628\\u062e\\u0627\\u0646\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "per_session": false}, {"title": "\\u062d\\u0642\\u200c\\u0627\\u0644\\u062a\\u062f\\u0631\\u06cc\\u0633 \\u0627\\u0633\\u0627\\u062a\\u06cc\\u062f", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0622\\u0642\\u0627\\u06cc\\u0627\\u0646", "per_session": false}]}]')
DEFAULT_STANDING_SECTIONS: list[dict[str, Any]] = json.loads('[{"key": "st_01", "title": "\\u0634\\u0648\\u0631\\u0627\\u06cc \\u062f\\u0627\\u062e\\u0644\\u06cc \\u0648 \\u0645\\u0635\\u0648\\u0628\\u0627\\u062a", "department": "\\u062f\\u0628\\u06cc\\u0631\\u062e\\u0627\\u0646\\u0647", "items": [{"title": "\\u0628\\u0631\\u06af\\u0632\\u0627\\u0631\\u06cc \\u062c\\u0644\\u0633\\u0627\\u062a \\u0634\\u0648\\u0631\\u0627\\u06cc \\u062f\\u0627\\u062e\\u0644\\u06cc", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u062f\\u0633\\u062a\\u0648\\u0631 \\u062c\\u0644\\u0633\\u0647", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u0635\\u0648\\u0631\\u062a\\u062c\\u0644\\u0633\\u0647", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u0645\\u0635\\u0648\\u0628\\u0627\\u062a \\u0648 \\u0622\\u0626\\u06cc\\u0646\\u200c\\u0646\\u0627\\u0645\\u0647\\u200c\\u0647\\u0627", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}]}, {"key": "st_02", "title": "\\u06af\\u0632\\u0627\\u0631\\u0634 \\u0639\\u0645\\u0644\\u06a9\\u0631\\u062f \\u0648 \\u0622\\u0631\\u0634\\u06cc\\u0648", "department": "\\u062f\\u0628\\u06cc\\u0631\\u062e\\u0627\\u0646\\u0647", "items": [{"title": "\\u06af\\u0632\\u0627\\u0631\\u0634 \\u0639\\u0645\\u0644\\u06a9\\u0631\\u062f \\u2014 \\u0633\\u0627\\u0639\\u062a", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u06af\\u0632\\u0627\\u0631\\u0634 \\u0639\\u0645\\u0644\\u06a9\\u0631\\u062f \\u2014 \\u0634\\u0631\\u062d \\u0641\\u0639\\u0627\\u0644\\u06cc\\u062a", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u06af\\u0632\\u0627\\u0631\\u0634 \\u0639\\u0645\\u0644\\u06a9\\u0631\\u062f \\u2014 \\u0627\\u0631\\u0627\\u0626\\u0647 \\u062e\\u0631\\u0648\\u062c\\u06cc \\u0627\\u0642\\u062f\\u0627\\u0645\\u0627\\u062a", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u0622\\u0631\\u0634\\u06cc\\u0648 \\u06a9\\u0644\\u0627\\u0646 \\u0645\\u0624\\u0633\\u0633\\u0647", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}, {"title": "\\u062a\\u0642\\u0648\\u06cc\\u0645 \\u0627\\u062c\\u0631\\u0627\\u06cc\\u06cc", "owner_person": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "per_session": false}]}, {"key": "st_03", "title": "\\u0635\\u0648\\u0631\\u062a \\u0645\\u0627\\u0644\\u06cc \\u0648 \\u0628\\u0631\\u0646\\u0627\\u0645\\u0647 \\u0648 \\u0628\\u0648\\u062f\\u062c\\u0647", "department": "\\u0627\\u0645\\u0648\\u0631 \\u0645\\u0627\\u0644\\u06cc \\u0648 \\u0645\\u062f\\u06cc\\u0631\\u06cc\\u062a", "items": [{"title": "\\u0635\\u0648\\u0631\\u062a \\u0645\\u0627\\u0644\\u06cc \\u2014 \\u0645\\u062f\\u06cc\\u0631\\u06cc\\u062a \\u062a\\u0646\\u062e\\u0648\\u0627\\u0647", "owner_person": "\\u062a\\u0639\\u06cc\\u06cc\\u0646\\u200c\\u0646\\u0634\\u062f\\u0647", "per_session": false}, {"title": "\\u0635\\u0648\\u0631\\u062a \\u0645\\u0627\\u0644\\u06cc \\u2014 \\u0622\\u0645\\u0627\\u062f\\u0647\\u200c\\u0633\\u0627\\u0632\\u06cc \\u06af\\u0632\\u0627\\u0631\\u0634 \\u0645\\u0627\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0622\\u0642\\u0627\\u06cc\\u0627\\u0646", "per_session": false}, {"title": "\\u0628\\u0631\\u0646\\u0627\\u0645\\u0647 \\u0648 \\u0628\\u0648\\u062f\\u062c\\u0647", "owner_person": "\\u0622\\u0642\\u0627\\u06cc \\u0622\\u0642\\u0627\\u06cc\\u0627\\u0646", "per_session": false}]}]')
DEFAULT_STAFF: list[dict[str, str]] = json.loads('[{"name": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u062d\\u0645\\u062f\\u067e\\u0648\\u0631", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0639\\u0644\\u0645\\u06cc-\\u067e\\u0698\\u0648\\u0647\\u0634\\u06cc"}, {"name": "\\u0622\\u0642\\u0627\\u06cc \\u06a9\\u0645\\u0646\\u062f\\u06cc", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0622\\u0645\\u0648\\u0632\\u0634\\u06cc \\u0648 \\u062f\\u0627\\u0646\\u0634\\u200c\\u0622\\u0645\\u0648\\u062e\\u062a\\u06af\\u0627\\u0646"}, {"name": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0647\\u062f\\u0648\\u06cc\\u200c\\u0646\\u0698\\u0627\\u062f", "department": "\\u0645\\u0639\\u0627\\u0648\\u0646\\u062a \\u0627\\u062c\\u0631\\u0627\\u06cc\\u06cc \\u0648 \\u0631\\u0633\\u0627\\u0646\\u0647"}, {"name": "\\u0628\\u0627\\u0641\\u0631\\u0627\\u0646\\u06cc", "department": "\\u062f\\u0628\\u06cc\\u0631\\u062e\\u0627\\u0646\\u0647 \\u0648 \\u0631\\u0633\\u0627\\u0646\\u0647"}, {"name": "\\u0622\\u0642\\u0627\\u06cc \\u0622\\u0642\\u0627\\u06cc\\u0627\\u0646", "department": "\\u0645\\u062f\\u06cc\\u0631\\u06cc\\u062a \\u0648 \\u0627\\u0645\\u0648\\u0631 \\u0645\\u0627\\u0644\\u06cc"}, {"name": "\\u0622\\u0642\\u0627\\u06cc \\u0645\\u0648\\u0633\\u0648\\u06cc\\u0627\\u0646", "department": "\\u062a\\u0648\\u0644\\u06cc\\u062f \\u0645\\u062d\\u062a\\u0648\\u0627 \\u0648 \\u0631\\u0633\\u0627\\u0646\\u0647"}, {"name": "\\u0622\\u0642\\u0627\\u06cc \\u062e\\u0648\\u0628\\u200c\\u0631\\u0648", "department": "\\u062a\\u062f\\u0627\\u0631\\u06a9\\u0627\\u062a \\u0648 \\u067e\\u0634\\u062a\\u06cc\\u0628\\u0627\\u0646\\u06cc"}, {"name": "\\u0622\\u0642\\u0627\\u06cc \\u0627\\u0634\\u0631\\u0641\\u200c\\u0627\\u0644\\u06a9\\u062a\\u0627\\u0628\\u06cc", "department": ""}, {"name": "\\u0622\\u0642\\u0627\\u06cc \\u062d\\u0627\\u062c\\u06cc\\u200c\\u062d\\u0633\\u06cc\\u0646\\u06cc", "department": ""}]')
REMOVED_LEGACY_NAMES = ("\u0628\u06cc\u0637\u0631\u0627\u0646", "\u0628\u06cc\u0637\u0631\u0641\u0627\u0646", "\u0628\u0647\u0634\u062a\u06cc")


def _tdiv(a: int, b: int) -> int:
    return int(a / b)


def _tmod(a: int, b: int) -> int:
    return a - _tdiv(a, b) * b


def _jalali_today_parts() -> tuple[int, int, int, int, int]:
    now = datetime.datetime.now()
    gy, gm, gd = now.year, now.month, now.day
    jdn = _tdiv((gy + _tdiv(gm - 8, 6) + 100100) * 1461, 4) + _tdiv(153 * _tmod(gm + 9, 12) + 2, 5) + gd - 34840408 - _tdiv(_tdiv(gy + 100100 + _tdiv(gm - 8, 6), 100) * 3, 4) + 752
    breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178]
    jy, leap_j, jp, jump = gy - 621, -14, breaks[0], 0
    for jm_b in breaks[1:]:
        jump = jm_b - jp
        if jy < jm_b:
            break
        leap_j = leap_j + _tdiv(jump, 33) * 8 + _tdiv(_tmod(jump, 33), 4)
        jp = jm_b
    n = jy - jp
    leap_j = leap_j + _tdiv(n, 33) * 8 + _tdiv(_tmod(n, 33) + 3, 4)
    if _tmod(jump, 33) == 4 and jump - n == 4:
        leap_j += 1
    leap_g = _tdiv(gy, 4) - _tdiv((_tdiv(gy, 100) + 1) * 3, 4) - 150
    march = 20 + leap_j - leap_g
    if jump - n < 6:
        n = n - jump + _tdiv(jump + 4, 33) * 33
    leap = _tmod(_tmod(n + 1, 33) - 1, 4)
    if leap == -1:
        leap = 4
    jdn1f = _tdiv((gy + _tdiv(3 - 8, 6) + 100100) * 1461, 4) + _tdiv(153 * _tmod(3 + 9, 12) + 2, 5) + march - 34840408 - _tdiv(_tdiv(gy + 100100 + _tdiv(3 - 8, 6), 100) * 3, 4) + 752
    k = jdn - jdn1f
    if k >= 0:
        if k <= 185:
            jm, jd = 1 + _tdiv(k, 31), _tmod(k, 31) + 1
        else:
            k -= 186
            jm, jd = 7 + _tdiv(k, 30), _tmod(k, 30) + 1
    else:
        jy -= 1
        k += 179 + (1 if leap == 1 else 0)
        jm, jd = 7 + _tdiv(k, 30), _tmod(k, 30) + 1
    return jy, jm, jd, now.hour, now.minute


def _today_jalali_str() -> str:
    jy, jm, jd, _, _ = _jalali_today_parts()
    return f"{jy:04d}/{jm:02d}/{jd:02d}"


def _now_jalali_dt() -> str:
    jy, jm, jd, hh, mm = _jalali_today_parts()
    return f"{jy:04d}/{jm:02d}/{jd:02d} - {hh:02d}:{mm:02d}"


def _norm_fa(s: Any) -> str:
    return re.sub(r"\s+", " ", str(s or "").replace("\u064a", "\u06cc").replace("\u0643", "\u06a9")).strip()


def _norm_cmp_date(val: str) -> str:
    trans = str.maketrans("\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669", "01234567890123456789")
    m = re.search(r"(\d{4})[/\-](\d{1,2})[/\-](\d{1,2})", str(val or "").translate(trans))
    return f"{int(m.group(1)):04d}/{int(m.group(2)):02d}/{int(m.group(3)):02d}" if m else ""


def _owner_matches(owner_field: str, query_person: str) -> bool:
    q = _norm_fa(query_person).replace("\u0622\u0642\u0627\u06cc ", "").replace("\u200c", "").replace(" ", "")
    o = _norm_fa(owner_field).replace("\u200c", "").replace(" ", "")
    return bool(q and q in o)



_TITLE_PREFIXES = (
    "\u062d\u062c\u062a \u0627\u0644\u0627\u0633\u0644\u0627\u0645 \u0648\u0627\u0644\u0645\u0633\u0644\u0645\u06cc\u0646",
    "\u062d\u062c\u062a \u0627\u0644\u0627\u0633\u0644\u0627\u0645 \u0648 \u0627\u0644\u0645\u0633\u0644\u0645\u06cc\u0646",
    "\u062d\u062c\u062a\u200c\u0627\u0644\u0627\u0633\u0644\u0627\u0645 \u0648\u0627\u0644\u0645\u0633\u0644\u0645\u06cc\u0646",
    "\u062d\u062c\u062a\u200c\u0627\u0644\u0627\u0633\u0644\u0627\u0645",
    "\u062d\u062c\u062a \u0627\u0644\u0627\u0633\u0644\u0627\u0645",
    "\u0622\u06cc\u062a \u0627\u0644\u0644\u0647",
    "\u0622\u06cc\u062a\u200c\u0627\u0644\u0644\u0647",
    "\u062c\u0646\u0627\u0628 \u0622\u0642\u0627\u06cc",
    "\u0633\u0631\u06a9\u0627\u0631 \u062e\u0627\u0646\u0645",
    "\u0622\u0642\u0627\u06cc", "\u062e\u0627\u0646\u0645", "\u062f\u06a9\u062a\u0631", "\u0645\u0647\u0646\u062f\u0633", "\u0627\u0633\u062a\u0627\u062f", "\u0634\u06cc\u062e", "\u0633\u06cc\u062f",
)

def _strip_titles(s: str) -> str:
    txt = _norm_fa(s).replace("\u200c", " ")
    for pfx in _TITLE_PREFIXES:
        p = _norm_fa(pfx).replace("\u200c", " ")
        txt = re.sub(r"(?:^|\s)" + re.escape(p) + r"(?=\s|$)", " ", txt)
    return re.sub(r"\s+", " ", txt).strip()

def _owner_segments(owner_field: str) -> set[str]:
    raw = _norm_fa(owner_field)
    if not raw or "\u062a\u0639\u06cc\u06cc\u0646" in raw:
        return set()
    return {c for pt in re.split(r"\s+\u0648\s+|[\u060c,/]+", raw) for c in [_strip_titles(pt).replace(" ", "")] if len(c) >= 2}

def can_user_toggle_owner(owner_field: str, *, is_manager: bool = False, username: str = "", display_name: str = "", linked_staff_names: list[str] | None = None) -> bool:
    if is_manager:
        return True
    segs = _owner_segments(owner_field)
    if not segs:
        return False
    cands = {c for sn in (linked_staff_names or []) for c in [_strip_titles(sn).replace(" ", "")] if len(c) >= 2}
    toks = [t for t in _strip_titles(display_name).split() if len(t) >= 2]
    if toks:
        cands.add("".join(toks)); cands.add(toks[-1])
        if len(toks) >= 2:
            cands.add(toks[-2] + toks[-1])
    u = _norm_fa(username).replace("\u200c", "").replace(" ", "")
    if len(u) >= 3 and re.search(r"[\u0600-\u06FF]", u):
        cands.add(u)
    return bool(segs & cands)


def _clean_sections(raw_sections: Any) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for s_idx, sec in enumerate(raw_sections or []):
        if not isinstance(sec, dict):
            continue
        stitle = _norm_fa(sec.get("title"))[:180]
        dept = _norm_fa(sec.get("department") or sec.get("owner_role"))[:100]
        items: list[dict[str, Any]] = []
        for it in (sec.get("items") or []):
            if isinstance(it, str):
                t = _norm_fa(it)[:240]
                if t:
                    items.append({"title": t, "owner_person": "", "per_session": False})
            elif isinstance(it, dict):
                t = _norm_fa(it.get("title"))[:240]
                if not t:
                    continue
                items.append({"title": t, "owner_person": _norm_fa(it.get("owner_person") or it.get("owner_role"))[:100], "per_session": bool(it.get("per_session"))})
        if not stitle and not items:
            continue
        out.append({"key": re.sub(r"[^a-zA-Z0-9_]+", "", str(sec.get("key") or ""))[:24] or f"s_{s_idx + 1:02d}", "title": stitle or f"\u0628\u062e\u0634 {s_idx + 1}", "department": dept or "\u0627\u0645\u0648\u0631 \u0627\u062c\u0631\u0627\u06cc\u06cc", "items": items[:60]})
    return out[:40]


def parse_docx_checklist(docx_bytes: bytes) -> list[dict[str, Any]]:
    try:
        with zipfile.ZipFile(io.BytesIO(docx_bytes)) as zf:
            xml_bytes = zf.read("word/document.xml")
    except Exception as exc:
        raise ValueError("\u0641\u0627\u06cc\u0644 \u0648\u0631\u062f (.docx) \u0645\u0639\u062a\u0628\u0631 \u0646\u06cc\u0633\u062a.") from exc

    W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
    root = ET.fromstring(xml_bytes)
    body = root.find(f"{W_NS}body")
    if body is None:
        raise ValueError("\u0645\u062d\u062a\u0648\u0627\u06cc\u06cc \u062f\u0631 \u0641\u0627\u06cc\u0644 \u0648\u0631\u062f \u06cc\u0627\u0641\u062a \u0646\u0634\u062f.")

    def _p_txt(p_el: ET.Element) -> str:
        return _norm_fa("".join(t.text or "" for t in p_el.iter(f"{W_NS}t")))

    sections: list[dict[str, Any]] = []
    sec_map: dict[str, dict[str, Any]] = {}

    def _get_sec(title: str) -> dict[str, Any]:
        t = _norm_fa(title) or "\u0627\u0642\u062f\u0627\u0645\u0627\u062a \u0627\u062c\u0631\u0627\u06cc\u06cc"
        if t not in sec_map:
            obj = {"key": f"s_{len(sections) + 1:02d}", "title": t, "department": "\u0627\u0645\u0648\u0631 \u0627\u062c\u0631\u0627\u06cc\u06cc", "items": []}
            sec_map[t] = obj
            sections.append(obj)
        return sec_map[t]

    for tbl in body.findall(f"{W_NS}tbl"):
        rows: list[list[str]] = []
        for tr in tbl.findall(f"{W_NS}tr"):
            cells = [_norm_fa(" ".join(_p_txt(p) for p in tc.findall(f"{W_NS}p") if _p_txt(p))) for tc in tr.findall(f"{W_NS}tc")]
            if any(cells):
                rows.append(cells)
        if not rows:
            continue
        c_macro, c_sub, c_owner, c_prog, start_i = 0, 1, 2, 4, 0
        for r_idx, r in enumerate(rows[:3]):
            joined = " ".join(r)
            if "\u06a9\u0644\u0627\u0646" in joined or "\u0645\u0633\u0626\u0648\u0644" in joined or "\u0627\u0642\u062f\u0627\u0645" in joined:
                start_i = r_idx + 1
                for ci, h in enumerate(r):
                    if "\u06a9\u0644\u0627\u0646" in h or "\u0641\u0627\u0632" in h: c_macro = ci
                    elif "\u062c\u0632\u0626\u06cc" in h or "\u0648\u0638\u06cc\u0641\u0647" in h: c_sub = ci
                    elif "\u0645\u0633\u0626\u0648\u0644" in h: c_owner = ci
                    elif "\u067e\u06cc\u0634\u0631\u0641\u062a" in h: c_prog = ci
                break
        last_macro, last_owner = "", ""
        for r in rows[start_i:]:
            macro = r[c_macro] if c_macro < len(r) else ""
            sub = r[c_sub] if c_sub < len(r) else ""
            owner = r[c_owner] if c_owner < len(r) else ""
            prog = " ".join(r[c_prog:]) if c_prog < len(r) else ""
            if macro:
                last_macro, last_owner = macro, owner
            if not macro and not sub:
                continue
            sec_title = last_macro or macro or "\u0627\u0642\u062f\u0627\u0645\u0627\u062a \u0627\u062c\u0631\u0627\u06cc\u06cc"
            item_title = sub if sub else macro
            eff_owner = owner or last_owner
            _get_sec(sec_title)["items"].append({"title": item_title[:240], "owner_person": eff_owner[:100], "per_session": ("\u062c\u0644\u0633\u0647" in prog)})

    cleaned = [s for s in sections if s["items"]]
    if not cleaned:
        raise ValueError("\u062c\u062f\u0648\u0644 \u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u062f\u0631 \u0641\u0627\u06cc\u0644 \u0648\u0631\u062f \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.")
    return _clean_sections(cleaned)


class OpsWorkflowStore:
    def __init__(self, db_path: Path | str, template_path: Path | str | None = None) -> None:
        self.db_path = str(db_path)
        self.template_path = Path(template_path) if template_path else (Path(self.db_path).resolve().parent / "storage" / "workflow_asl_shoqooq.json")
        self._lock = threading.RLock()
        Path(self.db_path).parent.mkdir(parents=True, exist_ok=True)
        self.template_path.parent.mkdir(parents=True, exist_ok=True)
        with self._conn() as c:
            c.executescript(
                """
                CREATE TABLE IF NOT EXISTS ops_wf_staff(
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  name TEXT NOT NULL UNIQUE,
                  department TEXT NOT NULL DEFAULT '',
                  sort_order INTEGER NOT NULL DEFAULT 0,
                  created_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS ops_wf_tasks(
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  course_id INTEGER NOT NULL DEFAULT 0,
                  section_key TEXT NOT NULL DEFAULT 's_01',
                  section_title TEXT NOT NULL,
                  department TEXT NOT NULL DEFAULT '',
                  section_order INTEGER NOT NULL DEFAULT 0,
                  item_order INTEGER NOT NULL DEFAULT 0,
                  title TEXT NOT NULL,
                  owner_person TEXT NOT NULL DEFAULT '',
                  per_session INTEGER NOT NULL DEFAULT 0,
                  sessions_done_json TEXT NOT NULL DEFAULT '[]',
                  due_date TEXT NOT NULL DEFAULT '',
                  is_done INTEGER NOT NULL DEFAULT 0,
                  done_by TEXT NOT NULL DEFAULT '',
                  done_by_role TEXT NOT NULL DEFAULT '',
                  done_at REAL,
                  done_at_str TEXT NOT NULL DEFAULT '',
                  note TEXT NOT NULL DEFAULT '',
                  created_at REAL NOT NULL,
                  updated_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS ops_wf_activity(
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  course_id INTEGER NOT NULL DEFAULT 0,
                  course_title TEXT NOT NULL DEFAULT '',
                  task_id INTEGER,
                  task_title TEXT NOT NULL DEFAULT '',
                  section_title TEXT NOT NULL DEFAULT '',
                  action TEXT NOT NULL DEFAULT 'done',
                  actor_name TEXT NOT NULL DEFAULT '',
                  actor_role TEXT NOT NULL DEFAULT '',
                  note TEXT NOT NULL DEFAULT '',
                  created_at REAL NOT NULL,
                  created_at_str TEXT NOT NULL DEFAULT ''
                );
                CREATE INDEX IF NOT EXISTS idx_wf_cid ON ops_wf_tasks(course_id, section_order, item_order);
                CREATE INDEX IF NOT EXISTS idx_wf_owner ON ops_wf_tasks(owner_person);
                CREATE INDEX IF NOT EXISTS idx_wf_act ON ops_wf_activity(created_at DESC);
                """
            )
            now = time.time()
            if c.execute("SELECT COUNT(*) FROM ops_wf_staff").fetchone()[0] == 0:
                for idx, st in enumerate(DEFAULT_STAFF):
                    c.execute("INSERT OR IGNORE INTO ops_wf_staff(name, department, sort_order, created_at) VALUES(?,?,?,?)", (st["name"], st["department"], idx, now))
            st_cols = {r[1] for r in c.execute('PRAGMA table_info(ops_wf_staff)')}
            if 'linked_username' not in st_cols:
                c.execute("ALTER TABLE ops_wf_staff ADD COLUMN linked_username TEXT NOT NULL DEFAULT ''")
            self._migrate_staff_cleanup(c)
            if c.execute("SELECT COUNT(*) FROM ops_wf_tasks WHERE course_id=0").fetchone()[0] == 0:
                self._seed_conn(c, 0, DEFAULT_STANDING_SECTIONS)
        if not self.template_path.exists():
            self.save_template(DEFAULT_COURSE_SECTIONS, sync_courses=False)
        else:
            try:
                raw_txt = self.template_path.read_text(encoding="utf-8")
                if any(fn in raw_txt for fn in REMOVED_LEGACY_NAMES):
                    self.save_template(DEFAULT_COURSE_SECTIONS, sync_courses=False)
            except Exception:
                pass

    def _migrate_staff_cleanup(self, c: sqlite3.Connection) -> None:
        now = time.time()
        for r in c.execute("SELECT id, name FROM ops_wf_staff").fetchall():
            if any(bad in str(r["name"]) for bad in REMOVED_LEGACY_NAMES):
                c.execute("DELETE FROM ops_wf_staff WHERE id=?", (r["id"],))
        max_ord = c.execute("SELECT COALESCE(MAX(sort_order), 0) FROM ops_wf_staff").fetchone()[0]
        for nm in ("\u0622\u0642\u0627\u06cc \u0627\u0634\u0631\u0641\u200c\u0627\u0644\u06a9\u062a\u0627\u0628\u06cc", "\u0622\u0642\u0627\u06cc \u062d\u0627\u062c\u06cc\u200c\u062d\u0633\u06cc\u0646\u06cc"):
            if not c.execute("SELECT id FROM ops_wf_staff WHERE name=?", (nm,)).fetchone():
                max_ord += 1
                c.execute("INSERT OR IGNORE INTO ops_wf_staff(name, department, sort_order, created_at) VALUES(?,?,?,?)", (nm, "", max_ord, now))
        for r in c.execute("SELECT id, owner_person FROM ops_wf_tasks").fetchall():
            own = str(r["owner_person"] or "")
            if any(bad in own for bad in REMOVED_LEGACY_NAMES):
                new_own = "\u0628\u0627\u0641\u0631\u0627\u0646\u06cc" if "\u0628\u0627\u0641\u0631\u0627\u0646\u06cc" in own else "\u062a\u0639\u06cc\u06cc\u0646\u200c\u0646\u0634\u062f\u0647"
                c.execute("UPDATE ops_wf_tasks SET owner_person=?, updated_at=? WHERE id=?", (new_own, now, r["id"]))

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

    def list_staff(self) -> list[dict[str, Any]]:
        with self._conn() as c:
            return [dict(r) for r in c.execute("SELECT id, name, department, linked_username, sort_order FROM ops_wf_staff ORDER BY sort_order ASC, id ASC")]

    def add_staff(self, name: str, department: str = "", linked_username: str = "") -> dict[str, Any]:
        nm = _norm_fa(name)[:100]
        if not nm:
            raise ValueError("\u0646\u0627\u0645 \u0647\u0645\u06a9\u0627\u0631 \u0646\u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u062f \u062e\u0627\u0644\u06cc \u0628\u0627\u0634\u062f.")
        dept, now = _norm_fa(department)[:100], time.time()
        with self._conn() as c:
            if c.execute("SELECT id FROM ops_wf_staff WHERE name=?", (nm,)).fetchone():
                raise ValueError("\u0627\u06cc\u0646 \u0647\u0645\u06a9\u0627\u0631 \u0642\u0628\u0644\u0627\u064b \u062f\u0631 \u0644\u06cc\u0633\u062a \u062b\u0628\u062a \u0634\u062f\u0647 \u0627\u0633\u062a.")
            mx = c.execute("SELECT COALESCE(MAX(sort_order), 0) FROM ops_wf_staff").fetchone()[0]
            cur = c.execute("INSERT INTO ops_wf_staff(name, department, linked_username, sort_order, created_at) VALUES(?,?,?,?,?)", (nm, dept, str(linked_username or "").strip()[:80], int(mx) + 1, now))
            sid = int(cur.lastrowid)
        return {"id": sid, "name": nm, "department": dept, "staff": self.list_staff()}

    def update_staff(self, staff_id: int, *, name: str | None = None, department: str | None = None, linked_username: str | None = None) -> dict[str, Any]:
        with self._conn() as c:
            row = c.execute("SELECT * FROM ops_wf_staff WHERE id=?", (int(staff_id),)).fetchone()
            if not row:
                raise ValueError("\u0647\u0645\u06a9\u0627\u0631 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.")
            old_nm = str(row["name"])
            new_nm = _norm_fa(name)[:100] if name is not None and _norm_fa(name) else old_nm
            new_dept = _norm_fa(department)[:100] if department is not None else str(row["department"] or "")
            new_lu = str(linked_username).strip()[:80] if linked_username is not None else str(row["linked_username"] or "")
            c.execute("UPDATE ops_wf_staff SET name=?, department=?, linked_username=? WHERE id=?", (new_nm, new_dept, new_lu, int(staff_id)))
            if new_nm != old_nm:
                c.execute("UPDATE ops_wf_tasks SET owner_person=? WHERE owner_person=?", (new_nm, old_nm))
        return {"ok": True, "staff": self.list_staff()}


    def get_linked_staff_names(self, username: str) -> list[str]:
        u = str(username or '').strip().lower()
        if not u:
            return []
        with self._conn() as c:
            return [str(r['name']) for r in c.execute('SELECT name FROM ops_wf_staff WHERE LOWER(TRIM(linked_username))=?', (u,))]

    def can_user_toggle_task(self, task_id: int, *, is_manager: bool = False, username: str = '', display_name: str = '') -> tuple[bool, str]:
        with self._conn() as c:
            row = c.execute('SELECT owner_person FROM ops_wf_tasks WHERE id=?', (int(task_id),)).fetchone()
            if not row:
                raise ValueError('\u0627\u0642\u062f\u0627\u0645 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.')
            own = str(row['owner_person'] or '')
        if is_manager:
            return True, own
        return can_user_toggle_owner(own, is_manager=False, username=username, display_name=display_name, linked_staff_names=self.get_linked_staff_names(username)), own

    def delete_staff(self, staff_id: int) -> dict[str, Any]:
        with self._conn() as c:
            if not c.execute("SELECT id FROM ops_wf_staff WHERE id=?", (int(staff_id),)).fetchone():
                raise ValueError("\u0647\u0645\u06a9\u0627\u0631 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.")
            c.execute("DELETE FROM ops_wf_staff WHERE id=?", (int(staff_id),))
        return {"ok": True, "staff": self.list_staff()}

    def get_template(self) -> dict[str, Any]:
        try:
            raw = json.loads(self.template_path.read_text(encoding="utf-8"))
            secs = _clean_sections(raw.get("sections"))
            if secs:
                return {"version": int(raw.get("version") or 4), "sections": secs}
        except Exception:
            pass
        return {"version": 4, "sections": DEFAULT_COURSE_SECTIONS}

    def save_template(self, sections: list[dict[str, Any]], *, sync_courses: bool = False) -> dict[str, Any]:
        clean = _clean_sections(sections)
        if not clean:
            raise ValueError("\u0642\u0627\u0644\u0628 \u0646\u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u062f \u062e\u0627\u0644\u06cc \u0628\u0627\u0634\u062f.")
        tpl = {"version": 4, "sections": clean}
        self.template_path.write_text(json.dumps(tpl, ensure_ascii=False, indent=2), encoding="utf-8")
        added_total = 0
        if sync_courses:
            with self._conn() as c:
                if c.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='ops_courses'").fetchone():
                    for r in c.execute("SELECT id FROM ops_courses WHERE status IN ('planned', 'ready', 'active')").fetchall():
                        added_total += self._seed_conn(c, int(r["id"]), clean)
        return {**tpl, "synced_tasks_added": added_total}

    def _seed_conn(self, c: sqlite3.Connection, course_id: int, sections: list[dict[str, Any]]) -> int:
        existing = {(_norm_fa(r["section_title"]), _norm_fa(r["title"])) for r in c.execute("SELECT section_title, title FROM ops_wf_tasks WHERE course_id=?", (int(course_id),))}
        now, added = time.time(), 0
        for s_idx, sec in enumerate(sections):
            for i_idx, it in enumerate(sec.get("items") or []):
                k = (_norm_fa(sec["title"]), _norm_fa(it["title"]))
                if k in existing:
                    continue
                c.execute("INSERT INTO ops_wf_tasks(course_id,section_key,section_title,department,section_order,item_order,title,owner_person,per_session,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)", (int(course_id), sec["key"], sec["title"], sec.get("department") or "", s_idx, i_idx, it["title"], it.get("owner_person") or "", 1 if it.get("per_session") else 0, now, now))
                existing.add(k)
                added += 1
        return added

    def _hydrate_task(self, row: sqlite3.Row | dict[str, Any], today_j: str) -> dict[str, Any]:
        t = dict(row)
        t["is_done"] = bool(t.get("is_done"))
        t["per_session"] = bool(t.get("per_session"))
        try:
            t["sessions_done"] = json.loads(t.pop("sessions_done_json", "[]") or "[]")
        except Exception:
            t["sessions_done"] = []
        due_cmp = _norm_cmp_date(t.get("due_date") or "")
        is_ov = bool((not t["is_done"]) and due_cmp and due_cmp < today_j)
        t["is_overdue"] = is_ov
        t["bucket"] = "done" if t["is_done"] else ("overdue" if is_ov else "pending")
        return t

    def _build_tree(self, tasks: list[dict[str, Any]]) -> dict[str, Any]:
        secs_map, dept_map, person_map = {}, {}, {}
        total, done, overdue = len(tasks), sum(1 for t in tasks if t["is_done"]), sum(1 for t in tasks if t["is_overdue"])
        for t in tasks:
            sk = f"{int(t['section_order']):03d}|{t['section_title']}"
            if sk not in secs_map:
                secs_map[sk] = {"key": t["section_key"], "title": t["section_title"], "department": t["department"], "order": int(t["section_order"]), "total": 0, "done": 0, "overdue": 0, "items": []}
            secs_map[sk]["total"] += 1
            if t["is_done"]: secs_map[sk]["done"] += 1
            if t["is_overdue"]: secs_map[sk]["overdue"] += 1
            secs_map[sk]["items"].append(t)
            d_nm = t["department"] or "\u0639\u0645\u0648\u0645\u06cc"
            dept_map.setdefault(d_nm, {"total": 0, "done": 0, "overdue": 0})
            dept_map[d_nm]["total"] += 1
            if t["is_done"]: dept_map[d_nm]["done"] += 1
            if t["is_overdue"]: dept_map[d_nm]["overdue"] += 1
            p_nm = t["owner_person"] or "\u062a\u0639\u06cc\u06cc\u0646\u200c\u0646\u0634\u062f\u0647"
            person_map.setdefault(p_nm, {"total": 0, "done": 0, "overdue": 0})
            person_map[p_nm]["total"] += 1
            if t["is_done"]: person_map[p_nm]["done"] += 1
            if t["is_overdue"]: person_map[p_nm]["overdue"] += 1
        sections = sorted(secs_map.values(), key=lambda x: x["order"])
        for s in sections:
            s["pct"] = round((s["done"] / s["total"]) * 100) if s["total"] else 0
        by_dept = [{"name": k, **v, "pct": round((v["done"] / v["total"]) * 100) if v["total"] else 0} for k, v in dept_map.items()]
        by_person = sorted([{"name": k, **v, "pct": round((v["done"] / v["total"]) * 100) if v["total"] else 0} for k, v in person_map.items()], key=lambda x: (-x["total"], x["name"]))
        return {"total": total, "done": done, "pending": total - done, "overdue": overdue, "pct": round((done / total) * 100) if total else 0, "sections": sections, "by_department": by_dept, "by_person": by_person}

    def get_course_tree(self, course_id: int, *, is_manager: bool = True, username: str = "", display_name: str = "") -> dict[str, Any]:
        today_j = _today_jalali_str()
        with self._conn() as c:
            rows = [self._hydrate_task(r, today_j) for r in c.execute("SELECT * FROM ops_wf_tasks WHERE course_id=? ORDER BY section_order ASC, item_order ASC, id ASC", (int(course_id),))]
            if not rows and int(course_id) > 0:
                self._seed_conn(c, int(course_id), self.get_template()["sections"])
                rows = [self._hydrate_task(r, today_j) for r in c.execute("SELECT * FROM ops_wf_tasks WHERE course_id=? ORDER BY section_order ASC, item_order ASC, id ASC", (int(course_id),))]
        linked = [] if is_manager else self.get_linked_staff_names(username)
        for t in rows:
            t["can_toggle"] = can_user_toggle_owner(t.get("owner_person", ""), is_manager=is_manager, username=username, display_name=display_name, linked_staff_names=linked)
        return self._build_tree(rows)

    def seed_course(self, course_id: int, reset: bool = False) -> dict[str, Any]:
        secs = DEFAULT_STANDING_SECTIONS if int(course_id) == 0 else self.get_template()["sections"]
        with self._conn() as c:
            if reset:
                c.execute("DELETE FROM ops_wf_tasks WHERE course_id=?", (int(course_id),))
            added = self._seed_conn(c, int(course_id), secs)
        return {"added": added, "tree": self.get_course_tree(int(course_id))}

    def add_tasks_batch(self, course_id: int, data: dict[str, Any]) -> dict[str, Any]:
        raw_titles = data.get("titles")
        if isinstance(raw_titles, str):
            titles = [_norm_fa(x)[:240] for x in raw_titles.splitlines() if _norm_fa(x)]
        elif isinstance(raw_titles, list):
            titles = [_norm_fa(x)[:240] for x in raw_titles if _norm_fa(x)]
        else:
            t1 = _norm_fa(data.get("title"))[:240]
            titles = [t1] if t1 else []
        if not titles:
            raise ValueError("\u0639\u0646\u0648\u0627\u0646 \u0627\u0642\u062f\u0627\u0645 \u0646\u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u062f \u062e\u0627\u0644\u06cc \u0628\u0627\u0634\u062f.")
        sec_title = _norm_fa(data.get("section_title"))[:180] or "\u0686\u06a9\u200c\u0644\u06cc\u0633\u062a \u0627\u062e\u062a\u0635\u0627\u0635\u06cc"
        dept = _norm_fa(data.get("department"))[:100] or "\u0627\u0645\u0648\u0631 \u0627\u062c\u0631\u0627\u06cc\u06cc"
        owner, due, per_s, now, ids = _norm_fa(data.get("owner_person"))[:100], str(data.get("due_date") or "").strip()[:40], (1 if data.get("per_session") else 0), time.time(), []
        with self._conn() as c:
            r_sec = c.execute("SELECT section_key, section_order, MAX(item_order) AS mx FROM ops_wf_tasks WHERE course_id=? AND section_title=?", (int(course_id), sec_title)).fetchone()
            if r_sec and r_sec["section_key"] is not None:
                skey, sord, iord = r_sec["section_key"], int(r_sec["section_order"]), int(r_sec["mx"] or 0) + 1
            else:
                mx_s = c.execute("SELECT COALESCE(MAX(section_order), -1) FROM ops_wf_tasks WHERE course_id=?", (int(course_id),)).fetchone()[0]
                sord, iord = int(mx_s) + 1, 0
                skey = f"s_{sord + 1:02d}"
            for tit in titles[:60]:
                cur = c.execute("INSERT INTO ops_wf_tasks(course_id,section_key,section_title,department,section_order,item_order,title,owner_person,per_session,due_date,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)", (int(course_id), skey, sec_title, dept, sord, iord, tit, owner, per_s, due, now, now))
                ids.append(int(cur.lastrowid))
                iord += 1
        return {"added": len(ids), "ids": ids, "id": ids[0], "tree": self.get_course_tree(int(course_id))}

    def add_task(self, course_id: int, data: dict[str, Any]) -> dict[str, Any]:
        return self.add_tasks_batch(course_id, data)

    def toggle_task(self, task_id: int, *, is_done: bool | None = None, session_no: int | None = None, due_date: str | None = None, note: str | None = None, owner_person: str | None = None, title: str | None = None, actor_name: str = "", actor_role: str = "") -> dict[str, Any]:
        now, now_j = time.time(), _now_jalali_dt()
        with self._conn() as c:
            row = c.execute("SELECT * FROM ops_wf_tasks WHERE id=?", (int(task_id),)).fetchone()
            if not row:
                raise ValueError("\u0627\u0642\u062f\u0627\u0645 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.")
            try:
                s_done = list(json.loads(row["sessions_done_json"] or "[]"))
            except Exception:
                s_done = []
            action_lbl, cur_done = "update", bool(row["is_done"])
            if session_no is not None:
                sn = int(session_no)
                if sn in s_done:
                    s_done = [x for x in s_done if x != sn]; action_lbl = f"session_{sn}_undone"
                else:
                    s_done = sorted(set(s_done + [sn])); action_lbl = f"session_{sn}_done"
                if is_done is None:
                    cur_done = len(s_done) >= 2
            if is_done is not None:
                cur_done = bool(is_done)
                action_lbl = "done" if cur_done else "undone"
            new_title = _norm_fa(title)[:240] if (title is not None and _norm_fa(title)) else str(row["title"])
            new_due = str(due_date).strip()[:40] if due_date is not None else str(row["due_date"] or "")
            new_note = _norm_fa(note)[:500] if note is not None else str(row["note"] or "")
            new_owner = _norm_fa(owner_person)[:100] if owner_person is not None else str(row["owner_person"] or "")
            if cur_done:
                done_by, done_role, done_at, done_at_str = _norm_fa(actor_name)[:100] or str(row["done_by"] or ""), str(actor_role or "")[:60] or str(row["done_by_role"] or ""), row["done_at"] or now, row["done_at_str"] or now_j
                if is_done is True or session_no is not None:
                    done_by, done_role, done_at, done_at_str = _norm_fa(actor_name)[:100], str(actor_role or "")[:60], now, now_j
            else:
                done_by, done_role, done_at, done_at_str = "", "", None, ""
            c.execute("UPDATE ops_wf_tasks SET title=?, is_done=?, sessions_done_json=?, due_date=?, note=?, owner_person=?, done_by=?, done_by_role=?, done_at=?, done_at_str=?, updated_at=? WHERE id=?", (new_title, 1 if cur_done else 0, json.dumps(s_done), new_due, new_note, new_owner, done_by, done_role, done_at, done_at_str, now, int(task_id)))
            cid = int(row["course_id"])
            ctitle = "\u0627\u0645\u0648\u0631 \u062c\u0627\u0631\u06cc \u0645\u0624\u0633\u0633\u0647"
            if cid > 0 and c.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='ops_courses'").fetchone():
                cr = c.execute("SELECT title FROM ops_courses WHERE id=?", (cid,)).fetchone()
                if cr:
                    ctitle = str(cr["title"] or "")
            if action_lbl != "update" or (note is not None and new_note != str(row["note"] or "")):
                c.execute("INSERT INTO ops_wf_activity(course_id,course_title,task_id,task_title,section_title,action,actor_name,actor_role,note,created_at,created_at_str) VALUES(?,?,?,?,?,?,?,?,?,?,?)", (cid, ctitle, int(task_id), new_title, row["section_title"], action_lbl, _norm_fa(actor_name)[:100], str(actor_role or "")[:60], new_note, now, now_j))
        return {"ok": True, "course_id": cid, "tree": self.get_course_tree(cid)}

    def delete_task(self, task_id: int) -> dict[str, Any]:
        with self._conn() as c:
            row = c.execute("SELECT course_id FROM ops_wf_tasks WHERE id=?", (int(task_id),)).fetchone()
            if not row:
                raise ValueError("\u0627\u0642\u062f\u0627\u0645 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f.")
            cid = int(row["course_id"])
            c.execute("DELETE FROM ops_wf_tasks WHERE id=?", (int(task_id),))
        return {"ok": True, "course_id": cid, "tree": self.get_course_tree(cid)}

    def get_overview(self, *, person: str = "", department: str = "", course_id: int | None = None, q: str = "", scoped_speech_fn: Any = None, is_manager: bool = True, username: str = "", display_name: str = "") -> dict[str, Any]:
        today_j, tpl_secs, q_norm = _today_jalali_str(), self.get_template()["sections"], _norm_fa(q).lower()
        staff_rows = self.list_staff()
        _u_low = str(username or "").strip().lower()
        _linked_names = [s["name"] for s in staff_rows if _u_low and str(s.get("linked_username") or "").strip().lower() == _u_low]
        staff_counts = {s["name"]: {"id": s["id"], "name": s["name"], "department": s["department"], "total": 0, "done": 0, "pending": 0, "overdue": 0} for s in staff_rows}
        dept_counts: dict[str, dict[str, int]] = {}
        courses_out, desk_tasks = [], []
        with self._conn() as c:
            co_rows = [dict(r) for r in c.execute("SELECT id, title, workgroup, teacher, status, start_date FROM ops_courses ORDER BY CASE status WHEN 'active' THEN 0 WHEN 'ready' THEN 1 WHEN 'planned' THEN 2 ELSE 3 END, id DESC")] if c.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='ops_courses'").fetchone() else []
            for co in co_rows:
                if scoped_speech_fn and not scoped_speech_fn(co.get("workgroup"), co.get("title")):
                    continue
                cid = int(co["id"])
                raw_t = [dict(r) for r in c.execute("SELECT * FROM ops_wf_tasks WHERE course_id=? ORDER BY section_order ASC, item_order ASC, id ASC", (cid,))]
                if not raw_t:
                    self._seed_conn(c, cid, tpl_secs)
                    raw_t = [dict(r) for r in c.execute("SELECT * FROM ops_wf_tasks WHERE course_id=? ORDER BY section_order ASC, item_order ASC, id ASC", (cid,))]
                hyd = [self._hydrate_task(r, today_j) for r in raw_t]
                for t in hyd:
                    t["course_title"], t["course_status"], t["workgroup"] = co["title"], co["status"], co.get("workgroup") or ""
                    t["can_toggle"] = can_user_toggle_owner(t.get("owner_person", ""), is_manager=is_manager, username=username, display_name=display_name, linked_staff_names=_linked_names)
                    if co.get("status") != "held":
                        d_nm = t["department"] or "\u0639\u0645\u0648\u0645\u06cc"
                        dept_counts.setdefault(d_nm, {"total": 0, "done": 0, "pending": 0, "overdue": 0})
                        dept_counts[d_nm]["total"] += 1; dept_counts[d_nm][t["bucket"]] += 1
                        for st_nm, st_obj in staff_counts.items():
                            if _owner_matches(t["owner_person"], st_nm):
                                st_obj["total"] += 1; st_obj[t["bucket"]] += 1
                    if course_id is not None and cid != int(course_id): continue
                    if person and not _owner_matches(t["owner_person"], person): continue
                    if department and _norm_fa(t["department"]) != _norm_fa(department): continue
                    if q_norm and q_norm not in _norm_fa(f"{t['title']} {t['section_title']} {t['owner_person']} {t['note']} {co['title']}").lower(): continue
                    desk_tasks.append(t)
                courses_out.append({**co, "workflow": self._build_tree(hyd)})

            st_raw = [self._hydrate_task(r, today_j) for r in c.execute("SELECT * FROM ops_wf_tasks WHERE course_id=0 ORDER BY section_order ASC, item_order ASC, id ASC")]
            for t in st_raw:
                t["course_title"], t["course_status"], t["workgroup"] = "\u0627\u0645\u0648\u0631 \u062c\u0627\u0631\u06cc \u0645\u0624\u0633\u0633\u0647", "standing", ""
                t["can_toggle"] = can_user_toggle_owner(t.get("owner_person", ""), is_manager=is_manager, username=username, display_name=display_name, linked_staff_names=_linked_names)
                for st_nm, st_obj in staff_counts.items():
                    if _owner_matches(t["owner_person"], st_nm):
                        st_obj["total"] += 1; st_obj[t["bucket"]] += 1
                d_nm = t["department"] or "\u062f\u0628\u06cc\u0631\u062e\u0627\u0646\u0647"
                dept_counts.setdefault(d_nm, {"total": 0, "done": 0, "pending": 0, "overdue": 0})
                dept_counts[d_nm]["total"] += 1; dept_counts[d_nm][t["bucket"]] += 1
                if (course_id is None or int(course_id) == 0) and (not person or _owner_matches(t["owner_person"], person)) and (not department or _norm_fa(t["department"]) == _norm_fa(department)):
                    if not q_norm or q_norm in _norm_fa(f"{t['title']} {t['section_title']} {t['owner_person']} {t['note']}").lower():
                        desk_tasks.append(t)
            act_rows = [dict(r) for r in c.execute("SELECT * FROM ops_wf_activity ORDER BY created_at DESC, id DESC LIMIT 35")]

        buckets = {"overdue": [], "pending": [], "done": []}
        for t in desk_tasks:
            buckets[t["bucket"]].append(t)
        tot_all, done_all = len(desk_tasks), len(buckets["done"])
        staff_summary = []
        for s in staff_counts.values():
            s["pct"] = round((s["done"] / s["total"]) * 100) if s["total"] else 0
            staff_summary.append(s)
        return {
            "today_jalali": today_j,
            "kpis": {"courses_count": len(courses_out), "total": tot_all, "done": done_all, "pending": len(buckets["pending"]), "overdue": len(buckets["overdue"]), "pct": round((done_all / tot_all) * 100) if tot_all else 0},
            "courses": courses_out, "standing": self._build_tree(st_raw), "desk": buckets,
            "staff_summary": staff_summary,
            "dept_summary": [{"name": k, **v, "pct": round((v["done"] / v["total"]) * 100) if v["total"] else 0} for k, v in dept_counts.items()],
            "staff": staff_rows, "activity": act_rows, "template": self.get_template(),
        }
