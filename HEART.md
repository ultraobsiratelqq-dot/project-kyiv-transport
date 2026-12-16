# Kyiv Transport Simulator 2D · 0.4.8 Pre-Alpha
## Heart of Kyiv · Yaroslivka Studios

В меню справки выберите «Майдан Незалежності · Центр». Для общего вида площади выберите «Масштаб центру» 24%, для деталей 70% или 100%. Клавиша E и экранная кнопка действия работают у дверей и лестниц. Вход в переход на Майдане проходит через Globus. В часы работы спуск расположен на первом этаже. После закрытия доступен сам переход. У «Площі Українських Героїв» к переходу ведёт указатель справа в вестибюле.

### Реализовано

- Расширен существующий импорт от Подола через Поштову площу и Володимирський узвіз к Європейській площі, вдоль всего Хрещатика через Майдан до Бессарабської площі и далее до Площі Українських Героїв. Сохранены Оболонь, Подол и масштаб 16 игровых единиц на метр. Стандартная ширина полосы рассчитана из 3,35 м. Южнее центра остаётся прежняя сжатая география, к ней ведёт пешеходная связка.
- На Поштовій площади выделены нижняя станция фуникулёра, линия подъёма, речной вокзал, набережная и Днепр. У Європейської площади собственные рисунки получили Український дім, готель «Дніпро» и филармония.
- На Майдане изображены обе стороны площади, фонтаны, стёкла Globus, монумент со скульптурой, Лядські ворота, готель «Україна», Головпоштамт и Будинок профспілок. Рисунок мощения, тени и подсветка выполнены средствами Canvas.
- Для Хрещатика и Бессарабки добавлены КМДА, ЦУМ, два крыла Пасажа, телерадиоцентр на Хрещатику, 26 и крытый рынок. Использованы оригинальные рисунки по контурам OSM. У рядовых домов сохранены процедурные фасады. Вдоль проспекта расставлены каштаны, дополнены витрины, огни и уличное оборудование.
- Добавлено 13 входов в помещения. Это две линии Globus, ЦУМ, Бессарабський ринок, три кафе, две точки быстрого питания, две аптеки и два книжных магазина. В торговых центрах по три игровых этажа с лестницами, лифтом и эскалаторами. В трёх подземных переходах 11 точек доступа, пешеходы, освещение, вывески и отдельная акустика. Киоски в галереях декоративны.
- В центре повышена плотность автомобильного и пешеходного движения. Используются направленные рёбра OSM, ограничения поворотов, сигналы и игровое время суток. Звуки воды и близких шагов привязаны к положению слушателя. Действует только М2. Четыре маркера входов М1 закрыты. Связи М2 с М1 и М3 остаются справочными. Наземные маршруты не запущены. Модели поездов и украинские аудиозаписи сохранены.

### Проверка

