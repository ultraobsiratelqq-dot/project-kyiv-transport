# KYIV TRANSPORT SIMULATOR 2D — 0.5.1 Pre-Alpha: Stations & Urban Corrections

Yaroslivka Studios · База 0.5.0, коммит 2043d6f6137907400693e770c4bb49136d653cfa. До изменений сохранены резервная копия исходников и архив Git.

## Как играть

«Нова гра · М1» начинается на «Хрещатику». Для старого сохранения выберите продолжение. Колея 1 ведёт к «Вокзальній», колея 2 к «Хрещатику». Это временные пределы игрового движения. Нажмите на верхнюю схему, чтобы открыть полный список. Клавиша M открывает городскую карту. Выйдя на Вокзальну площу, для обратной поездки идите около 17 м на северо-восток к указателю «Вхід».

## Станции и ориентиры

Постоянный порядок М1 начинается с «Лісової» и заканчивается «Академмістечком». Открыты позиции 08–11. Остальные 14 отображаются с пометкой «Незабаром» и исключены из поездок. Пять составов М1, 31 состав М2. Переход на М3 закрыт.

| Станция | Сохранённые мотивы и изменения | Окружение |
|---|---|---|
| 08 Хрещатик | Светлые пилоны, цветная керамика, тёплые полосы орнамента и серо-бежевый пол | Прежний центр с ЦУМом и КМДА, 4 точки доступа, переход на Майдан |
| 09 Театральна | Плоские грани тёмного камня, бронзовые складки вместо красных полос, тонкие светлые вставки | 5 точек доступа, отдельные крыши Оперы и театра Леси Украинки |
| 10 Університет | Светлые бюсты в круглых нишах, тёплые каменные поверхности с геометрическими вставками | Павильон, собор с синими куполами, часть сада Фомина, 1 точка доступа |
| 11 Вокзальна | Светлый камень, скруглённые пилоны, медальоны, чередование серых плит и прямоугольные светильники | Ротонда метро, площадь, арочное остекление и часы центрального вокзала, такси, пассажиры с багажом, 1 выход и 1 отдельный вход |

Крыши и декор нарисованы средствами Canvas. Архитектура условная, вестибюли, лестницы, эскалаторы и коридор пересадки используют игровую планировку. Не все ракурсы входов и переходов удалось подтвердить фотографиями. Панорамы Google, Mapillary и KartaView не использовались.

## География

| Участок | Площадь контура, км² | Прирост, км² | Новые здания | Дорожные отрезки | Пешеходные отрезки |
|---|---:|---:|---:|---:|---:|
| Університет | 0,34843 | 0,33464 | 138 | 123 | 180 |
| Вокзальна | 0,34685 | 0,34685 | 79 | 75 | 144 |

Площадь по контурам, включая крыши, выросла с 36,64214 до 37,32362 км². Пересечение «Університету» с центром учтено один раз. Под Хрещатиком и Театральною территория повторно не создавалась. У вокзала отдельный контур в той же системе координат. Доступ из центра только на метро. Сетка чанков 250 м, навигации 2 м.

В базе 64 096 объектов против 62 771. Добавлены 1 329 записей, четыре прежних идентификатора обрезанных частей зелёных и жилых зон заменены при объединении границ. Сохранены все 10 412 прежних контуров зданий, всего 10 629. Новых дорожных названий восемь, из них семь улиц и Вокзальна площа. Добавлены Вокзальна, Старовокзальна, Скомороська, Симона Петлюри, Пирогова, Івана Франка и Михайла Коцюбинського. Продолжен бульвар Тараса Шевченка. Всего 362 названия дорог. Код служебного проезда C2 исключён из названий.

Старовокзальна вулиця видна в поиске и на карте. Доступного подхода к её короткому отрезку в текущем графе нет, поэтому для него доступен только просмотр. Не все дворы и ж/д территории проходимы. Наземный транспорт, поезда железной дороги и М3 не запускались.

## Проверки

