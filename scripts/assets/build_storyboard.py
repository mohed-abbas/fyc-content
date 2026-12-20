import re, json, html, sys
md, tpl, out = sys.argv[1:4]
s = open(md).read()
parts = re.split(r'\n## (\d) · [^\n]+\n', s)
# sequence -> first slide id; markers switch the target row:
#   [diapositive N] -> "N", [écran X] -> "X" (live insert), [retour diapositive N] -> "Nb"
first = {1:1,2:2,3:4,4:6,5:8,6:9,7:10,8:11}
voice, words = {}, {}
for i in range(1, len(parts), 2):
    seq = int(parts[i]); body = parts[i+1]
    if seq == 0: continue
    paras = [p.strip() for p in re.split(r'\n>\s*\n', '\n'.join(l for l in body.split('\n') if l.startswith('>')))]
    paras = [re.sub(r'^>\s?', '', p, flags=re.M).replace('\n', ' ').strip() for p in paras if p.strip('> \n')]
    cur = str(first[seq])
    for p in paras:
        m = re.search(r'`\[(retour diapositive|diapositive|écran) (\w+)\]`', p)
        if m: cur = m.group(2) + ('b' if m.group(1) == 'retour diapositive' else '')
        voice.setdefault(cur, []).append(html.escape(p.replace('`', ''), quote=False))
        words[cur] = words.get(cur, 0) + len(re.sub(r'`\[[^\]]*\]`', '', p).split())
t = open(tpl).read()
assert t.count('/*VOICE*/{}') == 1
open(out, 'w').write(t.replace('/*VOICE*/{}', json.dumps(voice, ensure_ascii=False)))
print(words, sum(words.values()))
