// Каталог афіш. Додайте запис із власним ключем, а ключ — у потрібні масиви campaigns.
// Для власного плаката вкажіть image: "ads/my-poster.webp" (локальний шлях, формат 2:1).
// Без зображення афіша малюється з title, kicker, detail, colors і motif.
// Поле description відображається при відкритті. Файл працює також через file://.
const posters={
 godot:{title:'KYIV TRANSPORT',detail:'SIMULATOR',kicker:'ІГРОВИЙ АРХІВ    /    GODOT',description:'Оригінальний Kyiv Transport Simulator на Godot. Перший маршрут між Контрактовою площею і станцією Тараса Шевченка — поїздка від першої особи.',colors:['#082957','#38c5fb','#ffd345'],motif:'train'},
 resonance:{title:'РЕЗОНАНС',detail:'Симулятор наставника',kicker:'МУЗИЧНА ГРА    /    YAROSLIVKA',description:'«Резонанс — симулятор наставника». Сліпі прослуховування, власна команда, репетиції та фінал у прямому ефірі.',colors:['#301655','#fc6688','#ffcb80'],motif:'wave'},
 creep:{title:'Creep',detail:'Yaroslivka  /  вокал',kicker:'КАВЕР     •     RADIOHEAD',description:'Creep — вокальний кавер Yaroslivka. Афіша з музичного архіву.',colors:['#180f22','#be224b','#ffd3bf'],motif:'vinyl'},
 choir:{title:'ХОР',detail:'Вечір a cappella',kicker:'КОНЦЕРТ    /    КИЇВ',description:'Хоровий концерт. Від першого подиху до останнього акорду — музика без інструментів.',colors:['#103c46','#4db3a3','#f4e3a8'],motif:'choir'},
 liceo:{title:'Liceo',detail:'Musicale',kicker:'RAVENNA     /     MUSICA',description:'Liceo Musicale. Фортепіано в класі, партитури в рюкзаку й голоси в коридорах.',colors:['#702b29','#ef8041','#ffeab7'],motif:'keys'},
 vocal:{title:'ГОЛОС',detail:'Вокальна студія',kicker:'ЗАНЯТТЯ    /    ВОКАЛ',description:'Спробуй заспівати улюблену пісню. Дихання, дикція та робота з мікрофоном.',colors:['#092a46','#2678db','#b6efc1'],motif:'mic'},
 school:{title:'МУЗИКА',detail:'Школа мистецтв',kicker:'НАБІР    /    ФОРТЕПІАНО',description:'Музична школа запрошує на заняття з фортепіано, сольфеджіо та ансамблю.',colors:['#302553','#7c59d0','#f5d774'],motif:'keys'},
 juve:{title:'JUVENTUS',detail:'Torino  ·  1897',kicker:'ФУТБОЛ    /    BIANCONERI',description:'Чорно-білий сектор у синьому метро. Forza Juve!',colors:['#101117','#f8f6ea','#ffda32'],motif:'ball'},
 kyiv:{title:'КИЇВ',detail:'Над Дніпром',kicker:'ТРИ МІСТА    /    01',description:'Від Оболоні через Поділ до Майдану. Вісім зупинок і чотирнадцять поїздів на синій лінії.',colors:['#093760','#208cca','#ffcf54'],motif:'city'},
 riga:{title:'RĪGA',detail:'На берегах Даугави',kicker:'ТРИ МІСТА    /    02',description:'Рига. Шпилі старого міста, набережна Даугави та спогади про музику.',colors:['#581d35','#b85060','#f9dba7'],motif:'city'},
 ravenna:{title:'Ravenna',detail:'Мозаїки й музика',kicker:'ТРИ МІСТА    /    03',description:'Равенна. Золоті мозаїки, камерні концерти й тиша після репетиції.',colors:['#163d49','#4f9288','#efc96a'],motif:'tiles'},
 archive:{title:'М2',detail:'Дві станції. Початок.',kicker:'АРХІВ    /    0.1.0 PRE-ALPHA',description:'Kyiv Transport Simulator 2D починався з двох станцій. Перший ігровий перегін був завдовжки 264 метри.',colors:['#122f38','#158983','#ffe1a1'],motif:'train'}
}
// Порядок станцій збігається зі схемою М2. Екрани читають ці списки циклічно.
const campaigns=[
 ['godot','creep','kyiv','resonance'],['vocal','riga','choir','school'],
 ['juve','resonance','ravenna','vocal'],['archive','riga','juve','godot'],
 ['creep','liceo','archive','vocal'],['resonance','godot','choir','archive'],
 ['kyiv','school','riga','ravenna'],['choir','liceo','creep','juve'],
 ['resonance','riga','kyiv','vocal'],['juve','archive','school','godot'],
 ['choir','liceo','ravenna','creep'],['kyiv','vocal','godot','riga'],
 ['archive','kyiv','choir','godot'],['school','vocal','riga','resonance'],
 ['ravenna','juve','archive','liceo'],['kyiv','godot','creep','school'],
 ['juve','choir','riga','vocal'],['creep','resonance','ravenna','kyiv']
]