Node.js и Canvas с игровым кодом, локальными чанками и имитацией DOM, Worker и Web Audio. Проверки в настоящем браузере, прослушивания динамиков и измерений на телефоне не было.

- Проверены 18 позиций схемы, оба направления движения М1 и М2, посадка на четырёх станциях М1, переход Хрещатик ↔ Майдан в обе стороны без повторной оплаты, маршрут от Героїв Дніпра до Університету. В диспетчерском тесте 2 526 событий, задержек блокировки не зарегистрировано.
- Проверены 122 двери, включая 110 на М2. На М1 действуют 10 двусторонних точек и две односторонние, то есть 11 выходов и 11 входов. Проверены 45 доступных помещений.
- С платформ через эскалатор и вестибюль пройдены маршруты до КМДА, театра Леси Украинки, собора и вокзала с возвращением на платформу. От выхода до выбранной точки на поверхности получено соответственно 245, 103, 339 и 219 м. На обратном пути мог выбираться другой вход. Проверялись точки пути и коллизии, взаимодействия запускались тестовым кодом.
- Проверены 36 маршрутов районов М2 и 14 442 позиции, максимум 10 одновременно загруженных элементов кэша. На схеме проверены названия дорог, отрисовка карты и мини-карты. Проверка полигонов не нашла обрезанных крыш, дубликатов или наложений больше 4 м².
- Проверены 44 WAV прибытия и следующей станции, соответствие ключей направлениям и приоритеты. Использованы прежние записи Piper uk_UA-lada-medium без изменения аудио и акустики. Сохранение 0.5.0 во время движения с Вокзальної восстановлено в составе 31 с курсом на Університет и целью Хрещатик. Нумерация здесь внутренняя, с нуля.
- Среднее время обновления и отрисовки платформы Вокзальної и перехода за 70 кадров при 1000×620 составило 18,35 и 7,03 мс. При 390×740 получено 7,81 и 2,68 мс. Возле четырёх выходов при 1000×620 за 35 кадров получено 6,88–9,45 мс в среднем. Это локальные замеры Canvas без браузерной компоновки. Реальные FPS на устройствах не установлены.

## Источники

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Полный перечень запросов в dist/osm/README.md. Производная база в dist/osm/data.zip.

