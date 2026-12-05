#!/usr/bin/env python3
"""«Kompyuter grafikasi» uslubiy körsatmasi (UZ) va «OpenGL» laboratoriya işlari (RU) ni platforma uçun mavzularga ajratadi."""
import json, re, shutil, subprocess
from pathlib import Path
from PIL import Image
import build_content as bc

def table_text(lines):
    return [l.split('|')[1].strip() for l in lines if l.startswith('|') and l.count('|') >= 2]

def split_units(md, rules):
    """rules: [(regex, n_func)] — mos kelgan '# ' sarlavha yangi mavzuni boşlaydi. Boşqa '# ' sarlavhalar intro yoki oxirgi qismga tegişli."""
    lines = md.split('\n'); heads = []
    for i, l in enumerate(lines):
        if not l.startswith('# '): continue
        for rx, nf, tf in rules:
            m = re.match(rx, l)
            if m: heads.append((i, nf(m), tf(m))); break
        else:
            heads.append((i, None, l[2:].strip()))
    return lines, heads

def unit_meta_kg(body):
    lines = body.split('\n'); out = []; idea = ''; outc = []; i = 0
    while i < len(lines):
        l = lines[i]
        if l.startswith('+--') and any('QR' in x for x in lines[i:i + 4]):
            i += 1
            while i < len(lines) and (lines[i].startswith('|') or lines[i].startswith('+')): i += 1
            continue
        m = re.match(r'^\*\*Maqsad:\*\*\s*(.+)$', l.strip())
        if m and not idea: idea = m.group(1); i += 1; continue
        m = re.match(r'^\*\*Könikmalar:\*\*\s*(.+)$', l.strip())
        if m and not outc: outc = [m.group(1)]; i += 1; continue
        out.append(l); i += 1
    return idea, outc, '\n'.join(out)

def unit_meta_ogl(body):
    lines = body.split('\n'); out = []; idea = ''; outc = []; i = 0; done = False
    while i < len(lines):
        l = lines[i]
        if not done and l.startswith('+--'):
            j = i + 1
            while j < len(lines) and (lines[j].startswith('|') or lines[j].startswith('+')): j += 1
            tx = [x for x in table_text(lines[i:j]) if x]
            joined = ' '.join(tx)
            if 'Цель работы' in joined or 'QR' in joined:
                cur = None; buf = {}
                for x in tx:
                    if x in ('Цель работы', 'Программное обеспечение', 'Цель'): cur = x; buf[cur] = []; continue
                    if x.startswith('Первый QR') or x.startswith('![]'): cur = None; continue
                    if cur: buf[cur].append(x)
                idea = ' '.join(buf.get('Цель работы', buf.get('Цель', [])))
                if buf.get('Программное обеспечение'): outc = ['ПО: ' + ' '.join(buf['Программное обеспечение'])]
                done = True; i = j; continue
        out.append(l); i += 1
    return idea, outc, '\n'.join(out)

def demote(md):
    return re.sub(r'^(#{1,5}) ', lambda m: '#' + m.group(1) + ' ', md, flags=re.M)

def clean(t):
    t = t.replace('---', '—').replace('--', '–').replace('\\', '')
    t = re.sub(r'\*\*(.+?)\*\*', r'\1', t); t = re.sub(r'(?<![\w*])\*(.+?)\*(?!\w)', r'\1', t)
    return t.strip()

