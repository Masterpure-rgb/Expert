#!/usr/bin/env python3
"""platforma/data/catalog.json ni yiğadi: kitoblar, bloklar, mavzular (3 tilda sarlavha), video darslar, tariflar."""
import json, re
from pathlib import Path
from PIL import Image

REPO = Path(__file__).resolve().parents[3]; PUB = REPO / 'platforma'
X = json.load(open(Path(__file__).with_name('topics_extracted.json')))
def clean(t):
    t = t.replace('---', '—').replace('--', '–').replace('\\', '')
    t = re.sub(r'\*\*(.+?)\*\*', r'\1', t); t = re.sub(r'(?<![\w*])\*(.+?)\*(?!\w)', r'\1', t)
    return t.strip()
for k in X:
    for t_ in X[k]:
        t_['idea'] = clean(t_['idea']); t_['outcomes'] = [clean(o) for o in t_['outcomes']]; t_['keywords'] = [clean(o) for o in t_['keywords']]

BLOCKS = [
    (1, '#3E63DD', '#8BA5F9', 'Nazariy asoslar', 'Теоретические основы', 'Theoretical foundations'),
    (2, '#0C9488', '#19C3B1', 'Polygonal modellaştiriş', 'Полигональное моделирование', 'Polygonal modeling'),
    (3, '#8E4EC6', '#C890F9', 'Egri çiziqlar nazariyasi', 'Теория кривых', 'Curve theory'),
    (4, '#6E56CF', '#AE9BFA', 'NURBS, sirtlar va differensial geometriya', 'NURBS, поверхности и дифференциальная геометрия', 'NURBS, surfaces and differential geometry'),
    (5, '#E8590C', '#FF8F57', 'Geometrik obyektlar va avatarlar', 'Геометрические объекты и аватары', 'Geometric objects and avatars'),
    (6, '#D6336C', '#F883AC', 'Teksturalaş va materiallar', 'Текстурирование и материалы', 'Texturing and materials'),
    (7, '#B98900', '#E3AA1B', 'Yoritiş va renderlaş', 'Освещение и рендеринг', 'Lighting and rendering'),
    (8, '#2F9E44', '#4CC764', 'Optimallaştiriş, VR/AR va eksport', 'Оптимизация, VR/AR и экспорт', 'Optimization, VR/AR and export'),
]
T_RU = ['Введение в технологии трёхмерного моделирования', 'Этапы развития технологий 3D-моделирования', 'Классификация методов 3D-моделирования',
        'Создание 3D-моделей методом фотограмметрии', 'Основы полигонального моделирования', 'Топология полигональных объектов',
        'Математические основы кривых Безье', 'Сплайновые кривые и их роль в моделировании', 'Алгоритмы построения B-сплайнов',
        'NURBS-кривые и поверхности', 'Моделирование сплайновых и NURBS-поверхностей', 'Основы дифференциальной геометрии',
        'Технологии построения трёхмерных геометрических объектов', 'Технологии моделирования аватаров', 'Текстурирование трёхмерных объектов',
        'Материалы и шейдеры', 'Освещение и организация сцены', 'Технологии рендеринга', 'Методы оптимизации 3D-моделей',
        'Подготовка моделей для VR и AR', 'Экспорт 3D-моделей и современные области применения']
T_EN = ['Introduction to 3D modeling technologies', 'How 3D modeling technologies developed', 'Classification of 3D modeling methods',
        'Photogrammetry-based 3D model creation', 'Fundamentals of polygonal modeling', 'Topology of polygonal objects',
        'Mathematical foundations of Bézier curves', 'Spline curves and their role in modeling', 'Algorithms for constructing B-spline curves',
        'NURBS curves and surfaces', 'Modeling spline and NURBS surfaces', 'Fundamentals of differential geometry',
        'Building 3D geometric objects', 'Avatar modeling technologies', 'Texturing 3D objects', 'Materials and shaders',
        'Lighting and scene setup', 'Rendering technologies', '3D model optimization methods', 'Preparing models for VR and AR',
        'Exporting 3D models and modern applications']
