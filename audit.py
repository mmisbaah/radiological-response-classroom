import json
from pathlib import Path
r=json.loads((Path(__file__).parent/"source-coverage-register.json").read_text(encoding="utf8"))
seen=set()
verified=pending=0
for d in r["decks"]:
 for page,p in enumerate(d["slides"],1):
  key=f"{d['id']}-p{page}"
  assert p["page"]==page and p["anchor"]==key and key not in seen
  assert p["route"]==f"#academy/{d['module']}/1/{key}"
  seen.add(key)
  flags=[p[x] for x in ["explanationVerified","visualOrWorkedExampleVerified","practiceTaskVerified","visualOnlyPendingReview"]]
  assert all(type(flag) is bool for flag in flags)
  verified+=all(flags[:3]) and not flags[3]
  pending+=flags[3]
print(f"{len(seen)} page anchors; {verified} verified; {pending} visual-review candidates.")
