#!/usr/bin/env python3
"""platforma/data/catalog.json ni yiğadi: kitoblar, bloklar, mavzular (3 tilda sarlavha), video darslar, tariflar."""
import json, re
from pathlib import Path
from PIL import Image

REPO = Path('/home/claude/expert'); PUB = REPO / 'platforma'
X = json.load(open('/home/claude/platforma_build/topics_extracted.json'))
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
    6: [('Tör oqimi va pollar', '6:38'), ('Silliq sirt siri', '7:50'), ('Toza tör: halqalar, böğimlar va xatolar', '6:45')],
}
FILES = {
    1: ['1-qism_Ekran_ortidagi_dunyo.mp4', '2-qism_Harakat_tili.mp4', '3-qism_Loyiha_yoli.mp4'],
    2: ['1-qism_Ilk_chiziqlar.mp4', '2-qism_Piksellardan_kinoga.mp4', '3-qism_GPUdan_neyron_3D.mp4'],
    3: ['1-qism_Bitta_obyekt_kop_til.mp4', '2-qism_Egri_chiziqlardan_algoritmgacha.mp4', '3-qism_Hajm_haykal_va_real_dunyo.mp4'],
    4: ['1-qism_Kamera_kozi_bilan.mp4', '2-qism_Yuzlab_suratdan_bitta_modelgacha.mp4', '3-qism_Suratga_olishdan_Blenderga.mp4'],
    5: ['1-qism_Choqqi_qirra_yoq.mp4', '2-qism_Xotiradagi_tor.mp4', '3-qism_Kubdan_taburetgacha.mp4'],
    6: ['1-qism_Tor_oqimi_va_pollar.mp4', '2-qism_Silliq_sirt_siri.mp4', '3-qism_Toza_tor_halqalar_bogimlar_va_xatolar.mp4'],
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
            'src': f'media/v/{vid}-v2.mp4' if free else None, 'vtt': f'media/v/{vid}.vtt' if free else None,
            'file': f'{k}-dars/{FILES[k][p - 1]}', 'vttFile': f'{k}-dars/{p}-qism.vtt',
        })
promo = {'id': 'promo', 'book': 'uch-olchovli', 'unit': 0, 'lesson': 0, 'part': 0, 'title': 'Kitob özini taniştiradi (3D reklama)', 'duration': 106,
         'poster': 'media/v/promo.webp', 'free': True, 'src': '../kitob/kitob.mp4', 'vtt': None}

# muqova
cov = Image.open('/home/claude/promo_dash/assets/cover.png').convert('RGB')
(PUB / 'assets' / 'img').mkdir(parents=True, exist_ok=True)
cov.resize((640, round(640 * cov.height / cov.width)), Image.LANCZOS).save(PUB / 'assets/img/cover-uch.webp', 'WEBP', quality=88)
Image.open('/home/claude/expert/kitob/poster.jpg').convert('RGB').resize((960, 540), Image.LANCZOS).save(PUB / 'media/v/promo.webp', 'WEBP', quality=80)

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
            'year': 2026, 'pages': 96, 'lang': 'uz', 'cover': 'assets/img/cover-u3d.webp', 'accent': '#0C9488',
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

# ---------------- Kompyuter grafikasi: uslubiy körsatma (UZ) va OpenGL laboratoriya işlari (RU)
G = json.load(open('/home/claude/platforma_build/guides_extracted.json'))
KG_RU = ['Введение и подготовка рабочей среды', 'Трёхмерные объекты из полигональных сеток и их преобразования', 'Изображения из сплайновых кривых и растровая заливка',
         'Трёхмерные объекты из сплайновых поверхностей', 'Отрезок, окружность и эллипс по алгоритму Брезенхэма', 'Удаление невидимых линий и поверхностей',
         'Закраска трёхмерных объектов', 'Рисование геометрических объектов в OpenGL', 'Материалы и освещение в OpenGL', 'Построение объектов в OpenGL и оптимизация программы',
         'Изображения на основе фрактальной графики', 'Визуализация движения в пространстве', 'Дизайн деталей машин', 'Моделирование зданий',
         'Ландшафтный дизайн и движение объектов', 'Сложные фрактальные изображения и L-системы']