U_RU = ['Интерфейс и рабочая среда программы 3D-моделирования', 'Создание и редактирование примитивов', 'Трансформация объектов: перемещение, вращение, масштаб',
        'Работа с вершинами, рёбрами и гранями', 'Создание и редактирование топологии', 'Простая 3D-модель методом фотограмметрии',
        'Построение форм кривыми Безье', 'Создание 3D-объектов на основе сплайнов', 'Моделирование B-сплайновых кривых и поверхностей',
        'Сложные объекты на основе NURBS', 'Моделирование головы и рук аватара', 'UV-развёртка и текстурирование',
        'Создание и назначение материалов и шейдеров', 'Настройка освещения и рендеринга сцены', 'Оптимизация и экспорт 3D-модели для виртуальных сред']
U_EN = ['The 3D modeling software interface and workspace', 'Creating and editing primitive objects', 'Transforming objects: move, rotate and scale',
        'Working with vertices, edges and faces', 'Building and editing polygonal topology', 'A simple 3D model with photogrammetry',
        'Drawing shapes with Bézier curves', 'Creating 3D objects from splines', 'Modeling B-spline curves and surfaces',
        'Building complex objects with NURBS', "Modeling an avatar's head and hands", 'UV mapping and texturing',
        'Creating and applying materials and shaders', 'Setting up scene lighting and rendering', 'Optimizing and exporting a model for virtual environments']
LABS = ["Koordinatalar va transformatsiyalar", "3D grafika vaqt çizigi", "Modellaştiriş usullari", "Fotogrammetriya simulyatori", "Vertex, Edge, Face",
        "Subdivision laboratoriyasi", "Bezier va de Casteljau", "Spline turlari", "B-Spline va tugunlar vektori", "NURBS vaznlari", "Sirtlar laboratoriyasi",
        "Egrilik laboratoriyasi", "Geometrik obyektlar konstruktori", "Avatar proporsiyalari", "UV yoyiş", "PBR material laboratoriyasi", "Yoritiş studiyasi",
        "Renderlaş laboratoriyasi", "Optimallaştiriş va LOD", "VR/AR byudjeti", "Formatlar va öqlar"]

# video darslar: k-dars ↔ k-mavzu
PARTS = {
    1: [('Ekran ortidagi dunyo', '6:42'), ('Harakat tili', '7:25'), ('Loyiha yöli', '7:56')],
    2: [('Ilk çiziqlar', '8:10'), ('Piksellardan kinoga', '7:07'), ('GPUʼdan neyron 3D gaça', '7:08')],
    3: [('Bitta obyekt — köp til', '6:34'), ('Egri çiziqlardan algoritmgaça', '6:08'), ('Hajm, haykal va real dunyo', '7:34')],
    4: [('Kamera közi bilan', '9:20'), ('Yuzlab suratdan bitta modelgaça', '10:15'), ('Suratga olişdan Blenderʼgaça', '10:03')],
    5: [('Çöqqi, qirra, yoq', '10:17'), ('Xotiradagi tör', '8:28'), ('Kubdan taburetgaça', '9:43')],
}
FILES = {
    1: ['1-qism_Ekran_ortidagi_dunyo.mp4', '2-qism_Harakat_tili.mp4', '3-qism_Loyiha_yoli.mp4'],
    2: ['1-qism_Ilk_chiziqlar.mp4', '2-qism_Piksellardan_kinoga.mp4', '3-qism_GPUdan_neyron_3D.mp4'],
    3: ['1-qism_Bitta_obyekt_kop_til.mp4', '2-qism_Egri_chiziqlardan_algoritmgacha.mp4', '3-qism_Hajm_haykal_va_real_dunyo.mp4'],
    4: ['1-qism_Kamera_kozi_bilan.mp4', '2-qism_Yuzlab_suratdan_bitta_modelgacha.mp4', '3-qism_Suratga_olishdan_Blenderga.mp4'],
    5: ['1-qism_Choqqi_qirra_yoq.mp4', '2-qism_Xotiradagi_tor.mp4', '3-qism_Kubdan_taburetgacha.mp4'],
}
FREE_LESSONS = {1}

def secs(mmss):
    m, s = mmss.split(':'); return int(m) * 60 + int(s)

