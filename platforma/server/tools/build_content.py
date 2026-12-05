#!/usr/bin/env python3
"""Kitob va uslubiy körsatmani platforma uçun mavzularga ajratadi.

Natija:
  public  : <repo>/platforma/content/<kitob>/NN.html  — faqat bepul mavzular (töliq matn) + rasmlari
            <repo>/platforma/data/catalog.json         — mavzular röyxati, bölimlar, preview (pullik mavzular uçun)
  private : /home/claude/platforma_private/<kitob>/NN.html — barça mavzular töliq (Firebase'ga yuklaş uçun, repoga kirmaydi)
"""
import json, os, re, shutil, subprocess, sys, html
from pathlib import Path
from bs4 import BeautifulSoup, NavigableString
from PIL import Image
import cv2, numpy as np
_QRD = cv2.QRCodeDetector()

LANG = ['uz']
def qr_label(url, lang='uz'):
    L = {'uz': {'e': 'Audio izoh', 'l': 'Laboratoriya iş', 'sandbox': 'Qumdon (Sandbox)', 'srsp': 'SRS va SRSP', 'me': 'Mening kabinetim', 'ish': '3D model va savollar', 'max': '3ds Max simulyatori', 'site': 'Modul sayti'},
         'ru': {'e': 'Аудиообъяснение', 'l': 'Лабораторная работа', 'sandbox': 'Песочница', 'srsp': 'СРС и СРСП', 'me': 'Мой кабинет', 'ish': '3D-модель и вопросы', 'max': 'Симулятор 3ds Max', 'site': 'Сайт модуля'}}[lang]
    u = url.lower()
    for k in ['sandbox', 'srsp']:
        if k in u: return L[k]
    if '/me/' in u: return L['me']
    if '#ish-' in u: return L['ish'] + ' ' + u.split('#ish-')[1].lstrip('0')
    if '#max' in u: return L['max']
    if '/e/' in u: return L['e']
    if '/l/' in u: return L['l']
    return L['site']

def qr_url(path):
    im = Image.open(path)
    if abs(im.width - im.height) > 4 or im.width < 200: return None
    a = cv2.cvtColor(np.array(im.convert('RGB')), cv2.COLOR_RGB2BGR)
    try: v = _QRD.detectAndDecode(a)[0]
    except Exception: v = ''
    return v if v.startswith('http') else None

REPO = Path('/home/claude/expert')
PUB = REPO / 'platforma'
PRIV = Path('/home/claude/platforma_private')
WORK = Path('/tmp/bookx')
KATEX = '/opt/npm-tools/node_modules/katex'

ICON_CLASS = {'image3.png': 'ex', 'image5.png': 'warn', 'image7.png': 'tv'}

def pandoc_md(docx, out_md, media_dir):
    subprocess.run(['pandoc', str(docx), '-f', 'docx', '-t', 'markdown', '--wrap=none', f'--extract-media={media_dir}', '-o', str(out_md)], check=True)

def md_to_html(md_text):
    r = subprocess.run(['pandoc', '-f', 'markdown', '-t', 'html5', '--katex', '--wrap=none'], input=md_text.encode(), capture_output=True, check=True)
    return r.stdout.decode()

# ---------------- KaTeX: barça formulalarni bir marta render qiliş
def render_math(items):
    js = r"""
const k=require(process.argv[1]); let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{
 const a=JSON.parse(s); const out=a.map(([tex,disp])=>{ try{ return k.renderToString(tex,{displayMode:disp,throwOnError:false,strict:'ignore',output:'html'}); }catch(e){ return '<code>'+tex.replace(/</g,'&lt;')+'</code>'; } });
 process.stdout.write(JSON.stringify(out)); });"""
    r = subprocess.run(['node', '-e', js, KATEX], input=json.dumps(items).encode(), capture_output=True, check=True)
    return json.loads(r.stdout)

def fix_tex(t):
    t = t.strip()
    t = re.sub(r'(?<![\\a-zA-Z])(sin|cos|tan|ln|log|max|min|exp)(?=[^a-zA-Z])', r'\\\1', t)
    t = t.replace('- \\sin', '-\\sin')
    return t