KG_EN = ['Introduction and workspace setup', 'Building 3D objects from polygon meshes and transforming them', 'Drawing with spline curves and raster filling',
         '3D objects from spline surfaces', "Lines, circles and ellipses with Bresenham's algorithm", 'Hidden line and surface removal', 'Shading 3D objects',
         'Drawing geometric objects with OpenGL', 'Materials and lighting in OpenGL', 'Building objects in OpenGL and optimizing the program',
         'Shapes from fractal graphics', 'Visualizing motion in space', 'Designing machine parts', 'Modeling buildings', 'Landscape design and object motion',
         'Complex fractal images and L-systems']
OGL_UZ = ['Kiriş, işçi örin va topşiriş tartibi', 'OpenGLʼda geometrik obyektlarni çiziş va almaştiriş', 'Model-köriniş almaştirişlari, proyeksiyalar va yoruğlik manbalari',
          'Obyektlarga tekstura qoplaş va rasterlaşni boşqariş', 'Zinapoyasimonlikni yöqotiş, soyalar va közgu aksi', 'Ilovani taşkil etiş va OpenGL çaqiruvlarini optimallaştiriş',
          'Mustaqil iş: OpenGLʼda interaktiv uç ölçovli sahna', 'Öqituvçi rahbarligidagi mustaqil iş maşğulotlari']
OGL_EN = ['Introduction, setup and submission', 'Drawing and transforming geometric objects in OpenGL', 'Model-view transforms, projections and light sources',
          'Texture mapping and rasterization control', 'Anti-aliasing, shadows and mirror reflections', 'Structuring the app and optimizing OpenGL calls',
          'Independent work: an interactive 3D scene in OpenGL', 'Guided independent study sessions']
KG_SITE = 'https://masterpure-rgb.github.io/KG/'; OGL_SITE = 'https://masterpure-rgb.github.io/OpenGL/'
def g_units(key, tr, site, lang):
    out = []
    for u in G[key]:
        n = u['n']; title = u['title'] or {'kg-uslubiy': 'Kiriş va işçi muhitni tayyorlaş', 'opengl': 'Введение, рабочее место и порядок сдачи работ'}[key]
        if key == 'kg-uslubiy': t3 = {'uz': title, 'ru': KG_RU[n], 'en': KG_EN[n]}
        else: t3 = {'uz': OGL_UZ[n], 'ru': title, 'en': OGL_EN[n]}
        if key == 'kg-uslubiy':
            lab = {'title': 'Laboratoriya iş', 'url': f'{site}l/{n}/'} if n else {'title': 'Qumdon (Sandbox)', 'url': f'{site}sandbox/'}
            audio = {'title': 'Audio izoh', 'url': f'{site}e/{n}/'} if n else None
        else:
            lab = {'title': 'Лабораторная работа', 'url': f'{site}l/{n}/'} if 1 <= n <= 5 else {'title': 'СРС и СРСП', 'url': f'{site}srsp/'} if n == 7 else {'title': 'Песочница', 'url': f'{site}sandbox/'}
            audio = {'title': 'Объяснение темы', 'url': f'{site}e/{n}/'} if 1 <= n <= 5 else None
        out.append({'n': n, 'block': 0, 'title': t3, 'free': u['free'], 'minutes': u['minutes'], 'words': u['words'], 'figures': u['figures'], 'examples': 0,
                    'idea': u['idea'], 'outcomes': u['outcomes'], 'keywords': [], 'sections': u['sections'], 'preview': u['preview'], 'amaliy': [],
                    'videos': [], 'lab': lab, 'audioPage': audio, 'audio': None, 'test': None})
    return out
