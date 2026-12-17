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
 archive:{title:'М2',detail:'Дві станції. Початок.',kicker:'АРХІВ    /    0.1.0 PRE-ALPHA',description:'Kyiv Transport Simulator 2D починався з двох станцій. Перший ігровий перегін «Контрактова площа — Тараса Шевченка» був завдовжки 264 метри.',colors:['#122f38','#158983','#ffe1a1'],motif:'train'}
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

// key | category | illustration | lettering | headline | edition | lines
const editions = `
boss|secret|boss|I|COTUGNO / FINAL BOSS|Difficulty: LEGENDARY|Equazioni. MCM. Scomposizioni.
op6|humor|target|II|SUFFICIENTE|OPERATION 6/10|La missione continua.
cena|secret|dinner|III|COMPITI / CENA LUCIA|Ristorante matematico|Antipasto: Condizioni di esistenza.;Primo: MCM.;Secondo: Scomposizioni.;Dessert: Verifica di matematica.
cut|humor|film|IV|В Е С Е Л У Х А|COTUGNO — DIRECTOR’S CUT|Giovedì: doppia matematica.;Venerdì: prima ora.
lost|humor|compass|III|MCM / THE LOST DENOMINATOR|Avventura algebrica|La caccia al denominatore comune.
steps|humor|eye|I|PROCEDIMENTO|Horror matematico|«Ma il risultato è giusto!»;«CONTINUA.»
rec|humor|clock|V|RECUPERO / 18.12.2026|Thriller • Dicembre 2026|L’ultima verifica dell’anno.
air|humor|plane|VI|MCM Airlines|Volo 006   /   Gate 10|Troviamo sempre un denominatore comune
build|humor|tower|IV|Scomposizione / S.p.A.|Costruzioni algebriche|Scomponiamo tutto
ce|humor|shield|II|C.E. Security|Controllo accessi|x ≠ 0   •   Valori non ammessi?;Accesso negato.
bank|humor|bank|VII|Cambio di / Segno Bank|Conto algebrico|Passi dall’altra parte?;Cambia segno.   +7 → −7
lunch|humor|pizza|VIII|Repetizioni / Pranzo|Lezioni di matematica|A tavola con le equazioni.;Un problema al giorno.
action|humor|fuse|I|Equazioni / Mission Impossible|Azione   /   x + 7 = 13|Trova la x prima dello zero.
lava|secret|seal|VII|Yasha Lava / Language Academy|English Units 9–10|Established 12.10.2026;A certificate to remember.
berlin|story|wheel|IV|Berlin / Driving Academy|Berlin-Spandau   •   20.04.2025|Every journey starts somewhere.;Bus simulator diaries
roma|secret|train|III|Roma–Kyiv / Express 10401|Progetto immaginario   •   27.08.2025|Roma — Ravenna — Venezia — Budapest — Lviv — Kyiv;La strada verso casa.
stream|story|heart|V|48 Hours / for Good|Stream concept   •   May 2025|Gaming. Music. Karaoke. Charity.
door|story|door|VI|The Other Door|Short film   /   Fiction|One school. Two realities.
storm|humor|storm|V|The Show Must / Go On… Tomorrow|July 2025   /   Live|Thunder tonight. Music tomorrow.
sanremo|secret|mic|VIII|Sanremo? / No, Kyiv!|02.03.2026   •   Una battuta|Il mio palco è a Kyiv.
burger|story|burger|VIII|Legendary / Burger 3.0|May 2025   /   Special|Three layers of history.
ai|humor|bot|II|Krypysh AI|Крипыш   /   Персональный ИИ|Даже у кода бывают воспоминания.
hide|humor|eye|IV|Убеги от Яси|Шоу   /   Прятки|Считаю до десяти. Я иду искать!
sun|story|sun|VIII|Караоке / на рассвете|Идея стрим-шоу|Первый луч. Первый куплет.
alighieri|story|stage|VII|Una notte al / Teatro Alighieri|02.05.2025   /   Proposta|Un’idea per una serata a teatro.
pace|story|dove|VI|Pace 2025|Progetto di fine scuola|La musica come lingua di pace.
spazza|story|roof|III|Il piccolo / spazzacamino|Primavera 2026|Progetto musicale
carol|story|mic|VII|Coventry Carol|Solo Performance|13.12.2026   /   Voce solista
stabat|story|notes|III|Stabat Mater|Musical Journey|Antonio Vivaldi;Canto   •   9/10
natale|story|star|IX|Concerto / di Natale 2026|21 dicembre 2026|Luci d’inverno   •   Voci di Natale
vita|story|drum|V|La mia vita / nella musica|Autobiografia musicale|Dalle percussioni alla voce.
voce|story|mic|III|Una voce, / un sogno|Canto   /   Futuro|Un giorno canterò per professione.
goal|story|ball|X|Football / Passion|90 minuti|Un pallone. Mille sogni.
homeward|story|heart|VI|Дорога / додому|Київ   /   Спогади|Де б ти не був, Київ залишається в серці
road27|story|road|V|Yaroslivka / Road to 2027|Далі буде|Беремо найкращі спогади із собою.
card|story|star|VII|З Новим / роком!|Листівка   •   2027|Тепла, миру й добрих зустрічей!
blue|story|train|VI|M2 / Official Release|Синя лінія   •   Київ|18 станцій, одна подорож.
explore|story|map|II|Explore Kyiv|Карта міста   /   M|36,64 км² міського світу.
red|story|train|I|M1|Coming Soon|Червона лінія   /   У планах
green|story|train|II|M3|Coming Soon|Зелена лінія   /   У планах
tram|story|tram|IV|Kyiv Tram / Network|Coming Soon|Трамвай   /   У планах
express|story|train|V|Kyiv City / Express|Coming Soon|Міська електричка   /   У планах
studio|story|road|VII|Yaroslivka / Studios|Road to 1.0|Будуємо Київ разом.
basket|city|apple|II|Кошик / ранку|Супермаркет|Свіжі яблука вже на полицях.
coin|city|bank|V|Банк «Обрій»|Заощадження|Відкладай на маленькі мрії.
cell|city|signal|VI|Твоя хвиля|Мобільний зв’язок|Розмови, які зближують.
cafe|city|cup|III|Кава / на розі|Міська кав’ярня|Зерна з нотами вишні та какао.
screen|city|film|I|Світло / кадру|Кінотеатр|Вечір короткого метру. Початок о 19-й.
supper|city|pizza|VIII|Скибка|Сімейний ресторан|Гаряча піца з печі на дровах.
trip|city|compass|VI|Вільні стежки|Бюро подорожей|Вихідні серед карпатських вершин.
store|city|bot|V|Біт і байт|Магазин електроніки|Техніка для твоєї студії.
duet|city|drum|VII|Ритм міста|Школа ударних|Перше заняття для початківців.
fair|city|star|IX|Зимова / площа|Новорічний ярмарок|Какао, ліхтарики й музика просто неба.
care|city|heart|VI|Місце / для турботи|Київ поруч|Запропонуйте місце тим, хто його потребує.
`.trim().split('\n').map(s=>s.split('|'))
const archivePools={city:[],story:[],humor:[],secret:['archive']}
for(const key of new Set(campaigns.flat()))if(key!=='archive')archivePools.story.push(key)
for(const [key,group,icon,palette,headline,kicker,lines] of editions){
 const title=headline.replaceAll(' / ',' '),copy=lines.split(';')
 posters[key]={title,headline,kicker,copy,icon,palette,group,description:[kicker,...copy,
  group==='humor'||group==='secret'?'Ігрова пародія • вигадана афіша.':group==='city'?'Міська серія • ігрова реклама.':'Yaroslivka Studios • з архіву ідей та спогадів.'].join('  ·  ')}
 archivePools[group].push(key)
}