videos = []
for k, parts in PARTS.items():
    for p, (title, dur) in enumerate(parts, 1):
        vid = f'{k}-{p}'
        free = k in FREE_LESSONS
        videos.append({
            'id': vid, 'book': 'uch-olchovli', 'unit': k, 'lesson': k, 'part': p, 'title': title, 'duration': secs(dur),
            'poster': f'media/v/{vid}.webp', 'free': free,
            # bepul qismlar platformaning özida; pullik qismlar — himoyalangan manbadan (config.video.paidBase yoki Firebase funksiyasi)
            'src': f'media/v/{vid}.mp4' if free else None, 'vtt': f'media/v/{vid}.vtt' if free else None,
            'file': f'{k}-dars/{FILES[k][p - 1]}', 'vttFile': f'{k}-dars/{p}-qism.vtt',
        })
promo = {'id': 'promo', 'book': 'uch-olchovli', 'unit': 0, 'lesson': 0, 'part': 0, 'title': 'Kitob özini taniştiradi (3D reklama)', 'duration': 106,
         'poster': 'media/v/promo.webp', 'free': True, 'src': '../kitob/kitob.mp4', 'vtt': None}

# muqova
if Path('cover.png').exists():
    cov = Image.open('cover.png').convert('RGB')
    cov.resize((640, round(640 * cov.height / cov.width)), Image.LANCZOS).save(PUB / 'assets/img/cover-uch.webp', 'WEBP', quality=88)

def units_book():
    out = []
    for t in X['uch-olchovli']:
        n = t['n']
        out.append({
            'n': n, 'block': t['block'], 'title': {'uz': t['title'], 'ru': T_RU[n - 1], 'en': T_EN[n - 1]}, 'free': t['free'],
            'minutes': t['minutes'], 'words': t['words'], 'figures': t['figures'], 'examples': t['examples'],
            'idea': t['idea'], 'outcomes': t['outcomes'], 'keywords': t['keywords'], 'sections': t['sections'], 'preview': t['preview'],
            'amaliy': t['amaliy'],
            'videos': [v['id'] for v in videos if v['unit'] == n],
            'lab': {'title': LABS[n - 1], 'url': f'../l/{n:02d}/'}, 'audio': f'../audio/{n:02d}.mp3', 'test': f'../t/{n:02d}/',
        })
    return out

def units_usl():
    out = []
    for t in X['uslubiy-3d']:
        n = t['n']
        out.append({
            'n': n, 'block': 0, 'title': {'uz': t['title'], 'ru': U_RU[n - 1], 'en': U_EN[n - 1]}, 'free': t['free'],
            'minutes': t['minutes'], 'words': t['words'], 'figures': t['figures'], 'examples': 0,
            'idea': t['idea'], 'outcomes': [], 'keywords': [], 'sections': t['sections'], 'preview': t['preview'], 'amaliy': [],
            'videos': [], 'lab': {'title': '3D model va savollar', 'url': f'https://assistent007.github.io/3D/#ish-{n:02d}'},
            'sim': {'title': '3ds Max simulyatori', 'url': 'https://assistent007.github.io/3D/#max'}, 'audio': None, 'test': None,
        })
    return out