# ---------------- rasm
def save_image(src, dst_dir, max_w=1400):
    dst_dir.mkdir(parents=True, exist_ok=True)
    name = Path(src).stem + '.webp'
    dst = dst_dir / name
    if not dst.exists():
        im = Image.open(src)
        if im.mode in ('P', 'LA'): im = im.convert('RGBA')
        if im.mode == 'RGBA':
            bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[3]); im = bg
        else:
            im = im.convert('RGB')
        if im.width > max_w:
            im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=86, method=6)
    w, h = Image.open(dst).size
    return name, w, h

def width_in(attrs):
    m = re.search(r'width="([\d.]+)in"', attrs or '')
    return float(m.group(1)) if m else 9

# ---------------- HTML tozalaş va boyitiş
def enrich(html_str, media_root, img_dirs, img_prefix):
    soup = BeautifulSoup(html_str, 'lxml')
    body = soup.body or soup
    # 1) formulalar
    spans = body.select('span.math')
    items = []
    for sp in spans:
        tex = sp.get_text()
        disp = 'display' in sp.get('class', [])
        tex = re.sub(r'^\\\(|\\\)$', '', tex.strip()); tex = re.sub(r'^\\\[|\\\]$', '', tex.strip())
        items.append([fix_tex(tex), disp])
    if items:
        rendered = render_math(items)
        for sp, r in zip(spans, rendered):
            frag = BeautifulSoup(r, 'lxml').body
            new = soup.new_tag('span', attrs={'class': 'm' + (' md' if 'display' in sp.get('class', []) else '')})
            for ch in list(frag.children): new.append(ch)
            sp.replace_with(new)
    # 2) formula jadvallari: [böş | formula | (N.k)] -> div.eq
    for tb in body.find_all('table'):
        cells = [c for c in tb.find_all(['td', 'th'])]
        txts = [c.get_text(' ', strip=True) for c in cells]
        nums = [t for t in txts if re.fullmatch(r'\(\d+\.\d+[a-z]?\)', t)]
        if tb.select('span.md') and nums and len(cells) <= 4:
            div = soup.new_tag('div', attrs={'class': 'eq'})
            for m in tb.select('span.md'): div.append(m.extract())
            tag = soup.new_tag('span', attrs={'class': 'eq-n'}); tag.string = nums[0]; div.append(tag)
            tb.replace_with(div)
    # 3) ikonkali xatboşi -> izoh bloklari; kiçik ikonkalarni olib taşlaş
    LABELS = [('Misol', 'ex'), ('Taʼrif', 'def'), ('Keng tarqalgan xato', 'warn'), ('Blender', 'app'), ('Televideniyeda', 'tv'), ('Tarixdan', 'hist'), ('Eslatma', 'note')]
    for img in body.find_all('img'):
        wm = re.search(r'width:\s*([\d.]+)in', img.get('style', ''))
        w = float(wm.group(1)) if wm else 9
        if w < 0.45:
            p = img.find_parent('p')
            if p is not None:
                txt = p.get_text().replace('\u2009', ' ').strip()
                cls = next((c for lab, c in LABELS if txt.startswith(lab)), None)
                if cls: p['class'] = p.get('class', []) + ['co', 'co-' + cls]
            fig = img.find_parent('figure')
            img.decompose()
            if fig is not None and not fig.find('img'): fig.unwrap()
    # 4) rasmlar -> figure + figcaption
    for img in body.find_all('img'):
        src = img.get('src', '')
        full = media_root / src.replace('media/', '', 1) if not os.path.isabs(src) else Path(src)
        if not full.exists():
            full = media_root / Path(src).name
            if not full.exists():
                full = Path(WORK) / src
        if not full.exists():
            img.decompose(); continue
        url = qr_url(full)
        if url:
            pf = img.find_parent('figure') or img.find_parent('p') or img
            a = soup.new_tag('a', attrs={'class': 'qrl', 'href': url, 'target': '_blank', 'rel': 'noopener'})
            a.string = qr_label(url, LANG[0])  # havola matni ochiq yozilmaydi — faqat nomi
            wrap = soup.new_tag('p'); wrap.append(a)
            pf.replace_with(wrap)
            continue
        names = [save_image(full, d) for d in img_dirs]
        if not names:
            names = [save_image(full, PRIV / '_preview_tmp')]
        name, w, h = names[0]
        pf = img.find_parent('figure')
        p = img.find_parent('p')
        fig = soup.new_tag('figure')
        new = soup.new_tag('img', attrs={'src': img_prefix + name, 'width': str(w), 'height': str(h), 'loading': 'lazy', 'decoding': 'async', 'alt': ''})
        fig.append(new)
        if pf is not None: target = pf
        elif p is not None and len(p.get_text(strip=True)) == 0: target = p
        else: target = img
        nxt = target.find_next_sibling() if target is not img else None
        if nxt is not None and nxt.name == 'p' and re.match(r'^\s*\d+\.\d+-rasm', nxt.get_text()):
            cap = soup.new_tag('figcaption')
            for ch in list(nxt.children): cap.append(ch.extract())
            fig.append(cap)
            new['alt'] = re.sub(r'\s+', ' ', cap.get_text())[:180]
            nxt.decompose()
        target.replace_with(fig)
    # 5) jadvallarni ğilofga
    for tb in body.find_all('table'):
        if tb.find_parent('div', class_='tw'): continue
        wrap = soup.new_tag('div', attrs={'class': 'tw'}); tb.wrap(wrap)
        prev = wrap.find_previous_sibling()
        if prev is not None and prev.name == 'p' and re.match(r'^\s*\d+\.\d+-jadval', prev.get_text()):
            cap = soup.new_tag('div', attrs={'class': 'tcap'})
            for ch in list(prev.children): cap.append(ch.extract())
            prev.replace_with(cap)
    # 6) bölim sarlavhalariga id
    secs = []
    for i, h in enumerate(body.find_all(['h2', 'h3'])):
        t = h.get_text(' ', strip=True)
        h.name = 'h2'
        sid = 's' + str(i + 1)
        h['id'] = sid
        for a in h.find_all('span', class_='anchor'): a.decompose()
        secs.append({'id': sid, 'title': t})
    # böş xatboşilar va anchor spanlar
    for a in body.select('span.anchor'): a.decompose()
    for p in body.find_all('p'):
        if not p.get_text(strip=True) and not p.find(['img', 'span']): p.decompose()
    for el in body.find_all(attrs={'style': True}):
        if el.name != 'span': del el['style']
    out = ''.join(str(c) for c in body.children)
    out = out.replace(' class="co co-', ' class="co co-')
    return out, secs