COURSE_KG = {'uz': 'Kompyuter grafikasi', 'ru': 'Компьютерная графика', 'en': 'Computer Graphics'}
COURSE_3D = {'uz': '3D modellaştiriş texnologiyalari', 'ru': 'Технологии 3D-моделирования', 'en': '3D Modeling Technologies'}
for b in catalog['books']: b['course'] = COURSE_3D
kg_units = g_units('kg-uslubiy', None, KG_SITE, 'uz'); ogl_units = g_units('opengl', None, OGL_SITE, 'ru')
ogl_units[6]['tag'] = {'uz': 'Mustaqil iş', 'ru': 'СРС', 'en': 'Independent work'}; ogl_units[7]['tag'] = {'uz': 'Rahbarlikdagi mustaqil iş', 'ru': 'СРСП', 'en': 'Guided study'}
catalog['books'] += [
    {'id': 'kg-uslubiy', 'kind': 'uslubiy', 'course': COURSE_KG,
     'title': {'uz': 'Kompyuter grafikasi: amaliy maşğulotlar uçun uslubiy körsatma', 'ru': 'Компьютерная графика: методические указания к практическим занятиям', 'en': 'Computer Graphics: practical lessons manual'},
     'kindLabel': {'uz': 'Uslubiy körsatma', 'ru': 'Методическое пособие', 'en': 'Lab manual'},
     'authors': ['F.M. Nuraliyev', 'S.N. Ibodullayev'], 'org': catalog['books'][0]['org'], 'year': 2026, 'pages': 88, 'lang': 'uz', 'cover': 'assets/img/cover-kg2.webp', 'accent': '#1F4FA3',
     'about': {'uz': 'Ön beşta amaliy iş C++ va OpenGL asosida: poligonal törlar va almaştirişlar, splayn egri çiziqlar va sirtlar, Brezenxeym algoritmlari, körinmas sirtlarni olib taşlaş, böyaş usullari, OpenGLʼda çiziş, yoritiş va optimallaştiriş, fraktallar va L-tizimlar. Har bir işda brauzerdagi laboratoriya va audio izoh bor.',
               'ru': 'Пятнадцать практических работ на C++ и OpenGL: полигональные сетки и преобразования, сплайновые кривые и поверхности, алгоритмы Брезенхэма, удаление невидимых поверхностей, закраска, рисование, освещение и оптимизация в OpenGL, фракталы и L-системы. К каждой работе — лаборатория в браузере и аудиообъяснение.',
               'en': "Fifteen practical assignments in C++ and OpenGL: polygon meshes and transforms, spline curves and surfaces, Bresenham's algorithms, hidden-surface removal, shading, drawing, lighting and optimization in OpenGL, fractals and L-systems. Each comes with an in-browser lab and an audio explanation."},
     'stats': {'units': 15, 'figures': 0, 'examples': 0, 'tests': 0, 'terms': 0, 'videos': 0}, 'blocks': [], 'units': kg_units, 'offers': ['ebook']},
    {'id': 'opengl', 'kind': 'uslubiy', 'unitKind': 'lab', 'course': COURSE_KG,
     'title': {'uz': 'Kompyuter grafikasi. 2-modul: OpenGL grafik kutubxonasi', 'ru': 'Компьютерная графика. Модуль 2: графическая библиотека OpenGL', 'en': 'Computer Graphics. Module 2: the OpenGL library'},
     'kindLabel': {'uz': 'Laboratoriya işlari (rus tilida)', 'ru': 'Методические указания к лабораторным работам', 'en': 'Lab manual (in Russian)'},
     'authors': ['F.M. Nuraliyev', 'S.N. Ibodullayev'], 'org': catalog['books'][0]['org'], 'year': 2026, 'pages': 78, 'lang': 'ru', 'cover': 'assets/img/cover-ogl.webp', 'accent': '#0E7C86',
     'about': {'uz': '«OpenGL grafik kutubxonasi» moduli böyiça beşta laboratoriya işi va mustaqil iş: primitivlar va almaştirişlar, proyeksiyalar va yoritiş, teksturalar, silliqlaş, soya va közgu aksi, çaqiruvlarni optimallaştiriş. Dasturlar brauzerda (C++/freeglut) yoki Visual Studioʼda yoziladi va tekşiriladi. Matn rus tilida.',
               'ru': 'Пять лабораторных работ и самостоятельная работа по модулю «Графическая библиотека OpenGL»: примитивы и преобразования, проекции и освещение, текстуры, сглаживание, тени и отражения, оптимизация вызовов. Программы пишутся и проверяются прямо в браузере (C++/freeglut) или в Visual Studio.',
               'en': 'Five labs and an independent project for the OpenGL module: primitives and transforms, projections and lighting, textures, anti-aliasing, shadows and reflections, optimizing calls. Programs are written and checked in the browser (C++/freeglut) or in Visual Studio. The text is in Russian.'},
     'stats': {'units': 7, 'figures': sum(u['figures'] for u in ogl_units), 'examples': 0, 'tests': 0, 'terms': 0, 'videos': 0}, 'blocks': [], 'units': ogl_units, 'offers': ['ebook']},
]
catalog['offers']['kg-uslubiy:ebook'] = {'price': 99000, 'includes': ['text']}
catalog['offers']['opengl:ebook'] = {'price': 99000, 'includes': ['text']}

