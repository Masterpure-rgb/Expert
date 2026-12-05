#!/usr/bin/env python3
"""«Hajmli televideniye texnologiyalari» (darslik) va «Golografiya va Furye optikasi asoslari» (öquv qöllanma) ni boblarga ajratadi."""
import json, re, shutil
from pathlib import Path
from PIL import Image
import build_content as bc
import build_guides as bg

def pre(md):
    # QR rasmlari: veb-kitob QR'i olib taşlanadi (platformada «Simulyatsiya» yorliği bor), taşqi manba QR'lari yorliqli havolaga aylanadi
    md = re.sub(r'!\[[^\]]*QR[^\]]*\]\([^)]*\)(\{[^}]*\})?\n*', '', md)
    md = re.sub(r'^QR-kod:\s*(.+?),\s*(https?://\S+?)\.?[ \t]*$', lambda m: f'[{m.group(1).strip()}]({m.group(2)})\n', md, flags=re.M)
    md = re.sub(r'^(#{3,5}) ', lambda m: '#' + m.group(1) + ' ', md, flags=re.M)  # kiçik sarlavhalar mundarijaga tuşmasin
    md = re.sub(r'^Veb-(darslik|qöllanma)[^\n]*\\\nhttps://\S+\n', '', md, flags=re.M)
    # rasm osti yozuvi ikki marta kelmasligi uçun: alt matni bilan bir xil «**N.k-rasm.** …» xatboşisi olib taşlanadi
    out = []; blocks = md.split('\n\n')
    for i, b in enumerate(blocks):
        m = re.match(r'^\*\*(\d+\.\d+)-rasm\.\*\*', b.strip())
        if m and i and blocks[i - 1].lstrip().startswith('![' + m.group(1) + '-rasm'): continue
        out.append(b)
    return '\n\n'.join(out)

def first_sentences(t, n=2, lim=320):
    t = re.sub(r'\s+', ' ', t).strip()
    parts = re.split(r'(?<=[.!?])\s+(?=[A-ZÖĞŞÇ«])', t)
    s = ' '.join(parts[:n])
    return s if len(s) <= lim else parts[0]

def meta_htvt(body):
    blocks = body.split('\n\n'); idea = ''; outc = []; out = []; i = 0
    while i < len(blocks):
        b = blocks[i].strip()
        m = re.match(r'^\*\*Bobning maqsadi:\*\*\s*(.+)$', b, flags=re.S)
        if m and not idea: idea = m.group(1); i += 1; continue
        if b.startswith('**Öquv natijalari') and not outc:
            i += 1
            while i < len(blocks) and blocks[i].lstrip().startswith('-'):
                for it in re.split(r'\n(?=-\s)', blocks[i].strip()):
                    t = re.sub(r'^-\s+', '', it.strip()); t = re.sub(r'\s*\(\d[\d.–-]*-bölim\)', '', t).rstrip(';.')
                    if t: outc.append(re.sub(r'\s+', ' ', t))
                i += 1
            continue
        out.append(blocks[i]); i += 1
    if idea:
        idea = re.sub(r'\s+', ' ', idea)
        idea = idea[0].upper() + idea[1:]
        if len(idea) > 300: cut = idea[:300]; idea = cut[:max(cut.rfind(', '), cut.rfind('; '))] + '…'
    return idea, outc[:6], '\n\n'.join(out)

def meta_go(body):
    idea = ''
    for b in body.split('\n\n'):
        b = b.strip()
        if not b or b.startswith(('#', '!', '+', '|', '-')): continue
        idea = first_sentences(re.sub(r'\$[^$]*\$', '', b), 2); break
    return idea, [], body

def cap(t):
    t = bg.clean(t); t = t[0] + t[1:].lower()
    for a, b in [('3d', '3D'), ('2d', '2D'), ('hmd', 'HMD'), ('depthcube', 'DepthCube'), ('depth maps', 'depth maps'), ('cgh', 'CGH'), ('xr)', 'XR)'), ('furye', 'Furye'),
                 ('bregg', 'Bregg'), ('-ii', '-II'), ('-i', '-I'), ('transmission', 'transmission'), ('reflection', 'reflection'), ("\\'", 'ʼ'), ("'", 'ʼ')]:
        t = t.replace(a, b)
    return t.replace('texnologiyasi-I', 'texnologiyasi — I').replace('texnologiyasi-II', 'texnologiyasi — II').replace('3D-ga', '3D ga').replace('+z', '+Z')

if __name__ == '__main__':
    htvt = bg.build('/mnt/user-data/uploads/Hajmli_televideniye_texnologiyalari.docx', 'htvt',
                    [(r'^# (\d+)\. (.+)$', lambda m: int(m.group(1)), lambda m: cap(m.group(2)))],
                    ['ANNOTATSIYA', 'KIRIŞ'], [], {0, 1, 2}, 'uz', meta_htvt, '/tmp/htvtw', do_demote=False, pre=pre)
    go = bg.build('/mnt/user-data/uploads/c8088b65-Golografiya_va_Furye_optikasi_asoslari.docx', 'golografiya',
                  [(r'^# (\d+)-BOB\. (.+)$', lambda m: int(m.group(1)), lambda m: cap(m.group(2)))],
                  ['SÖZ BOŞI', 'KIRIŞ', 'FANNING MAQSADI'], [], {0, 1, 2, 3}, 'uz', meta_go, '/tmp/gow', do_demote=False, pre=pre)
    for b in (htvt, go):
        for u in b:
            if u['title']:
                u['title'] = re.sub(r'(?<=\. )([a-zöğşç])', lambda m: m.group(1).upper(), u['title']).replace('«transmission»', '«Transmission»').replace('3D-ekranlar', '3D ekranlar')
            if u['idea']: u['idea'] = u['idea'].replace(' -- ', ' — ')
    json.dump({'htvt': htvt, 'golografiya': go}, open('/home/claude/platforma_build/books_extracted.json', 'w'), ensure_ascii=False, indent=1)
    for src, dst in [('/tmp/htvtx/media/media/cover.jpg', 'cover-htvt.webp'), ('/tmp/gox/media/media/cover.jpg', 'cover-go.webp')]:
        im = Image.open(src).convert('RGB'); print(src, im.size)
        im.resize((640, round(640 * im.height / im.width)), Image.LANCZOS).save(bc.PUB / 'assets/img' / dst, 'WEBP', quality=88)
    print('ok')
