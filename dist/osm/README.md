# Київ · М1 і М2 · дані та імпортер

© OpenStreetMap contributors
https://www.openstreetmap.org/copyright

Похідна база даних доступна на умовах Open Database License (ODbL) 1.0.
https://opendatacommons.org/licenses/odbl/1-0/
Тексти окремих об'єктів бази даних підпадають під Database Contents License 1.0.
https://opendatacommons.org/licenses/dbcl/1-0/

Архів data.zip містить похідну базу даних без графіки. Завантаження відбувається з сервера гри. Вхідні дані отримано через API OpenStreetMap з таких ділянок (WGS84, захід, південь, схід, північ).

- https://api.openstreetmap.org/api/0.6/map?bbox=30.435,50.36,30.451,50.38
- https://api.openstreetmap.org/api/0.6/map?bbox=30.445,50.357,30.468,50.363
- https://api.openstreetmap.org/api/0.6/map?bbox=30.449,50.37,30.472,50.389
- https://api.openstreetmap.org/api/0.6/map?bbox=30.45,50.362,30.463,50.371
- https://api.openstreetmap.org/api/0.6/map?bbox=30.462,50.361,30.478,50.375
- https://api.openstreetmap.org/api/0.6/map?bbox=30.466,50.388,30.471,50.394
- https://api.openstreetmap.org/api/0.6/map?bbox=30.47,50.374,30.49,50.399
- https://api.openstreetmap.org/api/0.6/map?bbox=30.471,50.487,30.476,50.492
- https://api.openstreetmap.org/api/0.6/map?bbox=30.474,50.479,30.493,50.493
- https://api.openstreetmap.org/api/0.6/map?bbox=30.475,50.398,30.488,50.403
- https://api.openstreetmap.org/api/0.6/map?bbox=30.477,50.366,30.487,50.375
- https://api.openstreetmap.org/api/0.6/map?bbox=30.480,50.477,30.487,50.480
- https://api.openstreetmap.org/api/0.6/map?bbox=30.480,50.482,30.512,50.495
- https://api.openstreetmap.org/api/0.6/map?bbox=30.481,50.494,30.511,50.505
- https://api.openstreetmap.org/api/0.6/map?bbox=30.481,50.504,30.511,50.515
- https://api.openstreetmap.org/api/0.6/map?bbox=30.481,50.514,30.511,50.528
- https://api.openstreetmap.org/api/0.6/map?bbox=30.485,50.472,30.489,50.480
- https://api.openstreetmap.org/api/0.6/map?bbox=30.487,50.387,30.507,50.402
- https://api.openstreetmap.org/api/0.6/map?bbox=30.487,50.401,30.506,50.407
- https://api.openstreetmap.org/api/0.6/map?bbox=30.487,50.527,30.511,50.533
- https://api.openstreetmap.org/api/0.6/map?bbox=30.488,50.469,30.520,50.483
- https://api.openstreetmap.org/api/0.6/map?bbox=30.489,50.378,30.503,50.388
- https://api.openstreetmap.org/api/0.6/map?bbox=30.492,50.459,30.506,50.470
- https://api.openstreetmap.org/api/0.6/map?bbox=30.502,50.428,30.510,50.440
- https://api.openstreetmap.org/api/0.6/map?bbox=30.502,50.439,30.514,50.448
- https://api.openstreetmap.org/api/0.6/map?bbox=30.503,50.402,30.516,50.416
- https://api.openstreetmap.org/api/0.6/map?bbox=30.503,50.415,30.512,50.429
- https://api.openstreetmap.org/api/0.6/map?bbox=30.505,50.393,30.527,50.405
- https://api.openstreetmap.org/api/0.6/map?bbox=30.505,50.457,30.530,50.471
- https://api.openstreetmap.org/api/0.6/map?bbox=30.506,50.387,30.522,50.394
- https://api.openstreetmap.org/api/0.6/map?bbox=30.508,50.427,30.530,50.438
- https://api.openstreetmap.org/api/0.6/map?bbox=30.508,50.447,30.518,50.458
- https://api.openstreetmap.org/api/0.6/map?bbox=30.509,50.436,30.523,50.442
- https://api.openstreetmap.org/api/0.6/map?bbox=30.510,50.494,30.514,50.527
- https://api.openstreetmap.org/api/0.6/map?bbox=30.511,50.416,30.532,50.428
- https://api.openstreetmap.org/api/0.6/map?bbox=30.513,50.438,30.530,50.447
- https://api.openstreetmap.org/api/0.6/map?bbox=30.515,50.403,30.535,50.417
- https://api.openstreetmap.org/api/0.6/map?bbox=30.515,50.446,30.534,50.454
- https://api.openstreetmap.org/api/0.6/map?bbox=30.517,50.453,30.534,50.462
- https://api.openstreetmap.org/api/0.6/map?bbox=30.519,50.470,30.527,50.476
- https://api.openstreetmap.org/api/0.6/map?bbox=30.526,50.397,30.533,50.404
- https://api.openstreetmap.org/api/0.6/map?bbox=30.529,50.427,30.542,50.439
- https://api.openstreetmap.org/api/0.6/map?bbox=30.529,50.438,30.542,50.452
- https://api.openstreetmap.org/api/0.6/map?bbox=30.529,50.451,30.542,50.469
- https://api.openstreetmap.org/api/0.6/map?bbox=30.531,50.405,30.540,50.428