# ---------------- «Hajmli televideniye texnologiyalari» (darslik) va «Golografiya va Furye optikasi asoslari» (öquv qöllanma)
import re as _re, html as _html
B = json.load(open('/home/claude/platforma_build/books_extracted.json'))
HTVT_RU = ['Аннотация и введение', 'Физические и теоретические основы объёмного (3D) телевидения', 'Классификация систем стереоскопического телевидения. Методы формирования изображений',
           'Очковые стереоскопические технологии', 'Основы автостереоскопического (безочкового) телевидения', 'Влияние стереоскопического телевидения на психофизиологию человека',
           'Фундаментальные основы голографического телевидения', 'Методы псевдоголографической визуализации', 'Наголовные дисплеи (HMD) и физиологические ограничения',
           'Технологии проекционных систем — I', 'Технологии проекционных систем — II', 'Волюметрические и динамические 3D-экраны', 'Электромеханические волюметрические дисплеи и система «DepthCube»',
           'Кодирование и передача сигналов объёмного телевидения', 'Формат 2D+Z: формирование и декодирование карт глубины, алгоритмы определения расстояния',
           'Конвертация 2D-изображений в 3D и перспективы объёмного телевидения']
HTVT_EN = ['Abstract and introduction', 'Physical and theoretical foundations of 3D television', 'Classification of stereoscopic TV systems. Image formation methods',
           'Glasses-based stereoscopic technologies', 'Fundamentals of autostereoscopic (glasses-free) television', 'How stereoscopic television affects human psychophysiology',
           'Fundamentals of holographic television', 'Pseudo-holographic visualization methods', 'Head-mounted displays (HMD) and physiological limits',
           'Projection system technology — I', 'Projection system technology — II', 'Volumetric and dynamic 3D screens', 'Electromechanical volumetric displays and the DepthCube system',
           'Coding and transmission of 3D television signals', 'The 2D+Z format: building and decoding depth maps, distance estimation algorithms',
           '2D-to-3D conversion and the outlook for 3D television']
GO_RU = ['Предисловие, введение, цели и задачи курса', 'Введение в голографию', 'Природа света', 'Интерференция света', 'Явления дифракции', 'Когерентность и поляризация',
         'Введение в фурье-оптику', 'Преобразование Фурье в оптических системах', 'Формирование изображения и разрешающая способность', 'Оптические фильтры и обработка изображений',
         'Линейные оптические системы', 'Понятия пространственной частоты', 'Дискретизация и цифровое представление изображений', 'Принципы записи голограмм', 'Восстановление голограмм',
         'Пропускающие и отражательные голограммы', 'Объёмные голограммы и дифракция Брэгга', 'Регистрирующие материалы для голографии', 'Введение в цифровую голографию',
         'Методы цифрового восстановления', 'Компьютерно-генерируемые голограммы (CGH)', 'Голографические дисплеи и системы расширенной реальности (XR)']
