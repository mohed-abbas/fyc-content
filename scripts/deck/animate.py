"""Add click animations to the deck written by build-deck.js.

Shapes named k<click>s<step>_<n> appear (fade) on click <click>; step 1 starts on the click,
each later step starts STEP_MS after the previous one ("after previous"), so a group can
appear one element at a time. Usage: python3 animate.py deck.pptx
"""
import re, sys, zipfile, shutil, os, tempfile
from collections import defaultdict

STEP_MS = 1100
FADE_MS = 350
path = sys.argv[1]

def effect(ids, spid, node):
    a, b, c = next(ids), next(ids), next(ids)
    return (f'<p:par><p:cTn id="{a}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="{node}">'
            f'<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
            f'<p:set><p:cBhvr><p:cTn id="{b}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
            f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:to><p:strVal val="visible"/></p:to></p:set>'
            f'<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{c}" dur="{FADE_MS}"/>'
            f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:animEffect>'
            f'</p:childTnLst></p:cTn></p:par>')

def timing(clicks, text_ids):
    counter = iter(range(3, 100000))
    out = []
    for k in sorted(clicks):
        steps = clicks[k]
        inner = []
        for si, s in enumerate(sorted(steps)):
            node = "clickEffect" if si == 0 else "afterEffect"
            effs = "".join(effect(counter, spid, node if j == 0 else "withEffect") for j, spid in enumerate(steps[s]))
            inner.append(f'<p:par><p:cTn id="{next(counter)}" fill="hold"><p:stCondLst><p:cond delay="{si * STEP_MS}"/></p:stCondLst>'
                         f'<p:childTnLst>{effs}</p:childTnLst></p:cTn></p:par>')
        # "after previous" steps are chained: each later step lives in its own par that starts when the previous ends
        out.append(f'<p:par><p:cTn id="{next(counter)}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst>'
                   f'<p:childTnLst>{"".join(inner)}</p:childTnLst></p:cTn></p:par>')
    bld = "".join(f'<p:bldP spid="{i}" grpId="0" animBg="1"/>' for k in clicks for s in clicks[k] for i in clicks[k][s] if i in text_ids)
    return ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
            '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
            + "".join(out) +
            '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
            '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
            '</p:childTnLst></p:cTn></p:par></p:tnLst>'
            + (f'<p:bldLst>{bld}</p:bldLst>' if bld else '') + '</p:timing>')

tmp = tempfile.mkdtemp()
with zipfile.ZipFile(path) as z:
    z.extractall(tmp)
    names = z.namelist()
report = {}
for nm in names:
    m = re.fullmatch(r'ppt/slides/slide(\d+)\.xml', nm)
    if not m:
        continue
    p = os.path.join(tmp, nm)
    xml = open(p, encoding="utf-8").read()
    clicks = defaultdict(lambda: defaultdict(list))
    text_ids = set()
    # each shape: <p:sp> or <p:pic>; find cNvPr id + name and whether it is a p:sp
    for sm in re.finditer(r'<p:(sp|pic)>.*?</p:\1>', xml, flags=re.S):
        c = re.search(r'<p:cNvPr id="(\d+)" name="(k(\d+)s(\d+)_\d+)"', sm.group(0))
        if not c:
            continue
        spid, k, s = c.group(1), int(c.group(3)), int(c.group(4))
        clicks[k][s].append(spid)
        if sm.group(1) == "sp":
            text_ids.add(spid)
    if not clicks:
        continue
    # PowerPoint (2010+) wants the timing right after clrMapOvr / transition
    assert "<p:timing>" not in xml
    xml = xml.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + timing(clicks, text_ids), 1)
    open(p, "w", encoding="utf-8").write(xml)
    report[int(m.group(1))] = {k: sum(len(v) for v in clicks[k].values()) for k in sorted(clicks)}

out = path + ".tmp"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for nm in names:  # keep original order ([Content_Types].xml first); drop folder entries
        if nm.endswith("/"):
            continue
        z.write(os.path.join(tmp, nm), nm)
shutil.move(out, path)
shutil.rmtree(tmp)
for k in sorted(report):
    print(f"slide {k}: " + ", ".join(f"clic {c} → {n} formes" for c, n in report[k].items()))