def build(docx, bid, rules, intro_titles, tail_titles, free, lang, meta_fn, workdir, do_demote=True, pre=None):
    bc.LANG[0] = lang
    w = Path(workdir); w.mkdir(exist_ok=True); md_path = w / 'g.pd.md'
    if not md_path.exists(): bc.pandoc_md(docx, md_path, w / 'media')
    md = md_path.read_text().replace('@@QR:site@@', '')
    if pre: md = pre(md)
    media_root = w / 'media' / 'media'
    lines, heads = split_units(md, rules)
    pub = bc.PUB / 'content' / bid; priv = bc.PRIV / bid
    shutil.rmtree(pub, ignore_errors=True); shutil.rmtree(priv, ignore_errors=True); pub.mkdir(parents=True); priv.mkdir(parents=True)
    chunks = []  # (n, title, md)
    intro = []
    for k, (i, n, title) in enumerate(heads):
        end = heads[k + 1][0] if k + 1 < len(heads) else len(lines)
        body = '\n'.join(lines[i + 1:end])
        if n is None:
            if any(title.startswith(x) for x in intro_titles): intro.append(f'# {title}\n{body}')
            continue
        chunks.append((n, title, body))
    chunks.insert(0, (0, None, '\n'.join(intro)))
    out = []
    for n, title, body in chunks:
        if n == 0: idea, outc, rest = '', [], body
        else: idea, outc, rest = meta_fn(body)
        rest = demote(rest) if (n and do_demote) else rest
        rest = rest.replace('](media/media/', '](' + str(media_root) + '/')
        is_free = n in free
        html, secs = bc.enrich(bc.md_to_html(rest), media_root, [priv / 'img'] + ([pub / 'img'] if is_free else []), 'img/')
        words = bc.plain_words(html)
        (priv / f'{n:02d}.html').write_text(html)
        if is_free: (pub / f'{n:02d}.html').write_text(html)
        # preview: birinçi bölimgaça bölgan 2 ta xatboşi
        pv = bc.preview_md(rest); pv_html, _ = bc.enrich(bc.md_to_html(pv), media_root, [], 'img/') if pv else ('', [])
        out.append({'n': n, 'title': clean(title) if title else None, 'free': is_free, 'idea': clean(idea), 'outcomes': [clean(o) for o in outc],
                    'sections': [s['title'] for s in secs], 'words': words, 'minutes': max(5, round(words / 160)),
                    'figures': html.count('<figure'), 'preview': pv_html.strip()})
        print(f"{bid} {n:2d} {'FREE' if is_free else 'paid'} {words:6d} söz {out[-1]['figures']:2d} rasm  {(title or 'INTRO')[:70]}")
    return out

if __name__ == '__main__':
    kg = build('/home/claude/kg-site/metodichka/KG_uslubiy_korsatma_2026.docx', 'kg-uslubiy',
               [(r'^# A(\d+) [—–-]+ (.+)$', lambda m: int(m.group(1)), lambda m: m.group(2))],
               ['Kiriş', 'Işçi muhitni tayyorlaş', 'Işlarni topşiriş tartibi'], [], {0, 1, 2}, 'uz', unit_meta_kg, '/tmp/kgx/w')
    ogl = build('/home/claude/opengl/metodichka/OpenGL_laboratornye_raboty_2026.docx', 'opengl',
                [(r'^# Лабораторная работа (\d+)\. (.+)$', lambda m: int(m.group(1)), lambda m: m.group(2)),
                 (r'^# (СРС 1)\. (.+)$', lambda m: 6, lambda m: 'СРС 1. ' + m.group(2)),
                 (r'^# (Занятия СРСП)\s*$', lambda m: 7, lambda m: m.group(1))],
                ['Введение', 'Подготовка рабочего места', 'Порядок сдачи работ'], [], {0, 1}, 'ru', unit_meta_ogl, '/tmp/oglx/w')
    json.dump({'kg-uslubiy': kg, 'opengl': ogl}, open('/home/claude/platforma_build/guides_extracted.json', 'w'), ensure_ascii=False, indent=1)
    # muqovalar: KG — docx'dagi töliq sahifali muqova rasmi; OpenGL — PDF ning 1-beti
    Image.open('/tmp/kgx/media/media/image31.png').convert('RGB').resize((640, 905), Image.LANCZOS).save(bc.PUB / 'assets/img/cover-kg.webp', 'WEBP', quality=88)
    subprocess.run(['pdftoppm', '-f', '1', '-l', '1', '-r', '110', '-png', '/tmp/oglx/ogl.pdf', '/tmp/oglx/p1'], check=True)
    im = Image.open(sorted(Path('/tmp/oglx').glob('p1*.png'))[0]).convert('RGB'); im.resize((640, round(640 * im.height / im.width)), Image.LANCZOS).save(bc.PUB / 'assets/img/cover-ogl.webp', 'WEBP', quality=88)
    print('ok')