def plain_words(html_str):
    return len(re.sub(r'<[^>]+>', ' ', html_str).split())

# ---------------- KITOB
def split_book(md):
    lines = md.split('\n')
    heads = []
    for i, l in enumerate(lines):
        m = re.match(r'^\|\s*(\d+)\s*\|\s*(\d+)-blok\s+(.+?)\s*\|\s*$', l)
        if m and lines[i - 1].startswith('+--'):
            # sarlavha keyingi 2-3 qatorda "## ..."
            title = ''
            for j in range(i + 1, i + 5):
                mm = re.search(r'##\s+(.+?)\s*\|\s*$', lines[j])
                if mm: title = mm.group(1).strip(); break
                if lines[j].startswith('+--'): break
            heads.append((i - 1, int(m.group(1)), int(m.group(2)), m.group(3).strip(), title))
    # oxirgi mavzu tugaydigan joy: undan keyingi birinçi '# ' sarlavha
    topics = []
    for k, (start, n, b, bname, title) in enumerate(heads):
        end = heads[k + 1][0] if k + 1 < len(heads) else next(i for i in range(start + 10, len(lines)) if re.match(r'^# ', lines[i]))
        chunk = lines[start:end]
        # sarlavha jadvali tugaşi
        j = 1
        while j < len(chunk) and not chunk[j].startswith('+--'): j += 1
        chunk = chunk[j + 1:]
        # «Tavsiya etiladigan manbalar» dan keyingi blok sahifasini kesiş
        tav = next((i for i, l in enumerate(chunk) if l.startswith('### Tavsiya etiladigan manbalar')), None)
        if tav is not None:
            for i in range(tav + 1, len(chunk)):
                l = chunk[i]
                if re.match(r'^!\[\]\(media/media/image\d+\.png\)\{width="[4-9]\.', l) or (l.startswith('+--') and i + 1 < len(chunk) and '-blok' in chunk[i + 1]):
                    chunk = chunk[:i]; break
        topics.append({'n': n, 'block': b, 'blockName': bname, 'title': title, 'md': '\n'.join(chunk)})
    return topics