Пройдены все семь сценариев tests/*.cjs на Node.js с @napi-rs/canvas. Для воспроизведения запустите каждый файл командой node из корня проекта с доступным модулем @napi-rs/canvas.

- Загружены платформы и вестибюли всех 18 станций. Проверены расписание, пассажиры и события объявлений. Проверены входы с улицы для 63 точек М2, из них 19 новых на трёх центральных станциях. Проверены 26 входов в заведения из массива OSM по всей карте, смена этажей, спуски в переходы, выход через другую лестницу, закрытая М1 и ночной доступ на Майдане.
- Проверены названия основных улиц и наличие 20 геометрий знаковых объектов. Пройдены пешие маршруты в обоих направлениях от «Героїв Дніпра» до Контрактовой площади и оттуда до «Площі Українських Героїв». Проверено продолжение пути через южную границу. С обоих концов дорожного графа доступны участки улиц в радиусе 60 м от опорных выходов каждой из девяти станций. У последней станции ближайшая полоса служит для выезда из южной части за границей импорта. Для обратного направления используется соседняя полоса.
- На карте 373 графических фрагмента и девять перекрывающихся частей графа. Во время проверок в памяти оставались до девяти фрагментов и одна часть графа. На Майдане при масштабе 70% среднее время обновления и рисования за 30 кадров с прогретым кэшем в отдельном запуске составило 7,65 мс днём и 7,08 мс ночью при 390×740, 10,13 и 15,06 мс при 1000×620. При первом рисовании у центральных станций в общем прогоне измерено 107–157 мс. Возможны рывки при загрузке и смене масштаба.
- Дневные и ночные кадры просмотрены. Проверено изменение стереопанорамы фонтана при смене стороны и переходе внутрь. Тест использует имитацию Web Audio. Предпросмотр Sites завершился по тайм-ауту. Реальное звучание, браузерный интерфейс, сенсорное управление и частота кадров на физических устройствах не проверены.

### Точность и источники

Контуры и точки получены через API OpenStreetMap. [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). В dist/osm/README.md перечислены все 11 выборок, включая четыре для центра. [Производная база данных](https://kyiv-transport-2d.yaroslivka.chatgpt.site/osm/data.zip) доступна также из меню игры. Архив базы проверен на целостность.

Снимки Wikimedia Commons разных лет использованы для сравнения формы, цвета и окружения. На них видны, например, остекление над площадью, арка фуникулёра, надстройка вокзала и протяжённая кровля рынка. Google Street View не использовался. Снимки в игру не включены. Не все крыши, фасады и входы видны со всех сторон. Высоты, рельеф, положение фонарей и деревьев, рисунки фасадов и ночное освещение переданы приблизительно. Точки взаимодействия местами сдвинуты к свободным площадкам. Интерьеры, этажность торговых зон, часы работы и связи лестниц реконструированы для игры. Точная схема проходов, актуальное состояние объектов и доступность в реальном городе не подтверждены. Оценку узнаваемости жителями Киева ещё предстоит получить.

### Просмотренные фотографии
- [Український дім 8.jpg](<https://upload.wikimedia.org/wikipedia/commons/d/d6/%D0%A3%D0%BA%D1%80%D0%B0%D1%97%D0%BD%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D0%B4%D1%96%D0%BC_8.jpg>)
- [Европейская площадь Киев 2012 01.JPG](<https://upload.wikimedia.org/wikipedia/commons/5/5b/%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B5%D0%B9%D1%81%D0%BA%D0%B0%D1%8F_%D0%BF%D0%BB%D0%BE%D1%89%D0%B0%D0%B4%D1%8C_%D0%9A%D0%B8%D0%B5%D0%B2_2012_01.JPG>)
- [Kiev Philharmony.jpg](<https://upload.wikimedia.org/wikipedia/commons/9/93/Kiev_Philharmony.jpg>)
- [Kyiv - Radio entrance.jpg](<https://upload.wikimedia.org/wikipedia/commons/f/fd/Kyiv_-_Radio_entrance.jpg>)
- [17-07-02-Maidan Nezalezhnosti RR74346.jpg](<https://upload.wikimedia.org/wikipedia/commons/b/b8/17-07-02-Maidan_Nezalezhnosti_RR74346.jpg>)
- [Kiev Maidan Nezalezhnosti (25491002107).jpg](<https://upload.wikimedia.org/wikipedia/commons/0/00/Kiev_Maidan_Nezalezhnosti_%2825491002107%29.jpg>)
- [Maidan Nezalezhnosti3.jpg](<https://upload.wikimedia.org/wikipedia/commons/7/7a/Maidan_Nezalezhnosti3.jpg>)
- [Maidan Nezalezhnosti 20190505-3.jpg](<https://upload.wikimedia.org/wikipedia/commons/7/7c/Maidan_Nezalezhnosti_20190505-3.jpg>)
- [17-07-02-Maidan Nezalezhnosti RR74348.jpg](<https://upload.wikimedia.org/wikipedia/commons/e/e9/17-07-02-Maidan_Nezalezhnosti_RR74348.jpg>)
- [17-07-02-Maidan Nezalezhnosti RR74361.jpg](<https://upload.wikimedia.org/wikipedia/commons/1/11/17-07-02-Maidan_Nezalezhnosti_RR74361.jpg>)
- [17-07-02-Maidan Nezalezhnosti RR74423.jpg](<https://upload.wikimedia.org/wikipedia/commons/4/4b/17-07-02-Maidan_Nezalezhnosti_RR74423.jpg>)
- [ЦУМ Kyiv.jpg](<https://upload.wikimedia.org/wikipedia/commons/9/9f/%D0%A6%D0%A3%D0%9C_Kyiv.jpg>)
- [Kiev's Independence Square.jpg](<https://upload.wikimedia.org/wikipedia/commons/d/d4/Kiev%27s_Independence_Square.jpg>)
- [Вулиця Хрещатик, 36. Місто Київ.JPG](<https://upload.wikimedia.org/wikipedia/commons/9/9b/%D0%92%D1%83%D0%BB%D0%B8%D1%86%D1%8F_%D0%A5%D1%80%D0%B5%D1%89%D0%B0%D1%82%D0%B8%D0%BA%2C_36._%D0%9C%D1%96%D1%81%D1%82%D0%BE_%D0%9A%D0%B8%D1%97%D0%B2.JPG>)
- [National Philharmonic of Ukraine, Kyiv.jpg](<https://upload.wikimedia.org/wikipedia/commons/a/a5/National_Philharmonic_of_Ukraine%2C_Kyiv.jpg>)
- [2948279 Киевский фуникулер.jpg](<https://upload.wikimedia.org/wikipedia/commons/7/7f/2948279_%D0%9A%D0%B8%D0%B5%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D1%84%D1%83%D0%BD%D0%B8%D0%BA%D1%83%D0%BB%D0%B5%D1%80.jpg>)
- [Київський фунікулер 1.jpg](<https://upload.wikimedia.org/wikipedia/commons/4/48/%D0%9A%D0%B8%D1%97%D0%B2%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D1%84%D1%83%D0%BD%D1%96%D0%BA%D1%83%D0%BB%D0%B5%D1%80_1.jpg>)
- [Фунікулер 1.JPG](<https://upload.wikimedia.org/wikipedia/commons/7/73/%D0%A4%D1%83%D0%BD%D1%96%D0%BA%D1%83%D0%BB%D0%B5%D1%80_1.JPG>)
- [Киевский фуникулёр.JPG](<https://upload.wikimedia.org/wikipedia/commons/b/b5/%D0%9A%D0%B8%D0%B5%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D1%84%D1%83%D0%BD%D0%B8%D0%BA%D1%83%D0%BB%D1%91%D1%80.JPG>)
- [Poshtova Square 2021.jpg](<https://upload.wikimedia.org/wikipedia/commons/3/3d/Poshtova_Square_2021.jpg>)
- [Poshtova Square Podil.jpg](<https://upload.wikimedia.org/wikipedia/commons/7/7f/Poshtova_Square_Podil.jpg>)
- [Kyiv, Bessarabskiy market (3).jpg](<https://upload.wikimedia.org/wikipedia/commons/8/81/Kyiv%2C_Bessarabskiy_market_%283%29.jpg>)
- [ArenaCity.jpg](<https://upload.wikimedia.org/wikipedia/commons/1/11/ArenaCity.jpg>)
- [Хрещатик вул., 15 IMG 5544.jpg](<https://upload.wikimedia.org/wikipedia/commons/a/a9/%D0%A5%D1%80%D0%B5%D1%89%D0%B0%D1%82%D0%B8%D0%BA_%D0%B2%D1%83%D0%BB.%2C_15_IMG_5544.jpg>)
- [P1320899 вул. Хрещатик, 20-22.jpg](<https://upload.wikimedia.org/wikipedia/commons/b/b3/P1320899_%D0%B2%D1%83%D0%BB._%D0%A5%D1%80%D0%B5%D1%89%D0%B0%D1%82%D0%B8%D0%BA%2C_20-22.jpg>)
- [Khreshchatyk St (8600735613).jpg](<https://upload.wikimedia.org/wikipedia/commons/3/32/Khreshchatyk_St_%288600735613%29.jpg>)
- [Київ, пл. Поштова 3, Річковий вокзал.jpg](<https://upload.wikimedia.org/wikipedia/commons/4/48/%D0%9A%D0%B8%D1%97%D0%B2%2C_%D0%BF%D0%BB._%D0%9F%D0%BE%D1%88%D1%82%D0%BE%D0%B2%D0%B0_3%2C_%D0%A0%D1%96%D1%87%D0%BA%D0%BE%D0%B2%D0%B8%D0%B9_%D0%B2%D0%BE%D0%BA%D0%B7%D0%B0%D0%BB.jpg>)
- [Київський річковий вокзал.jpg](<https://upload.wikimedia.org/wikipedia/commons/4/45/%D0%9A%D0%B8%D1%97%D0%B2%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D1%80%D1%96%D1%87%D0%BA%D0%BE%D0%B2%D0%B8%D0%B9_%D0%B2%D0%BE%D0%BA%D0%B7%D0%B0%D0%BB.jpg>)
- [Hotel Ukraine, Kyiv, May 6, 2025.jpg](<https://upload.wikimedia.org/wikipedia/commons/f/f5/Hotel_Ukraine%2C_Kyiv%2C_May_6%2C_2025.jpg>)
- [Kijów, Kiev, "Maidan". - panoramio (1).jpg](<https://upload.wikimedia.org/wikipedia/commons/4/49/Kij%C3%B3w%2C_Kiev%2C_%22Maidan%22._-_panoramio_%281%29.jpg>)
- [Лядські ворота 04.jpg](<https://upload.wikimedia.org/wikipedia/commons/e/ed/%D0%9B%D1%8F%D0%B4%D1%81%D1%8C%D0%BA%D1%96_%D0%B2%D0%BE%D1%80%D0%BE%D1%82%D0%B0_04.jpg>)
- [Khreshchatyk 26 construction.jpg](<https://upload.wikimedia.org/wikipedia/commons/c/c5/Khreshchatyk_26_construction.jpg>)
- [Maidan at night.JPG](<https://upload.wikimedia.org/wikipedia/commons/8/88/Maidan_at_night.JPG>)
- [Kyiv mainsquare.jpg](<https://upload.wikimedia.org/wikipedia/commons/9/9b/Kyiv_mainsquare.jpg>)
- [Вулиця Хрещатик травнева.JPG](<https://upload.wikimedia.org/wikipedia/commons/4/4f/%D0%92%D1%83%D0%BB%D0%B8%D1%86%D1%8F_%D0%A5%D1%80%D0%B5%D1%89%D0%B0%D1%82%D0%B8%D0%BA_%D1%82%D1%80%D0%B0%D0%B2%D0%BD%D0%B5%D0%B2%D0%B0.JPG>)
- [Крещатик 38 дробь 2 Киев 2012 01.JPG](<https://upload.wikimedia.org/wikipedia/commons/e/e6/%D0%9A%D1%80%D0%B5%D1%89%D0%B0%D1%82%D0%B8%D0%BA_38_%D0%B4%D1%80%D0%BE%D0%B1%D1%8C_2_%D0%9A%D0%B8%D0%B5%D0%B2_2012_01.JPG>)