- https://api.openstreetmap.org/api/0.6/relation/1448682/full
- https://api.openstreetmap.org/api/0.6/relation/1652207/full

## Коридор М2

Збережіть відповіді як файли bbox.osm у каталозі source, використовуючи координати як назву файлу. Два повних відношення для меж парку Рильського та ВДНГ збережіть у тому ж каталозі як r1448682.osm та r1652207.osm. Сценарій об’єднує об’єкти за OSM ID. Каталог output має бути порожній.

```
python -m pip install osmium shapely pillow scipy
python importer.py source output
```

Контур гри задає outline. Поле bands містить допоміжні межі для побудови локальних графів. Дев’ятнадцять файлів network*.js мають перекриття. Поле top визначає північний край локальної маски. Останнє поле exits містить індекс станції М2 від нуля. У shops збережено OSM ID, індекс станції, категорію, назву, координати об’єкта та безпечної точки взаємодії. Години роботи і внутрішнє планування є ігровими. transit.json містить геометрію та доступні теги зупинок, контактної мережі, кругового руху та трамвайних колій. Пасажирський рух на поверхні не запускається.

## Імпорт окремого файлу

Потрібні Python 3.12, osmium, Shapely та Pillow. Файл імпортуйте в окремий порожній каталог.

```
python -m pip install osmium shapely pillow
python importer.py podil.osm output
python importer.py region.osm.pbf output_pbf
python importer.py region.geojson output_json "-662,-525,848,712.5"
```

Вхідні дані OSM XML і PBF мають містити вузли, шляхи та залежності відношень. У GeoJSON використовуйте FeatureCollection у WGS84 та властивості OSM у properties або properties.tags. Для GeoJSON зв'язок визначається через спільні вершини з урахуванням layer, tunnel, bridge. Геометричний перетин без спільної вершини не створює повороту. Для повної семантики обмежень потрібні OSM-відношення з via-вузлом. GeoJSON без цих відношень не містить обмежень руху.

## Структура