book_units = units_book()
catalog = {
    'version': 1, 'updated': '2026-12-05', 'currency': 'UZS',
    'books': [
        {
            'id': 'uch-olchovli', 'kind': 'qollanma',
            'title': {'uz': 'Uç ölçovli modellaştiriş texnologiyalari', 'ru': 'Технологии трёхмерного моделирования', 'en': '3D Modeling Technologies'},
            'kindLabel': {'uz': 'Öquv qöllanma', 'ru': 'Учебное пособие', 'en': 'Textbook'},
            'authors': ['F.M. Nuraliyev', 'E.Ş. Nazirova', 'S.N. Ibodullayev'],
            'org': {'uz': 'Muhammad al-Xorazmiy nomidagi TATU', 'ru': 'ТУИТ имени Мухаммада аль-Хорезми', 'en': 'Muhammad al-Khwarizmi TUIT'},
            'year': 2026, 'pages': 330, 'lang': 'uz', 'cover': 'assets/img/cover-uch.webp', 'accent': '#F59E1B',
            'about': {
                'uz': 'Uç ölçovli modellaştirişning nazariy asoslari va amaliy texnologiyalari: 3D grafika tarixi, fotogrammetriya, polygonal modellaştiriş, Bezier, spline va NURBS, teksturalaş, PBR materiallar, yoritiş, renderlaş, VR/AR va eksport. Har bir mavzu misollar, rasmlar, test va interaktiv laboratoriya bilan.',
                'ru': 'Теория и практика трёхмерного моделирования: история 3D-графики, фотограмметрия, полигональное моделирование, кривые Безье, сплайны и NURBS, текстурирование, PBR-материалы, освещение, рендеринг, VR/AR и экспорт. В каждой теме — примеры с решениями, рисунки, тесты и интерактивная лаборатория.',
                'en': 'The theory and practice of 3D modeling: the history of 3D graphics, photogrammetry, polygonal modeling, Bézier, spline and NURBS curves, texturing, PBR materials, lighting, rendering, VR/AR and export. Every topic comes with worked examples, figures, tests and an interactive lab.',
            },
            'stats': {'units': 21, 'figures': sum(u['figures'] for u in book_units), 'examples': sum(u['examples'] for u in book_units), 'tests': 105, 'terms': 236, 'videos': 15},
            'blocks': [{'n': b[0], 'color': b[1], 'hi': b[2], 'name': {'uz': b[3], 'ru': b[4], 'en': b[5]}} for b in BLOCKS],
            'units': book_units,
            'offers': ['ebook', 'full'],
        },
        {
            'id': 'uslubiy-3d', 'kind': 'uslubiy',
            'title': {'uz': '3D modellaştiriş texnologiyalari: amaliy maşğulotlar', 'ru': 'Технологии 3D-моделирования: практические занятия', 'en': '3D Modeling Technologies: practical lessons'},
            'kindLabel': {'uz': 'Uslubiy körsatma', 'ru': 'Методическое пособие', 'en': 'Lab manual'},
            'authors': ['F.M. Nuraliyev', 'S.N. Ibodullayev', 'N.B. Madetbayeva'],
            'org': {'uz': 'Muhammad al-Xorazmiy nomidagi TATU', 'ru': 'ТУИТ имени Мухаммада аль-Хорезми', 'en': 'Muhammad al-Khwarizmi TUIT'},
            'year': 2026, 'pages': 96, 'lang': 'uz', 'cover': None, 'accent': '#0C9488',
            'about': {
                'uz': 'Ön beşta amaliy iş Autodesk 3ds Max asosida: interfeys va primitivlardan polygonal modellaştiriş, splayn va NURBS, avatar, UV yoyiş, PBR materiallar, Arnold render va Unreal Engine uçun eksportgaça. Har bir işda QR orqali 3D model, savollar va 3ds Max simulyatori.',
                'ru': 'Пятнадцать практических работ в Autodesk 3ds Max: от интерфейса и примитивов до полигонального моделирования, сплайнов и NURBS, аватара, UV-развёртки, PBR-материалов, рендера Arnold и экспорта в Unreal Engine. К каждой работе — 3D-модель, вопросы и симулятор 3ds Max.',
                'en': 'Fifteen hands-on assignments in Autodesk 3ds Max: from the interface and primitives to polygonal modeling, splines and NURBS, an avatar, UV unwrapping, PBR materials, Arnold rendering and export to Unreal Engine. Each one links to a 3D model, questions and a 3ds Max simulator.',
            },
            'stats': {'units': 15, 'figures': sum(u['figures'] for u in units_usl()), 'examples': 0, 'tests': 0, 'terms': 0, 'videos': 0},
            'blocks': [], 'units': units_usl(), 'offers': ['ebook'],
        },
    ],
    'videos': [promo] + videos,
    'offers': {
        'uch-olchovli:ebook': {'price': 149000, 'includes': ['text']},
        'uch-olchovli:full': {'price': 449000, 'includes': ['text', 'video']},
        'uslubiy-3d:ebook': {'price': 99000, 'includes': ['text']},
    },
}
(PUB / 'data').mkdir(exist_ok=True)
json.dump(catalog, open(PUB / 'data/catalog.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('catalog', round((PUB / 'data/catalog.json').stat().st_size / 1024), 'KB;', catalog['books'][0]['stats'], catalog['books'][1]['stats'])
