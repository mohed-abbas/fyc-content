"""Gather the files a live-coding video shows into one JSON for Remotion (src/data/<video>-fichiers.json).

For each step of the project (etapes/0 … etapes/N) the source files, plus rescript.json, and the JavaScript
the compiler produces at the last step (shown on screen as it really is). The screens are then animated
from one step to the next by src/ecrans/<video>.mjs, and check-ecrans.mjs verifies that every screen ends
exactly on the next step's files.

Usage: python3 ecrans.py 3.2 ../../membres/C-mohed/code/3.2-todo-rescript
"""
import json, os, shutil, subprocess, sys, tempfile

video, project = sys.argv[1], os.path.abspath(sys.argv[2])
etapes = os.path.join(project, "etapes")
steps = sorted(int(d) for d in os.listdir(etapes) if d.isdigit())
out = {"steps": {}, "rescriptJson": open(os.path.join(project, "rescript.json"), encoding="utf-8").read()}
for n in steps:
    d = os.path.join(etapes, str(n))
    out["steps"][n] = {f: open(os.path.join(d, f), encoding="utf-8").read() for f in sorted(os.listdir(d))}

# the JavaScript of the last step, compiled for real in a copy of the project
with tempfile.TemporaryDirectory() as tmp:
    for f in ("package.json", "rescript.json"):
        shutil.copy(os.path.join(project, f), tmp)
    os.symlink(os.path.join(project, "node_modules"), os.path.join(tmp, "node_modules"))
    shutil.copytree(os.path.join(project, "src"), os.path.join(tmp, "src"),
                    ignore=shutil.ignore_patterns("*.mjs"))
    last = os.path.join(etapes, str(steps[-1]))
    for f in os.listdir(last):
        shutil.copy(os.path.join(last, f), os.path.join(tmp, "src"))
    subprocess.run(["npx", "rescript"], cwd=tmp, check=True, capture_output=True)
    out["generated"] = {"App.res.mjs": open(os.path.join(tmp, "src", "App.res.mjs"), encoding="utf-8").read()}

dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), "src", "data", f"{video}-fichiers.json")
json.dump(out, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(dst, "·", len(steps), "étapes")