def parse_topic_md(md):
    """Asosiy ğoya, öquv natijalari, tayanç tuşunçalar, amaliy maşğulotni ajratib oladi; qolgan matnni qaytaradi."""
    meta = {'idea': '', 'outcomes': [], 'keywords': [], 'amaliy': []}
    lines = md.split('\n')
    out = []
    i = 0
    while i < len(lines):
        l = lines[i]
        if l.strip() == '> Asosiy ğoya':
            i += 1
            buf = []
            while i < len(lines) and (lines[i].startswith('>') or not lines[i].strip()):
                t = lines[i].lstrip('>').strip()
                if t: buf.append(t)
                if not lines[i].strip() and buf: break
                i += 1
            meta['idea'] = ' '.join(buf); continue
        if l.strip() == 'Öquv natijalari':
            i += 1
            while i < len(lines) and not lines[i].strip().startswith('Tayanç tuşunçalar'):
                t = lines[i].strip()
                m = re.match(r'^!\[\]\([^)]*\)\{[^}]*\}\s*(.+)$', t)
                if m: meta['outcomes'].append(m.group(1).strip())
                i += 1
            continue
        if l.strip() == 'Tayanç tuşunçalar':
            i += 1
            while i < len(lines) and not lines[i].strip(): i += 1
            if i < len(lines):
                meta['keywords'] = [k.strip() for k in re.split(r'\s{2,}', lines[i].strip()) if k.strip()]
            i += 1; continue
        m = re.match(r'^\*\*Amaliy maşğulot:\*\*\s*(.+)$', l.strip())
        if m:
            meta['amaliy'] = [int(x) for x in re.findall(r'\d+', m.group(1))]; i += 1; continue
        if l.startswith('+--') and i + 1 < len(lines) and 'Tinglaş' in lines[i + 1]:
            i += 1
            while i < len(lines) and not lines[i].startswith('+--'): i += 1
            i += 1; continue
        out.append(l); i += 1
    return meta, '\n'.join(out)

def preview_md(body_md, max_paras=2):
    """Pullik mavzu uçun ommaviy körinadigan qism: birinçi bölimgaça bölgan kiriş xatboşilari (eng köpi 2 ta)."""
    paras = []
    for block in body_md.split('\n\n'):
        b = block.strip()
        if not b: continue
        if b.startswith('#'): break
        if b.startswith('!['): continue
        paras.append(b)
        if len(paras) >= max_paras: break
    return '\n\n'.join(paras)

def build_book():
    docx = Path('/mnt/user-data/uploads/e1d24e42-3D_modellastirish_texnologiyalari_2026.docx')
    md_path = WORK / 'book.pd.md'
    if not md_path.exists():
        pandoc_md(docx, md_path, WORK / 'media')
    md = md_path.read_text()
    media_root = WORK / 'media' / 'media'
    topics = split_book(md)
    assert len(topics) == 21, len(topics)
    FREE = {1, 2, 3}
    bid = 'uch-olchovli'
    pub_dir = PUB / 'content' / bid; priv_dir = PRIV / bid
    shutil.rmtree(pub_dir, ignore_errors=True); shutil.rmtree(priv_dir, ignore_errors=True)
    pub_dir.mkdir(parents=True); priv_dir.mkdir(parents=True)
    out = []
    for t in topics:
        meta, body_md = parse_topic_md(t['md'])
        free = t['n'] in FREE
        body_md = body_md.replace('](media/media/', '](' + str(media_root) + '/')
        html_full, secs = enrich(md_to_html(body_md), media_root, [priv_dir / 'img'] + ([pub_dir / 'img'] if free else []), 'img/')
        words = plain_words(html_full)
        (priv_dir / f"{t['n']:02d}.html").write_text(html_full)
        if free:
            (pub_dir / f"{t['n']:02d}.html").write_text(html_full)
        pv_md = preview_md(body_md)
        pv_html, _ = enrich(md_to_html(pv_md), media_root, [], 'img/') if pv_md else ('', [])
        figs = len(re.findall(r'<figure', html_full))
        exs = len(re.findall(r'co-ex', html_full))
        out.append({
            'n': t['n'], 'block': t['block'], 'title': t['title'], 'free': free,
            'idea': meta['idea'], 'outcomes': meta['outcomes'], 'keywords': meta['keywords'], 'amaliy': meta['amaliy'],
            'sections': [s['title'] for s in secs], 'words': words, 'minutes': max(5, round(words / 160)),
            'figures': figs, 'examples': exs, 'preview': pv_html.strip(),
        })
        print(f"{t['n']:2d} b{t['block']} {'FREE' if free else 'paid'} {words:6d} söz {figs:2d} rasm {exs:2d} misol  {t['title'][:60]}")
    return out