GO_EN = ['Preface, introduction, course aims', 'Introduction to holography', 'The nature of light', 'Interference of light', 'Diffraction phenomena', 'Coherence and polarization',
         'Introduction to Fourier optics', 'The Fourier transform in optical systems', 'Image formation and resolving power', 'Optical filters and image processing',
         'Linear optical systems', 'Spatial frequency concepts', 'Sampling and digital imaging', 'Principles of hologram recording', 'Hologram reconstruction',
         'Transmission and reflection holograms', 'Volume holograms and Bragg diffraction', 'Recording materials for holography', 'Introduction to digital holography',
         'Digital reconstruction methods', 'Computer-generated holograms (CGH)', 'Holographic displays and extended reality (XR) systems']
def sims(root):
    s = open(root + '/simulyatsiyalar.html', encoding='utf-8').read(); out = {}
    for href, inner in _re.findall(r'<a[^>]+href="(bob-\d+\.html#sim)"[^>]*>(.*?)</a>', s, flags=_re.S):
        m = _re.search(r'<div class="t">(.*?)</div>', inner, flags=_re.S)
        out[int(href[4:6])] = _html.unescape(_re.sub(r'<[^>]+>|\s+', ' ', m.group(1))).strip()
    return out
def b_units(key, ru, en, site, simt, intro_uz):
    out = []
    for u in B[key]:
        n = u['n']
        lab = {'title': simt.get(n, 'Simulyatsiya va topşiriqlar'), 'url': f'{site}bob-{n:02d}.html#sim'} if n else {'title': 'Barça simulyatsiyalar', 'url': f'{site}simulyatsiyalar.html'}
        out.append({'n': n, 'block': 0, 'title': {'uz': u['title'] or intro_uz, 'ru': ru[n], 'en': en[n]}, 'free': u['free'], 'minutes': u['minutes'], 'words': u['words'],
                    'figures': u['figures'], 'examples': 0, 'idea': u['idea'], 'outcomes': u['outcomes'], 'keywords': [], 'sections': u['sections'], 'preview': u['preview'], 'amaliy': [],
                    'videos': [], 'lab': lab, 'audioPage': None, 'audio': None, 'test': None})
    return out