- index.js містить метадані, прив'язки, межі, перелік фрагментів і статистику.
- Файли X_Y.js містять виклик Podil.receive з ключем і масивом записів. Перші поля запису — тип, ідентифікатор, геометрія, назва. Полігони зберігають отвори. Зміщення вказані в метрах на схід і південь від 30.5150809 E, 50.4658354 N. Масштаб для відображення визначає KyivGeo.scale у geo.js. Не змінюйте початок координат для наступних районів.
- network.js містить вузли, ребра roads, paths, rails, обмеження поворотів, світлофори та маску пішохідної доступності з кроком 2 м. Ребро зберігає початок, кінець, номер шляху, напрямок і рівень. Напрямок 0 означає двосторонній рух. Маска стиснена парами значення і кількості повторів.
- Межі імпорту можна передати четвертим аргументом у метрах від єдиного початку. Геометрія на межі може повторюватись у сусідніх фрагментах. У грі дублікати усуваються за типом та ідентифікатором.
- Для нового району потрібно вказати прив'язки станцій, доступних закладів і переходи до старої стиснутої карти. Профіль Подолу використовує об'єкт 3359340193 як орієнтир кав'ярні й окремі точки виходу на вулицю. Ігрові двері розміщені на вільній ділянці поруч із входом.


Файли network-1.js і network-2.js охоплюють центр. Від network-3.js до network-11.js проходить південний відрізок. Поле left задає початкову координату X маски. Обрізання парків обмежує їх коридором імпорту. Дані transit.json містять також доступні теги виділених смуг. Входи без назви прив’язані за розташуванням у відповідному вузлі М2. Масив passages групує входи до переходів, closed містить закриті входи. Після OSM ID вказано координати джерела та місце взаємодії. Зв’язки в переходах і форма залів є ігровою реконструкцією.

## Мапа та пішохідна навігація М2