# ---------------- USLUBIY KÖRSATMA
def build_uslubiy():
    docx = Path('/mnt/user-data/attachments/e015a3a8-99d1-560f-a4ff-d1b93b9db880/cc1d5f8c-3D_modellashtirish_uslubiy_korsatma_2026_2.docx')
    uw = Path('/tmp/usl'); md_path = uw / 'u.pd.md'
    if not md_path.exists():
        pandoc_md(docx, md_path, uw / 'media')
    md = md_path.read_text()
    media_root = uw / 'media' / 'media'
    lines = md.split('\n')
    starts = []
    for i, l in enumerate(lines):
        m = re.match(r'^\|\s*\*\*(\d{2})\*\*\s*\|\s*\*\*(\d+)-AMALIY IŞ\*\*', l)
        if m: starts.append((i - 1, int(m.group(2))))
    end_all = next(i for i, l in enumerate(lines) if 'FOYDALANILGAN ADABIYOTLAR' in l.upper() and i > starts[-1][0])
    # mundarijadan sarlavhalar
    toc = {int(m.group(1)): m.group(2).strip() for m in re.finditer(r'^\*\*(\d{1,2})\. (.+?) \d+\*\*$', md, re.M)}
    FREE = {1, 2}
    bid = 'uslubiy-3d'
    pub_dir = PUB / 'content' / bid; priv_dir = PRIV / bid
    shutil.rmtree(pub_dir, ignore_errors=True); shutil.rmtree(priv_dir, ignore_errors=True)
    pub_dir.mkdir(parents=True); priv_dir.mkdir(parents=True)
    out = []
    for k, (s, n) in enumerate(starts):
        e = starts[k + 1][0] if k + 1 < len(starts) else end_all
        chunk = lines[s:e]
        j = 1
        while j < len(chunk) and not chunk[j].startswith('+--'): j += 1
        chunk = chunk[j + 1:]
        # bob sarlavhasi jadvaldan keyin «**...**» qatorlarida bölişi mumkin
        body_md = '\n'.join(chunk).replace('](media/media/', '](' + str(media_root) + '/')
        free = n in FREE
        html_full, secs = enrich(md_to_html(body_md), media_root, [priv_dir / 'img'] + ([pub_dir / 'img'] if free else []), 'img/')
        goal = ''
        m = re.search(r'\*\*Işning maqsadi:\*\*\s*(.+)', body_md)
        if m: goal = m.group(1).strip()
        words = plain_words(html_full)
        (priv_dir / f'{n:02d}.html').write_text(html_full)
        if free: (pub_dir / f'{n:02d}.html').write_text(html_full)
        pv_html, _ = enrich(md_to_html(goal), media_root, [], 'img/') if goal else ('', [])
        out.append({'n': n, 'block': 0, 'title': toc.get(n, f'{n}-amaliy iş'), 'free': free, 'idea': goal, 'outcomes': [], 'keywords': [], 'amaliy': [],
                    'sections': [s_['title'] for s_ in secs], 'words': words, 'minutes': max(10, round(words / 160)),
                    'figures': len(re.findall(r'<figure', html_full)), 'examples': 0, 'preview': pv_html.strip()})
        print(f"U{n:2d} {'FREE' if free else 'paid'} {words:6d} söz  {out[-1]['title'][:70]}")
    return out

if __name__ == '__main__':
    book = build_book()
    usl = build_uslubiy()
    (PUB / 'data').mkdir(parents=True, exist_ok=True)
    json.dump({'uch-olchovli': book, 'uslubiy-3d': usl}, open('/home/claude/platforma_build/topics_extracted.json', 'w'), ensure_ascii=False, indent=1)
    print('ok')