HTVT_SITE = 'https://oybeknarzulloev.github.io/HTVT/'; GO_SITE = 'https://oybeknarzulloev.github.io/GO/'
hs = sims('/home/claude/oybeknarzulloev/htvt'); gs = sims('/home/claude/go'); assert len(hs) == 15 and len(gs) == 21, (len(hs), len(gs))
htvt_units = b_units('htvt', HTVT_RU, HTVT_EN, HTVT_SITE, hs, 'Annotatsiya va kiriş'); go_units = b_units('golografiya', GO_RU, GO_EN, GO_SITE, gs, 'Söz boşi, kiriş, fanning maqsadi va vazifalari')
catalog['books'] += [
    {'id': 'htvt', 'kind': 'darslik', 'unitKind': 'bob', 'course': {'uz': 'Hajmli televideniye texnologiyalari', 'ru': 'Технологии объёмного телевидения', 'en': '3D Television Technologies'},
     'title': {'uz': 'Hajmli televideniye texnologiyalari', 'ru': 'Технологии объёмного телевидения', 'en': '3D Television Technologies'},
     'kindLabel': {'uz': 'Darslik', 'ru': 'Учебник', 'en': 'Textbook'},
     'authors': ['O.M. Narzulloyev', 'I.A. Gavrilov', 'X.X. Nosirov'], 'org': catalog['books'][0]['org'], 'year': 2026, 'pages': None, 'lang': 'uz', 'cover': 'assets/img/cover-htvt.webp', 'accent': '#7A4CC2',
     'about': {'uz': 'Stereoskopik va avtostereoskopik televideniye, golografik va psevdogolografik tasvirlaş, boşga örnatiladigan displeylar, proyeksion va volumetrik tizimlar, hajmli video signallarini kodlaş standartlari (MVC, MV-HEVC, 3D-HEVC, MIV, V-PCC), çuqurlik xaritalari va 2D→3D konvertatsiya. Har bir bobda interaktiv simulyatsiya va baholanadigan topşiriqlar bor.',
               'ru': 'Стереоскопическое и автостереоскопическое телевидение, голографическая и псевдоголографическая визуализация, наголовные дисплеи, проекционные и волюметрические системы, стандарты кодирования объёмного видео (MVC, MV-HEVC, 3D-HEVC, MIV, V-PCC), карты глубины и конвертация 2D→3D. В каждой главе — интерактивная симуляция и оцениваемые задания. Текст на узбекском языке.',
               'en': 'Stereoscopic and autostereoscopic television, holographic and pseudo-holographic imaging, head-mounted displays, projection and volumetric systems, 3D video coding standards (MVC, MV-HEVC, 3D-HEVC, MIV, V-PCC), depth maps and 2D-to-3D conversion. Every chapter has an interactive simulation and graded tasks. The text is in Uzbek.'},
     'stats': {'units': 15, 'figures': sum(u['figures'] for u in htvt_units), 'examples': 0, 'tests': 0, 'terms': 0, 'videos': 0}, 'blocks': [], 'units': htvt_units, 'offers': ['ebook']},
    {'id': 'golografiya', 'kind': 'qollanma', 'unitKind': 'bob', 'course': {'uz': 'Golografiya va Furye optikasi', 'ru': 'Голография и фурье-оптика', 'en': 'Holography and Fourier Optics'},
     'title': {'uz': 'Golografiya va Furye optikasi asoslari', 'ru': 'Основы голографии и фурье-оптики', 'en': 'Fundamentals of Holography and Fourier Optics'},
     'kindLabel': {'uz': 'Öquv qöllanma', 'ru': 'Учебное пособие', 'en': 'Study guide'},
     'authors': ['O.M. Narzulloyev', 'F.M. Nuraliyev', 'I.Ş. Nabiyev', 'S.N. Ibodullayev', 'J.F. Aralov'], 'org': catalog['books'][0]['org'], 'year': 2026, 'pages': None, 'lang': 'uz', 'cover': 'assets/img/cover-go.webp', 'accent': '#C2410C',
     'about': {'uz': 'Yoruğlikning tölqin tabiati, interferensiya, difraksiya va kogerentlikdan Furye optikasi, çiziqli optik tizimlar va diskretlaşgaça; gologrammalarni yoziş va qayta tiklaş, hajmli gologrammalar, yozuv materiallari, raqamli golografiya, kompyuterda generatsiya qilingan gologrammalar va golografik displeylar. 21 bob, har birida interaktiv simulyatsiya va baholanadigan topşiriqlar.',
               'ru': 'От волновой природы света, интерференции, дифракции и когерентности до фурье-оптики, линейных оптических систем и дискретизации; запись и восстановление голограмм, объёмные голограммы, регистрирующие материалы, цифровая голография, компьютерно-генерируемые голограммы и голографические дисплеи. 21 глава, в каждой — интерактивная симуляция и оцениваемые задания. Текст на узбекском языке.',
               'en': 'From the wave nature of light, interference, diffraction and coherence to Fourier optics, linear optical systems and sampling; recording and reconstructing holograms, volume holograms, recording materials, digital holography, computer-generated holograms and holographic displays. 21 chapters, each with an interactive simulation and graded tasks. The text is in Uzbek.'},
     'stats': {'units': 21, 'figures': sum(u['figures'] for u in go_units), 'examples': 0, 'tests': 0, 'terms': 0, 'videos': 0}, 'blocks': [], 'units': go_units, 'offers': ['ebook']},
]
catalog['offers']['htvt:ebook'] = {'price': 189000, 'includes': ['text']}
catalog['offers']['golografiya:ebook'] = {'price': 149000, 'includes': ['text']}
(PUB / 'data').mkdir(exist_ok=True)
json.dump(catalog, open(PUB / 'data/catalog.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('catalog', round((PUB / 'data/catalog.json').stat().st_size / 1024), 'KB;', catalog['books'][0]['stats'], catalog['books'][1]['stats'])