- [Фрагмент 30.482,50.436,30.498,50.447](https://api.openstreetmap.org/api/0.6/map?bbox=30.482,50.436,30.498,50.447)

- [Фрагмент 30.498,50.438,30.504,50.448](https://api.openstreetmap.org/api/0.6/map?bbox=30.498,50.438,30.504,50.448)

- [Фрагмент 30.501,50.436,30.513,50.44](https://api.openstreetmap.org/api/0.6/map?bbox=30.501,50.436,30.513,50.44)

- [Сад Фомина](https://www.openstreetmap.org/relation/13422065)

### Просмотренные снимки Wikimedia Commons

Ссылки на оригиналы. В игру фотографии не включены. Снимок сада использован только как ориентир для растительности.

- Вокзальна · [1](<https://upload.wikimedia.org/wikipedia/commons/1/1f/Vokzalna_metro_station_Kiev_2010_01.jpg>) · [2](<https://upload.wikimedia.org/wikipedia/commons/0/08/Vokzalna_metro_station_Kiev_2010_02.jpg>) · [3](<https://upload.wikimedia.org/wikipedia/commons/6/66/Vokzalna_metro_station_Kiev_2010_05.jpg>) · [4](<https://upload.wikimedia.org/wikipedia/commons/8/8e/Vokzalna_metro_station_Kiev_2010_04.jpg>) · [5](<https://upload.wikimedia.org/wikipedia/commons/1/14/Vokzalna_metro_station_Kiev_2010_03.jpg>) · [6](<https://upload.wikimedia.org/wikipedia/commons/f/fb/Vokzalna_metro_station_Kiev_2010_06.jpg>) · [7](<https://upload.wikimedia.org/wikipedia/commons/3/3f/Vokzalna_metro_station_Kiev_2010_08.jpg>) · [8](<https://upload.wikimedia.org/wikipedia/commons/7/77/Vokzalna_metro_station_Kiev_2010_09.jpg>) · [9](<https://upload.wikimedia.org/wikipedia/commons/f/f3/Vokzalna_metro_station_in_Kyiv.jpg>) · [10](<https://upload.wikimedia.org/wikipedia/commons/4/4e/Vokzalna_metro_station_Kiev_2011_01.jpg>)
- Університет · [1](<https://upload.wikimedia.org/wikipedia/commons/1/18/Universytet_metro_station_Kiev_2010_01.jpg>) · [2](<https://upload.wikimedia.org/wikipedia/commons/f/f0/Universytet_metro_station_Kiev_2010_16.jpg>) · [3](<https://upload.wikimedia.org/wikipedia/commons/3/3b/Universytet_metro_station_Kiev_2010_07.jpg>) · [4](<https://upload.wikimedia.org/wikipedia/commons/1/12/%D0%A1%D1%82%D0%B0%D0%BD%D1%86%D1%96%D1%8F_%D0%9A%D0%B8%D1%97%D0%B2%D1%81%D1%8C%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BC%D0%B5%D1%82%D1%80%D0%BE_%D0%A3%D0%BD%D1%96%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%82%D0%B5%D1%82_%D0%B2%D0%B8%D0%B4_%D0%B7%D0%B7%D0%BE%D0%B2%D0%BD%D1%96_%D0%B7_%D0%B1%D0%BE%D0%BA%D1%83_%D0%B1%D1%83%D0%BB%D1%8C%D0%B2%D0%B0%D1%80%D1%83_%D0%A8%D0%B5%D0%B2%D1%87%D0%B5%D0%BD%D0%BA%D0%B0.jpg>) · [5](<https://upload.wikimedia.org/wikipedia/commons/3/30/Universytet_metro_station_Kiev_2010_Bogomolets.jpg>)
- Театральна · [1](<https://upload.wikimedia.org/wikipedia/commons/9/91/Teatralna_metro_station_Kiev_2010_01.jpg>) · [2](<https://upload.wikimedia.org/wikipedia/commons/a/a5/Teatralna_metro_station_Kiev_2010_02.jpg>) · [3](<https://upload.wikimedia.org/wikipedia/commons/1/1b/Teatralna_metro_station_Kiev_2014-11-07.jpg>) · [4](<https://upload.wikimedia.org/wikipedia/commons/5/5b/17-07-02-Metro_Kiew_RR74270.jpg>) · [5](<https://upload.wikimedia.org/wikipedia/commons/a/aa/Teatralna_metro_station_Kiev_2010_06.jpg>) · [6](<https://upload.wikimedia.org/wikipedia/commons/7/72/Entrance_to_Kyev_Metro_station_%288600787639%29.jpg>) · [7](<https://upload.wikimedia.org/wikipedia/commons/4/4d/Kiev_metro_ticket_barriers.jpeg>)
- Хрещатик · [1](<https://upload.wikimedia.org/wikipedia/commons/a/a8/Khreschatyk_metro_station_Kiev_2010_01.jpg>) · [2](<https://upload.wikimedia.org/wikipedia/commons/a/a5/Khreschatyk_metro_station_Kiev_2010_02.jpg>) · [3](<https://upload.wikimedia.org/wikipedia/commons/7/7c/Khreschatyk_metro_station_Kiev_2010_06.jpg>) · [4](<https://upload.wikimedia.org/wikipedia/commons/a/a4/Khreschatyk_metro_station_Kiev_2010_04.jpg>) · [5](<https://upload.wikimedia.org/wikipedia/commons/a/a3/Khreschatyk_metro_station_Kiev_2010_12.jpg>) · [6](<https://upload.wikimedia.org/wikipedia/commons/d/de/Khreschatyk_metro_station_Kiev_2011_01.jpg>) · [7](<https://upload.wikimedia.org/wikipedia/commons/4/41/Khreschatyk_metro_station_Kiev_2011_04.jpg>) · [8](<https://upload.wikimedia.org/wikipedia/commons/b/b1/SBL_KKL_Transfer_1_Kiev_2010_01.jpg>) · [9](<https://upload.wikimedia.org/wikipedia/commons/a/ac/SBL_KKL_Transfer_2_Kiev_2010_04.jpg>) · [10](<https://upload.wikimedia.org/wikipedia/commons/f/f5/SBL_KKL_Transfer_2_Kiev_2010_02.jpg>)
- Київ-Пасажирський · [1](<https://upload.wikimedia.org/wikipedia/commons/1/17/%D0%A1%D1%82%D0%B0%D0%BD%D1%86%D0%B8%D1%8F_%D0%9A%D0%B8%D0%B5%D0%B2-%D0%9F%D0%B0%D1%81%D1%81%D0%B0%D0%B6%D0%B8%D1%80%D1%81%D0%BA%D0%B8%D0%B9.jpg>) · [2](<https://upload.wikimedia.org/wikipedia/commons/a/a3/%D0%A6%D0%B5%D0%BD%D1%82%D1%80%D0%B0%D0%BB%D1%8C%D0%BD%D0%B8%D0%B9_%D0%B2%D0%BE%D0%BA%D0%B7%D0%B0%D0%BB.jpg>) · [3](<https://upload.wikimedia.org/wikipedia/commons/5/5d/%D0%92%D0%BE%D0%BA%D0%B7%D0%B0%D0%BB%D1%8C%D0%BD%D0%B0_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0_%28%D0%9A%D0%B8%D1%97%D0%B2%29.jpg>) · [4](<https://upload.wikimedia.org/wikipedia/commons/7/7d/%D0%92%D0%BE%D0%BA%D0%B7%D0%B0%D0%BB_%D0%B7%D0%B0%D0%BB%D1%96%D0%B7%D0%BD%D0%B8%D1%87%D0%BD%D0%B8%D0%B9._%D0%92%D0%B8%D0%B4_%D0%B7_%D0%B3%D0%BE%D1%82%D0%B5%D0%BB%D1%8E_%22%D0%95%D0%BA%D1%81%D0%BF%D1%80%D0%B5%D1%81%22.jpg>) · [5](<https://upload.wikimedia.org/wikipedia/commons/c/cc/%D0%9F%D1%80%D0%B8%D0%B2%D0%BE%D0%BA%D0%B7%D0%B0%D0%BB%D1%8C%D0%BD%D0%B0%D1%8F_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D1%8C%2C_%D0%9A%D0%B8%D0%B5%D0%B2_-_5.jpg>)
- Володимирський собор · [1](<https://upload.wikimedia.org/wikipedia/commons/a/a6/%D0%92%D0%B5%D0%BB%D0%B8%D1%87_%D0%92%D0%BE%D0%BB%D0%BE%D0%B4%D0%B8%D0%BC%D0%B8%D1%80%D1%81%D1%8C%D0%BA%D0%BE%D0%B3%D0%BE_%D1%81%D0%BE%D0%B1%D0%BE%D1%80%D1%83.jpg>)
- Національна опера · [1](<https://upload.wikimedia.org/wikipedia/commons/f/fe/Kiev_Opera_House_2012_01.JPG>)
- Сад Фомина · [1](<https://upload.wikimedia.org/wikipedia/commons/4/48/Fomin_Botanical_Garden_05.JPG>)
- Театр Леси Украинки · [1](<https://upload.wikimedia.org/wikipedia/commons/e/eb/%D0%91%D0%BE%D0%B3%D0%B4%D0%B0%D0%BD%D0%B0_%D0%A5%D0%BC%D0%B5%D0%BB%D1%8C%D0%BD%D0%B8%D1%86%D0%BA%D0%BE%D0%B3%D0%BE_5_%D0%B4%D1%80%D0%BE%D0%B1%D1%8C_15_%D0%9A%D0%B8%D0%B5%D0%B2_2012_01.JPG>)
