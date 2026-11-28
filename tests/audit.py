"""Audit the master source coverage register.

Checks every page record's anchor, route and verification flags, and reports
how many pages are fully verified. Runs independently of the JavaScript build
so a second toolchain confirms the register's structure.
"""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
register = json.loads((root / "data" / "source-coverage-register.json").read_text(encoding="utf8"))
flags_all = ["explanationVerified", "visualOrWorkedExampleVerified", "practiceTaskVerified", "visualOnlyPendingReview"]

problems = []
seen = set()
verified = pending = 0
for deck in register["decks"]:
    for page, slide in enumerate(deck["slides"], 1):
        key = f"{deck['id']}-p{page}"
        if slide["page"] != page or slide["anchor"] != key or key in seen:
            problems.append(f"{key}: page, anchor or uniqueness")
        if slide["route"] != f"#academy/{deck['module']}/1/{key}":
            problems.append(f"{key}: route")
        teaching = slide.get("teachingRoute")
        if teaching is not None and not re.fullmatch(r"#academy/[a-z-]+/1/[a-z0-9-]+", teaching):
            problems.append(f"{key}: teachingRoute")
        location = slide.get("currentAppLocation")
        if location is not None and not location.startswith("#academy/"):
            problems.append(f"{key}: currentAppLocation still uses a retired route")
        seen.add(key)
        flags = [slide[name] for name in flags_all]
        if not all(type(flag) is bool for flag in flags):
            problems.append(f"{key}: flags must be booleans")
        verified += all(flags[:3]) and not flags[3]
        pending += flags[3]

for pair in register.get("monitoringExactTextMatches", []):
    if type(pair.get("day2")) is not int or type(pair.get("day3")) is not int:
        problems.append("monitoringExactTextMatches: day2/day3 must be integers")

if problems:
    print(f"{len(problems)} register problem(s):")
    for problem in problems[:25]:
        print("  " + problem)
    sys.exit(1)

print(f"{len(seen)} page anchors; {verified} verified; {pending} visual-review candidates.")