Покладіть atlas.py та districts.py поруч із importer.py. Для імпорту коридору потрібні Shapely 2, NumPy, SciPy, Pillow та osmium. У тих самих витягах OSM містяться обидва напрямки М2, відношення [3598362](https://www.openstreetmap.org/relation/3598362) та [3602959](https://www.openstreetmap.org/relation/3602959). Імпортер перевіряє порядок усіх 18 проєкцій станцій на кожній колії. Якщо геометрія відсутня, не публікуйте часткову збірку.

- atlas.js містить спрощені контури в метрах, проєкції колій, станції, пошуковий індекс і доступні підходи до пам’яток. Файл живить повну мапу та мінімапу. Номер будинку або назва не гарантують відкритого інтер’єру.
- walk.js завантажується на запит. Це кодована у Base64 маска, де крок дорівнює 2 м. Для кожного рядка спочатку записані початкова колонка і довжина. Далі йдуть 16-бітові слова little-endian. Старші 5 біт задають вартість руху, молодші 11 біт задають довжину серії. Нульова вартість забороняє рух.
- Точки входу можуть бути зсунуті від вузлів OSM до доступної ділянки біля фасаду. Властивості переходів та алгоритм вибору маршруту належать до ігрової моделі. Ці дані не призначено для навігації в реальному місті.
- Відтворюйте atlas.js, walk.js, index.js, файли мережі й усі фрагменти з того самого набору витягів. До data.zip входять файли JS бази даних, transit.json та ця довідка. Умови ODbL поширюються також на похідні дані для навігації.

## Повне міське покриття М2

Для базового покриття М2 використано 45 витягів і два відношення. Збережіть назви файлів bbox без зміни точності координат. districts.py об'єднує стару територію і зони навколо колій у спільній системі координат. Функція footprint приймає список наборів ідентифікаторів OSM. Перед додаванням наступної лінії перевірте джерела та межі витягів. Після об’єднання контурів повторно створіть спільні фрагменти та графи. Прямокутники bands не призначено для перевірки доступності гравцем.

За основу взято відступ 715 м з коригуванням за вулицями, ділянками, розв’язками, будинками й берегом. Ділянки residential, retail та industrial впливають на вигляд дворів і карту. Рослинність у дворах частково декоративна. Дані OSM не є гарантією фактичного доступу до приватних територій. Межі, колізії та підписи перевірено ігровими тестами. Файли network7.js та network6.js містять північні ділянки.

В архіві data.zip використовуються ті самі файли даних, що й у грі. Геометрію кварталів завантажуйте за списком keys у index.js. Навігаційну маску з walk.js не потрібно відкривати для перегляду карти.

## М1 · 0.5.1

Додайте до вхідного каталогу попередньої версії три витяги bbox та r13422065.osm для саду Фоміна.

- https://api.openstreetmap.org/api/0.6/map?bbox=30.482,50.436,30.498,50.447
- https://api.openstreetmap.org/api/0.6/map?bbox=30.498,50.438,30.504,50.448
- https://api.openstreetmap.org/api/0.6/map?bbox=30.501,50.436,30.513,50.44
- https://api.openstreetmap.org/api/0.6/relation/13422065/full

Університет приєднано до outline. Окремий район Вокзальної зберігається в islands. Обидві ділянки мають спільні координати, фрагменти по 250 м та сітку навігації 2 м. Поле redAccess містить ідентифікатор, координати OSM та найближчу доступну точку біля дверей. На Вокзальній вузол 1302493955 використовується для виходу, 1302493986 для входу.

## М1 · 0.5.2 Western Expansion

Для відтворення бази додайте до витягів 0.5.1 чотири локальні прямокутники та повний контур парку «Нивки» (r4178379.osm).

- https://api.openstreetmap.org/api/0.6/map?bbox=30.458,50.445,30.475,50.456
- https://api.openstreetmap.org/api/0.6/map?bbox=30.442,50.449,30.458,50.461
- https://api.openstreetmap.org/api/0.6/map?bbox=30.412,50.453,30.429,50.465
- https://api.openstreetmap.org/api/0.6/map?bbox=30.435,50.449,30.442,50.461
- https://api.openstreetmap.org/api/0.6/relation/4178379/full

Спільний імпортер доповнює islands трьома окремими контурами. Центри задані вузлами 3806396836, 3806407690 та 3806424761. Радіуси становлять 388, 355 та 358 м відповідно з поправкою на крайні будівлі, головний корпус КПІ та павільйон кіностудії. Вхід до КПІ та прохідна кіностудії прив’язані до вузлів 1491964471 та 2393060517. Індекси частин університетських територій призначаються після відбору ділянок у межах гри.

© OpenStreetMap contributors · Open Database License 1.0.

## М1 · Нивки — Академмістечко

Чотири окремі зони, 35 точок доступу. Залізниця біля Святошина є орієнтиром без руху поїздів.

- https://api.openstreetmap.org/api/0.6/map?bbox=30.395,50.452,30.412,50.463
- https://api.openstreetmap.org/api/0.6/map?bbox=30.376,50.452,30.395,50.463
- https://api.openstreetmap.org/api/0.6/map?bbox=30.356,50.450,30.375,50.461
- https://api.openstreetmap.org/api/0.6/map?bbox=30.346,50.459,30.364,50.470

## М1 · Арсенальна — Гідропарк

Три окремі зони, вісім точок доступу. Коридор мосту, колії та дамби не входять до площі пішохідних ділянок за їхніми межами. Використано контури берегів з відношень 66398 та 1601508 і залізничні шляхи 160683803, 160684852, 23250627, 160681152.

- https://api.openstreetmap.org/api/0.6/map?bbox=30.538,50.438,30.553,50.450
- https://api.openstreetmap.org/api/0.6/map?bbox=30.553,50.436,30.569,50.449
- https://api.openstreetmap.org/api/0.6/map?bbox=30.569,50.436,30.585,50.450

## М1 · Лівобережна — Лісова

Чотири локальні райони й 19 точок доступу. Русанівська протока та службові колії не входять до пішохідної зони. У полі east зберігається геометрія залізниці, доріг мосту, води та колій депо. Для повторного імпорту додайте до попередніх вивантажень такі фрагменти.

- https://api.openstreetmap.org/api/0.6/map?bbox=30.580,50.445,30.591,50.456
- https://api.openstreetmap.org/api/0.6/map?bbox=30.591,50.446,30.607,50.457
- https://api.openstreetmap.org/api/0.6/map?bbox=30.607,50.449,30.622,50.461
- https://api.openstreetmap.org/api/0.6/map?bbox=30.622,50.449,30.640,50.463
- https://api.openstreetmap.org/api/0.6/map?bbox=30.640,50.453,30.652,50.464
- https://api.openstreetmap.org/api/0.6/map?bbox=30.652,50.459,30.667,50.470
- https://api.openstreetmap.org/api/0.6/map?bbox=30.636,50.460,30.655,50.472
- https://api.openstreetmap.org/api/0.6/map?bbox=30.604,50.459,30.624,50.466

## 0.5.7 · Західний коридор М1

© OpenStreetMap contributors · ODbL 1.0. Фрагменти з API доповнюють попередні локальні витяги. Файли з назвою west не замінюють геометрію районів. Запустіть importer.py для спільного каталогу з усіма файлами bbox.osm. У western.json порядок записів збережений для сумісності ключів інтер’єрів. Ідентифікатори building, door та poi посилаються на контури, входи й заклади OSM. Якщо poi дорівнює building, дані взято з контуру. Позиція на вулиці обирається на доступній стороні в межах 10 м. Плани поверхів і години роботи умовні.
- https://api.openstreetmap.org/api/0.6/map?bbox=30.341,50.454,30.357,50.464
- https://api.openstreetmap.org/api/0.6/map?bbox=30.341,50.464,30.358,50.474
- https://api.openstreetmap.org/api/0.6/map?bbox=30.358,50.461,30.375,50.474
- https://api.openstreetmap.org/api/0.6/map?bbox=30.349,50.447,30.366,50.455
- https://api.openstreetmap.org/api/0.6/map?bbox=30.366,50.447,30.382,50.454
- https://api.openstreetmap.org/api/0.6/map?bbox=30.373,50.454,30.387,50.466
- https://api.openstreetmap.org/api/0.6/map?bbox=30.382,50.448,30.402,50.454
- https://api.openstreetmap.org/api/0.6/map?bbox=30.386,50.462,30.407,50.468
- https://api.openstreetmap.org/api/0.6/map?bbox=30.402,50.448,30.421,50.454
- https://api.openstreetmap.org/api/0.6/map?bbox=30.407,50.462,30.426,50.468
- https://api.openstreetmap.org/api/0.6/map?bbox=30.421,50.447,30.437,50.456
- https://api.openstreetmap.org/api/0.6/map?bbox=30.426,50.456,30.442,50.467
- https://api.openstreetmap.org/api/0.6/map?bbox=30.437,50.444,30.452,50.451
- https://api.openstreetmap.org/api/0.6/map?bbox=30.441,50.460,30.460,50.465
- https://api.openstreetmap.org/api/0.6/map?bbox=30.452,50.442,30.466,50.450
- https://api.openstreetmap.org/api/0.6/map?bbox=30.457,50.455,30.475,50.462
- https://api.openstreetmap.org/api/0.6/map?bbox=30.466,50.442,30.480,50.452
- https://api.openstreetmap.org/api/0.6/map?bbox=30.474,50.452,30.480,50.460
- https://api.openstreetmap.org/api/0.6/map?bbox=30.378,50.464,30.385,50.470

## 0.5.8 · центральна ділянка
© OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright
База data.zip містить також central.json з прив’язками до будівель і входів. Для Kyiv Food Market використано найближчу пішохідну точку на шляху 579466886. Схеми інтер’єрів умовні. Додаткові запити до API разом з попередніми фрагментами карти
- https://api.openstreetmap.org/api/0.6/map?bbox=30.466,50.434,30.482,50.442
- https://api.openstreetmap.org/api/0.6/map?bbox=30.480,50.442,30.482,50.454
- https://api.openstreetmap.org/api/0.6/map?bbox=30.482,50.433,30.498,50.436
- https://api.openstreetmap.org/api/0.6/map?bbox=30.482,50.447,30.496,50.455
- https://api.openstreetmap.org/api/0.6/map?bbox=30.496,50.447,30.508,50.454
- https://api.openstreetmap.org/api/0.6/map?bbox=30.498,50.434,30.503,50.438
- https://api.openstreetmap.org/api/0.6/map?bbox=30.541,50.450,30.555,50.453
- https://api.openstreetmap.org/api/0.6/map?bbox=30.542,50.435,30.554,50.438

## 0.5.9 · східна ділянка
© OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright
База data.zip також містить eastern.json. Поле approach позначає пішохідний шлях біля фасаду замість непідтвердженого входу. Приміщення умовні. Ключі об’єктів OSM збережені. Берегова лінія відтворена за сегментами відношень 66398, 1601508 та 1601510. На Венеційському мосту 32488744 вода відокремлена від проходу. Додаткові фрагменти API для імпорту
- https://api.openstreetmap.org/api/0.6/map?bbox=30.552,50.449,30.569,50.456
- https://api.openstreetmap.org/api/0.6/map?bbox=30.569,50.450,30.580,50.458
- https://api.openstreetmap.org/api/0.6/map?bbox=30.580,50.436,30.591,50.445
- https://api.openstreetmap.org/api/0.6/map?bbox=30.591,50.440,30.607,50.446
- https://api.openstreetmap.org/api/0.6/map?bbox=30.591,50.457,30.604,50.461
- https://api.openstreetmap.org/api/0.6/map?bbox=30.607,50.442,30.622,50.449
- https://api.openstreetmap.org/api/0.6/map?bbox=30.622,50.463,30.636,50.468
- https://api.openstreetmap.org/api/0.6/map?bbox=30.640,50.449,30.652,50.453
- https://api.openstreetmap.org/api/0.6/map?bbox=30.652,50.454,30.667,50.459
- https://api.openstreetmap.org/api/0.6/map?bbox=30.667,50.454,30.670,50.470
- https://api.openstreetmap.org/api/0.6/map?bbox=30.624,50.443,30.640,50.449
- https://api.openstreetmap.org/api/0.6/map?bbox=30.620,50.437,30.636,50.443
- https://api.openstreetmap.org/api/0.6/map?bbox=30.618,50.428,30.636,50.437
- https://api.openstreetmap.org/api/0.6/map?bbox=30.608,50.431,30.618,50.442
- https://api.openstreetmap.org/api/0.6/map?bbox=30.618,50.443,30.624,50.449
- https://api.openstreetmap.org/api/0.6/map?bbox=30.636,50.431,30.644,50.443
- https://api.openstreetmap.org/api/0.6/map?bbox=30.591,50.435,30.608,50.440
- https://api.openstreetmap.org/api/0.6/map?bbox=30.604,50.457,30.607,50.459
- https://api.openstreetmap.org/api/0.6/map?bbox=30.636,50.464,30.652,50.470
- https://api.openstreetmap.org/api/0.6/map?bbox=30.580,50.456,30.591,50.458
- https://api.openstreetmap.org/api/0.6/map?bbox=30.553,50.432,30.565,50.436
- https://api.openstreetmap.org/api/0.6/map?bbox=30.618,50.442,30.624,50.443
- https://api.openstreetmap.org/api/0.6/map?bbox=30.624,50.468,30.636,50.472
- https://api.openstreetmap.org/api/0.6/map?bbox=30.652,50.470,30.670,50.474
- https://api.openstreetmap.org/api/0.6/map?bbox=30.608,50.442,30.618,50.446
- https://api.openstreetmap.org/api/0.6/map?bbox=30.618,50.437,30.620,50.442

Пішохідна смуга мосту Метро проходить уздовж OSM 418131087,
Русанівського метромосту — 43202195, Венеційського мосту — 32488744.
Ширина ігрової смуги є наближенням. Дані не є рекомендацією щодо реального проходу.
