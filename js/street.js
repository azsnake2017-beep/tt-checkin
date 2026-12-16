// js/street.js — Вкладка "Уличные столы" в Радаре: цветная карта GTA Vice City, границы районов, маркеры-столы, 465 адресов

(function() {
  var DEFAULT_STREET_SPOTS = [{"id": "street_70030076656056200", "name": "Свердловский проспект, 51", "district": "Центральный", "lat": 55.168174, "lng": 61.390621, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076656056200"}, {"id": "street_70030076249991410", "name": "Краснофлотская улица, 67", "district": "Тракторозаводский", "lat": 55.178304, "lng": 61.463356, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076249991410"}, {"id": "street_70030076319916564", "name": "улица Барбюса, 1", "district": "Ленинский", "lat": 55.147591, "lng": 61.438652, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076319916564"}, {"id": "street_70030076384590004", "name": "улица Кирова, 21", "district": "Калининский", "lat": 55.174307, "lng": 61.403887, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076384590004"}, {"id": "street_70030076747125742", "name": "Копейское шоссе, 39Б", "district": "Ленинский", "lat": 55.140622, "lng": 61.452058, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076747125742"}, {"id": "street_70030076783179445", "name": "проспект Ленина, 73", "district": "Центральный", "lat": 55.1589, "lng": 61.380174, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076783179445"}, {"id": "street_70030076875880401", "name": "проспект Победы, 184А", "district": "Курчатовский", "lat": 55.184874, "lng": 61.389928, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076875880401"}, {"id": "street_70030076910984219", "name": "улица Марченко, 37А", "district": "Тракторозаводский", "lat": 55.161705, "lng": 61.457679, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076910984219"}, {"id": "street_70030076918522146", "name": "улица Чайковского, 185", "district": "Калининский", "lat": 55.175196, "lng": 61.355456, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076918522146"}, {"id": "street_70030076939692649", "name": "улица Коммуны, 115", "district": "Центральный", "lat": 55.162002, "lng": 61.384691, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076939692649"}, {"id": "street_70030076940376232", "name": "улица Вагнера, 77", "district": "Ленинский", "lat": 55.13595, "lng": 61.428844, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076940376232"}, {"id": "street_70030076940462487", "name": "улица Гагарина, 2", "district": "Ленинский", "lat": 55.146364, "lng": 61.443922, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076940462487"}, {"id": "street_70030076940571898", "name": "улица Тухачевского, 3", "district": "Ленинский", "lat": 55.144605, "lng": 61.439723, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076940571898"}, {"id": "street_70030076941886349", "name": "улица Свободы, 104", "district": "Советский", "lat": 55.146504, "lng": 61.415422, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076941886349"}, {"id": "street_70030076941886352", "name": "улица Свободы, 108А", "district": "Советский", "lat": 55.144576, "lng": 61.414416, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076941886352"}, {"id": "street_70030076945080730", "name": "улица Кирова, 11", "district": "Калининский", "lat": 55.177135, "lng": 61.398544, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076945080730"}, {"id": "street_70030076957381359", "name": "улица Коммуны, 115", "district": "Центральный", "lat": 55.161928, "lng": 61.384702, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076957381359"}, {"id": "street_70030076957391924", "name": "улица Танкистов, 191Б", "district": "Тракторозаводский", "lat": 55.16587, "lng": 61.47057, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076957391924"}, {"id": "street_70030076957391929", "name": "улица Танкистов, 191А", "district": "Тракторозаводский", "lat": 55.165478, "lng": 61.469662, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076957391929"}, {"id": "street_70030076957391930", "name": "улица Танкистов, 191Б", "district": "Тракторозаводский", "lat": 55.165564, "lng": 61.469709, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076957391930"}, {"id": "street_70030076962969631", "name": "Набережная Героя России Сергея Кислова, 25А", "district": "Центральный", "lat": 55.172604, "lng": 61.360477, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076962969631"}, {"id": "street_70030076963493379", "name": "улица Энгельса, 95", "district": "Центральный", "lat": 55.152141, "lng": 61.381698, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076963493379"}, {"id": "street_70030076972647611", "name": "улица Косарева, 10А", "district": "Курчатовский", "lat": 55.190224, "lng": 61.370584, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076972647611"}, {"id": "street_70030076975354402", "name": "улица Культуры, 55А", "district": "Калининский", "lat": 55.186104, "lng": 61.438791, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076975354402"}, {"id": "street_70030076975354407", "name": "улица Героев Танкограда, 40А", "district": "Калининский", "lat": 55.186489, "lng": 61.440128, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076975354407"}, {"id": "street_70030076975354425", "name": "улица 5-го Декабря, 27", "district": "Калининский", "lat": 55.184164, "lng": 61.434646, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076975354425"}, {"id": "street_70030076979931638", "name": "проспект Победы, 238 с1", "district": "Курчатовский", "lat": 55.185327, "lng": 61.370403, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076979931638"}, {"id": "street_70030076981228724", "name": "Копейская улица, 1", "district": "Ленинский", "lat": 55.133894, "lng": 61.430444, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076981228724"}, {"id": "street_70030076981228725", "name": "улица Коммунаров, 36", "district": "Ленинский", "lat": 55.134136, "lng": 61.430945, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076981228725"}, {"id": "street_70030076985101225", "name": "улица Елькина, 61А", "district": "Советский", "lat": 55.156858, "lng": 61.399612, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076985101225"}, {"id": "street_70030076990884001", "name": "улица Горького, 57", "district": "Тракторозаводский", "lat": 55.178711, "lng": 61.435874, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076990884001"}, {"id": "street_70030076990912443", "name": "Салютная улица, 10", "district": "Тракторозаводский", "lat": 55.173291, "lng": 61.453012, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076990912443"}, {"id": "street_70030076990912451", "name": "Салютная улица, 10", "district": "Тракторозаводский", "lat": 55.173303, "lng": 61.453079, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076990912451"}, {"id": "street_70030076991046358", "name": "Копейское шоссе, 43Б", "district": "Ленинский", "lat": 55.141669, "lng": 61.450271, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076991046358"}, {"id": "street_70030076991046364", "name": "Копейское шоссе, 47", "district": "Ленинский", "lat": 55.142807, "lng": 61.44858, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076991046364"}, {"id": "street_70030076992348570", "name": "улица Чайковского, 185", "district": "Калининский", "lat": 55.17522, "lng": 61.355451, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076992348570"}, {"id": "street_70030076994847788", "name": "улица Доватора, 27", "district": "Советский", "lat": 55.144669, "lng": 61.384345, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076994847788"}, {"id": "street_70030076998766805", "name": "улица Южный бульвар, 6", "district": "Ленинский", "lat": 55.136337, "lng": 61.448145, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076998766805"}, {"id": "street_70030076998766810", "name": "улица Агалакова, 66", "district": "Ленинский", "lat": 55.129932, "lng": 61.453493, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076998766810"}, {"id": "street_70030076998766813", "name": "Прохладная улица, 3", "district": "Ленинский", "lat": 55.129301, "lng": 61.453548, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076998766813"}, {"id": "street_70030077003129605", "name": "улица Агалакова, 26", "district": "Ленинский", "lat": 55.134888, "lng": 61.433777, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077003129605"}, {"id": "street_70030077004814128", "name": "улица Седовцев, 101", "district": "Ленинский", "lat": 55.124577, "lng": 61.424354, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077004814128"}, {"id": "street_70030077006552433", "name": "улица Барбюса, 150", "district": "Ленинский", "lat": 55.123436, "lng": 61.425219, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077006552433"}, {"id": "street_70030077006552436", "name": "улица Гончаренко, 69", "district": "Ленинский", "lat": 55.125197, "lng": 61.430784, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077006552436"}, {"id": "street_70030077006737577", "name": "проспект Победы, 176", "district": "Курчатовский", "lat": 55.184602, "lng": 61.392862, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077006737577"}, {"id": "street_70030077007081150", "name": "улица Культуры, 106", "district": "Тракторозаводский", "lat": 55.177428, "lng": 61.442102, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077007081150"}, {"id": "street_70030077007081154", "name": "улица Карпенко, 11", "district": "Тракторозаводский", "lat": 55.178133, "lng": 61.443425, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077007081154"}, {"id": "street_70030077008069768", "name": "Каслинская улица, 32", "district": "Курчатовский", "lat": 55.188569, "lng": 61.391036, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077008069768"}, {"id": "street_70030077008069769", "name": "Каслинская улица, 24", "district": "Курчатовский", "lat": 55.191003, "lng": 61.390298, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077008069769"}, {"id": "street_70030077011352690", "name": "Артиллерийская улица, 71", "district": "Тракторозаводский", "lat": 55.175331, "lng": 61.431658, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077011352690"}, {"id": "street_70030077012543225", "name": "улица Героев Танкограда, 27А", "district": "Тракторозаводский", "lat": 55.182569, "lng": 61.446889, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077012543225"}, {"id": "street_70030077012543226", "name": "улица Героев Танкограда, 27А", "district": "Тракторозаводский", "lat": 55.182837, "lng": 61.446613, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077012543226"}, {"id": "street_70030077017376326", "name": "Российская улица, 258", "district": "Советский", "lat": 55.152897, "lng": 61.417823, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077017376326"}, {"id": "street_70030077019372945", "name": "улица Курчатова, 14", "district": "Советский", "lat": 55.149839, "lng": 61.392479, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077019372945"}, {"id": "street_70030077019758873", "name": "улица Елькина, 92", "district": "Советский", "lat": 55.150171, "lng": 61.397743, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077019758873"}, {"id": "street_70030077019758876", "name": "улица Елькина, 98", "district": "Советский", "lat": 55.14782, "lng": 61.397334, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077019758876"}, {"id": "street_70030077037179091", "name": "Краснофлотская улица, 65", "district": "Тракторозаводский", "lat": 55.177275, "lng": 61.463438, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077037179091"}, {"id": "street_70030077037578044", "name": "улица Пушкина, 27А", "district": "Центральный", "lat": 55.164242, "lng": 61.409626, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077037578044"}, {"id": "street_70030077039685219", "name": "улица Марченко, 33В", "district": "Тракторозаводский", "lat": 55.161586, "lng": 61.461411, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077039685219"}, {"id": "street_70030077039685220", "name": "улица Марченко, 33В", "district": "Тракторозаводский", "lat": 55.161537, "lng": 61.461595, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077039685220"}, {"id": "street_70030077065662735", "name": "Мебельная улица, 86", "district": "Советский", "lat": 55.1255, "lng": 61.367488, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077065662735"}, {"id": "street_70030077066682756", "name": "Верхнеуральская улица, 14", "district": "Центральный", "lat": 55.146148, "lng": 61.375385, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077066682756"}, {"id": "street_70030077069080806", "name": "улица Энергетиков, 23Б", "district": "Ленинский", "lat": 55.137152, "lng": 61.45261, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077069080806"}, {"id": "street_70030077071419348", "name": "улица Яблочкина, 13А", "district": "Советский", "lat": 55.142339, "lng": 61.380989, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077071419348"}, {"id": "street_70030077072646963", "name": "Лесопарковая улица, 7А", "district": "Центральный", "lat": 55.156138, "lng": 61.367853, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077072646963"}, {"id": "street_70030077074583172", "name": "улица Энгельса, 46", "district": "Центральный", "lat": 55.151087, "lng": 61.37944, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077074583172"}, {"id": "street_70030077078521299", "name": "улица Воровского, 60Б", "district": "Центральный", "lat": 55.141986, "lng": 61.375135, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077078521299"}, {"id": "street_70030077086233001", "name": "улица Коммунаров, 19", "district": "Ленинский", "lat": 55.137006, "lng": 61.435082, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086233001"}, {"id": "street_70030077086233021", "name": "улица Гагарина, 17", "district": "Ленинский", "lat": 55.138188, "lng": 61.441911, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086233021"}, {"id": "street_70030077086233028", "name": "улица Шота Руставели, 8", "district": "Ленинский", "lat": 55.13938, "lng": 61.442718, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086233028"}, {"id": "street_70030077086540974", "name": "улица Коммунаров, 2", "district": "Ленинский", "lat": 55.144532, "lng": 61.437583, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086540974"}, {"id": "street_70030077086540976", "name": "улица Челябинского Рабочего, 7", "district": "Ленинский", "lat": 55.145998, "lng": 61.440469, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086540976"}, {"id": "street_70030077087444423", "name": "улица Чайковского, 15", "district": "Курчатовский", "lat": 55.190816, "lng": 61.364842, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087444423"}, {"id": "street_70030077092189907", "name": "улица Тухачевского, 3", "district": "Ленинский", "lat": 55.144578, "lng": 61.439607, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077092189907"}, {"id": "street_70030077103373476", "name": "улица Рождественского, 5", "district": "Тракторозаводский", "lat": 55.159557, "lng": 61.446172, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077103373476"}, {"id": "street_70030077109966668", "name": "улица Бажова, 97А", "district": "Тракторозаводский", "lat": 55.18123, "lng": 61.451636, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077109966668"}, {"id": "street_70030077111742964", "name": "Пермская улица, 58", "district": "Центральный", "lat": 55.169864, "lng": 61.422851, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077111742964"}, {"id": "street_70030077113129583", "name": "улица Курчатова, 11", "district": "Советский", "lat": 55.148772, "lng": 61.39049, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077113129583"}, {"id": "street_70030077113154024", "name": "улица Горького, 14", "district": "Тракторозаводский", "lat": 55.166818, "lng": 61.443652, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077113154024"}, {"id": "street_70030077113767632", "name": "улица Курчатова, 3", "district": "Советский", "lat": 55.145641, "lng": 61.396127, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077113767632"}, {"id": "street_70030077118825867", "name": "Омская улица, 10", "district": "Советский", "lat": 55.136663, "lng": 61.399808, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077118825867"}, {"id": "street_70030077119956919", "name": "Набережная улица, 16А", "district": "Калининский", "lat": 55.176685, "lng": 61.408032, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077119956919"}, {"id": "street_70030077122204316", "name": "улица Труда, 168", "district": "Центральный", "lat": 55.172362, "lng": 61.373056, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077122204316"}, {"id": "street_70030077122840060", "name": "улица Лермонтова, 4", "district": "Тракторозаводский", "lat": 55.183317, "lng": 61.443298, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077122840060"}, {"id": "street_70030077123730606", "name": "проспект Победы, 129", "district": "Калининский", "lat": 55.185055, "lng": 61.423474, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077123730606"}, {"id": "street_70030077123928894", "name": "улица Марченко, 18", "district": "Тракторозаводский", "lat": 55.17116, "lng": 61.461083, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077123928894"}, {"id": "street_70030077124307990", "name": "улица Бажова, 76А", "district": "Тракторозаводский", "lat": 55.180347, "lng": 61.439438, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077124307990"}, {"id": "street_70030077124435587", "name": "Каслинская улица, 23Б", "district": "Калининский", "lat": 55.185947, "lng": 61.396882, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077124435587"}, {"id": "street_70030077124919673", "name": "улица Героев Танкограда, 65", "district": "Тракторозаводский", "lat": 55.173744, "lng": 61.452432, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077124919673"}, {"id": "street_70030077125174089", "name": "улица Котина, 3", "district": "Тракторозаводский", "lat": 55.178107, "lng": 61.454441, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077125174089"}, {"id": "street_70030077126263328", "name": "Каслинская улица, 17А", "district": "Калининский", "lat": 55.189601, "lng": 61.393247, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077126263328"}, {"id": "street_70030077127496928", "name": "улица Братьев Кашириных, 68А", "district": "Калининский", "lat": 55.179528, "lng": 61.347652, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077127496928"}, {"id": "street_70030077128531767", "name": "улица Доватора, 10А", "district": "Советский", "lat": 55.140211, "lng": 61.404111, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077128531767"}, {"id": "street_70030077129216732", "name": "Белорецкая улица, 63", "district": "Советский", "lat": 55.122856, "lng": 61.366647, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077129216732"}, {"id": "street_70030077130584018", "name": "Российская улица, 63А", "district": "Центральный", "lat": 55.172012, "lng": 61.418425, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077130584018"}, {"id": "street_70030077131560221", "name": "улица Челябинского Рабочего, 7", "district": "Ленинский", "lat": 55.14598, "lng": 61.440521, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077131560221"}, {"id": "street_70030077134488109", "name": "улица Барбюса, 270", "district": "Ленинский", "lat": 55.119447, "lng": 61.423686, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077134488109"}, {"id": "street_70030077135035481", "name": "Свердловский проспект, 86", "district": "Центральный", "lat": 55.153217, "lng": 61.38861, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077135035481"}, {"id": "street_70030077135479917", "name": "улица Энтузиастов, 19", "district": "Центральный", "lat": 55.150587, "lng": 61.377473, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077135479917"}, {"id": "street_70030077135977777", "name": "Телевизионная улица, 16", "district": "Советский", "lat": 55.147217, "lng": 61.40503, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077135977777"}, {"id": "street_70030077136049864", "name": "улица Агалакова, 45", "district": "Ленинский", "lat": 55.133496, "lng": 61.449572, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077136049864"}, {"id": "street_70030077140557317", "name": "улица Красных Пилотов, 8", "district": "Курчатовский", "lat": 55.190525, "lng": 61.382486, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077140557317"}, {"id": "street_70030077140557326", "name": "Цинковая улица, 1", "district": "Курчатовский", "lat": 55.191246, "lng": 61.382786, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077140557326"}, {"id": "street_70030077140557335", "name": "улица Красных Пилотов, 10", "district": "Курчатовский", "lat": 55.189375, "lng": 61.382591, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077140557335"}, {"id": "street_70030077140557382", "name": "улица Островского, 18А", "district": "Курчатовский", "lat": 55.188637, "lng": 61.384073, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077140557382"}, {"id": "street_70030077140684342", "name": "улица Воровского, 17В", "district": "Советский", "lat": 55.151444, "lng": 61.394579, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077140684342"}, {"id": "street_70030077141369141", "name": "проспект Победы, 209", "district": "Калининский", "lat": 55.183083, "lng": 61.374926, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077141369141"}, {"id": "street_70030077142029980", "name": "Краснознамённая улица, 25А", "district": "Курчатовский", "lat": 55.186144, "lng": 61.380893, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077142029980"}, {"id": "street_70030077142029999", "name": "улица Вострецова, 3", "district": "Курчатовский", "lat": 55.190135, "lng": 61.377735, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077142029999"}, {"id": "street_70030077142225396", "name": "улица Университетская Набережная, 24", "district": "Калининский", "lat": 55.176613, "lng": 61.360455, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077142225396"}, {"id": "street_70030077142495091", "name": "Северо-Крымская улица, 68", "district": "Курчатовский", "lat": 55.189973, "lng": 61.367348, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077142495091"}, {"id": "street_70030077142834369", "name": "улица Сони Кривой, 37А", "district": "Центральный", "lat": 55.157448, "lng": 61.390393, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077142834369"}, {"id": "street_70030077148284895", "name": "улица Шота Руставели, 26", "district": "Ленинский", "lat": 55.141951, "lng": 61.432182, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077148284895"}, {"id": "street_70030077152805769", "name": "улица Труда, 162", "district": "Центральный", "lat": 55.170438, "lng": 61.377311, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077152805769"}, {"id": "street_70030077154771789", "name": "улица Доватора, 10А", "district": "Советский", "lat": 55.140818, "lng": 61.404455, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077154771789"}, {"id": "street_70030077174798289", "name": "проспект Ленина, 4Б", "district": "Тракторозаводский", "lat": 55.159989, "lng": 61.46035, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077174798289"}, {"id": "street_70030077175742456", "name": "проспект Ленина, 29", "district": "Советский", "lat": 55.160273, "lng": 61.420821, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077175742456"}, {"id": "street_70030077180222416", "name": "улица Первой Пятилетки, 10А", "district": "Тракторозаводский", "lat": 55.168393, "lng": 61.450948, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077180222416"}, {"id": "street_70030077181785823", "name": "Каслинская улица, 97А", "district": "Калининский", "lat": 55.176291, "lng": 61.396351, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077181785823"}, {"id": "street_70030077182028058", "name": "улица Героев Танкограда, 106", "district": "Тракторозаводский", "lat": 55.174767, "lng": 61.448812, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077182028058"}, {"id": "street_70030077182931476", "name": "проспект Победы, 200", "district": "Курчатовский", "lat": 55.184532, "lng": 61.380784, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077182931476"}, {"id": "street_70030077182931485", "name": "проспект Победы, 198А", "district": "Курчатовский", "lat": 55.185121, "lng": 61.381587, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077182931485"}, {"id": "street_70030077182935584", "name": "3-я Арзамасская улица, 27", "district": "Тракторозаводский", "lat": 55.183997, "lng": 61.4498, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077182935584"}, {"id": "street_70030077183794085", "name": "улица Котина, 18", "district": "Тракторозаводский", "lat": 55.18071, "lng": 61.456587, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077183794085"}, {"id": "street_70030077192048373", "name": "улица Образцова, 18", "district": "Центральный", "lat": 55.145941, "lng": 61.372479, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077192048373"}, {"id": "street_70030077193287178", "name": "улица Коммуны, 120/3", "district": "Центральный", "lat": 55.164367, "lng": 61.367047, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077193287178"}, {"id": "street_70030077193287205", "name": "улица Коммуны, 120/3", "district": "Центральный", "lat": 55.164333, "lng": 61.366955, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077193287205"}, {"id": "street_70030077193287262", "name": "улица Коммуны, 120/3", "district": "Центральный", "lat": 55.164251, "lng": 61.367048, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077193287262"}, {"id": "street_70030077193287281", "name": "улица Коммуны, 120/3", "district": "Центральный", "lat": 55.164285, "lng": 61.36714, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077193287281"}, {"id": "street_70030077195774490", "name": "улица Рылеева, 2В", "district": "Советский", "lat": 55.131415, "lng": 61.370354, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077195774490"}, {"id": "street_70030077196312455", "name": "улица Барбюса, 20", "district": "Ленинский", "lat": 55.144694, "lng": 61.434026, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077196312455"}, {"id": "street_70030077198952147", "name": "улица Крылова, 14", "district": "Тракторозаводский", "lat": 55.171303, "lng": 61.438616, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077198952147"}, {"id": "street_70030077199861184", "name": "улица Маяковского, 1", "district": "Курчатовский", "lat": 55.186701, "lng": 61.378429, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077199861184"}, {"id": "street_70030077199861230", "name": "улица Островского, 29А", "district": "Курчатовский", "lat": 55.187232, "lng": 61.380552, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077199861230"}, {"id": "street_70030077200179721", "name": "улица Либединского, 45", "district": "Тракторозаводский", "lat": 55.177112, "lng": 61.423856, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077200179721"}, {"id": "street_70030077204416907", "name": "улица Агалакова, 66А", "district": "Ленинский", "lat": 55.129598, "lng": 61.452165, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077204416907"}, {"id": "street_70030077204416909", "name": "Прохладная улица, 3", "district": "Ленинский", "lat": 55.12964, "lng": 61.45449, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077204416909"}, {"id": "street_70030077204416912", "name": "Прохладная улица, 5", "district": "Ленинский", "lat": 55.12987, "lng": 61.454925, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077204416912"}, {"id": "street_70030077204416921", "name": "улица Агалакова, 66", "district": "Ленинский", "lat": 55.130274, "lng": 61.45358, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077204416921"}, {"id": "street_70030076950206676", "name": "Октябрьская улица, 7", "district": "Тракторозаводский", "lat": 55.180766, "lng": 61.465086, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076950206676"}, {"id": "street_70030077179526287", "name": "улица Красного Урала, 20", "district": "Курчатовский", "lat": 55.190711, "lng": 61.353748, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077179526287"}, {"id": "street_70030077148974008", "name": "улица Чайковского, 14", "district": "Курчатовский", "lat": 55.193801, "lng": 61.360995, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077148974008"}, {"id": "street_70030077179526256", "name": "Пионерская улица, 11А", "district": "Курчатовский", "lat": 55.189944, "lng": 61.350687, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077179526256"}, {"id": "street_70030076951009350", "name": "Гранитная улица, 23", "district": "Ленинский", "lat": 55.12608, "lng": 61.459159, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076951009350"}, {"id": "street_70030077193552261", "name": "Новосельская улица, 31А", "district": "Советский", "lat": 55.116474, "lng": 61.369961, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077193552261"}, {"id": "street_70030076950206636", "name": "Октябрьская улица, 1", "district": "Тракторозаводский", "lat": 55.179624, "lng": 61.471602, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076950206636"}, {"id": "street_70030076951009352", "name": "Гранитная улица, 25", "district": "Ленинский", "lat": 55.125382, "lng": 61.458633, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076951009352"}, {"id": "street_70030077129922815", "name": "улица Художника Русакова, 7А", "district": "Калининский", "lat": 55.184259, "lng": 61.337448, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077129922815"}, {"id": "street_70030077075473640", "name": "Якутская улица, 11А", "district": "Ленинский", "lat": 55.125503, "lng": 61.461107, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077075473640"}, {"id": "street_70030076951009349", "name": "Якутская улица, 11", "district": "Ленинский", "lat": 55.125635, "lng": 61.462119, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076951009349"}, {"id": "street_70030077016770007", "name": "Пионерская улица, 5", "district": "Курчатовский", "lat": 55.192714, "lng": 61.349068, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077016770007"}, {"id": "street_70030077202068430", "name": "Якутская улица, 9", "district": "Ленинский", "lat": 55.125142, "lng": 61.462977, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077202068430"}, {"id": "street_70030077141008134", "name": "улица Куйбышева, 15А", "district": "Курчатовский", "lat": 55.197803, "lng": 61.359205, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077141008134"}, {"id": "street_70030077134981328", "name": "Аптечная улица, 5А", "district": "Ленинский", "lat": 55.127556, "lng": 61.467195, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077134981328"}, {"id": "street_70030077056964111", "name": "Новороссийская улица, 97", "district": "Ленинский", "lat": 55.115548, "lng": 61.44246, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077056964111"}, {"id": "street_70030077084079408", "name": "Новороссийская улица, 97", "district": "Ленинский", "lat": 55.115559, "lng": 61.442554, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077084079408"}, {"id": "street_70030077056964116", "name": "Новороссийская улица, 97", "district": "Ленинский", "lat": 55.115516, "lng": 61.442634, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077056964116"}, {"id": "street_70030077084080716", "name": "Новороссийская улица, 97", "district": "Ленинский", "lat": 55.115528, "lng": 61.442722, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077084080716"}, {"id": "street_70030077184582894", "name": "Комсомольский проспект, 28А", "district": "Курчатовский", "lat": 55.196635, "lng": 61.353545, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077184582894"}, {"id": "street_70030076974415470", "name": "улица Хохрякова, 40", "district": "Тракторозаводский", "lat": 55.171634, "lng": 61.483672, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076974415470"}, {"id": "street_70030077088828396", "name": "проспект Победы, 314", "district": "Курчатовский", "lat": 55.190242, "lng": 61.340036, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077088828396"}, {"id": "street_70030077134981331", "name": "улица Дзержинского, 18", "district": "Ленинский", "lat": 55.123631, "lng": 61.463929, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077134981331"}, {"id": "street_70030077088828246", "name": "Комсомольский проспект, 37", "district": "Курчатовский", "lat": 55.193608, "lng": 61.345443, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077088828246"}, {"id": "street_70030077141486545", "name": "Новороссийская улица, 93", "district": "Ленинский", "lat": 55.115334, "lng": 61.446167, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077141486545"}, {"id": "street_70030076951009348", "name": "улица Дзержинского, 16", "district": "Ленинский", "lat": 55.123221, "lng": 61.464693, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076951009348"}, {"id": "street_70030077085241711", "name": "Новороссийская улица, 89", "district": "Ленинский", "lat": 55.115058, "lng": 61.448227, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077085241711"}, {"id": "street_70030077202059139", "name": "улица Молодогвардейцев, 60А", "district": "Калининский", "lat": 55.184344, "lng": 61.329494, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077202059139"}, {"id": "street_70030077088828401", "name": "проспект Победы, 316", "district": "Курчатовский", "lat": 55.190407, "lng": 61.337154, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077088828401"}, {"id": "street_70030077062583418", "name": "улица Масленникова, 16", "district": "Ленинский", "lat": 55.119629, "lng": 61.460453, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077062583418"}, {"id": "street_70030077077846390", "name": "Калининградская улица, 24", "district": "Советский", "lat": 55.116971, "lng": 61.349972, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077077846390"}, {"id": "street_70030077077578060", "name": "улица Масленникова, 15А", "district": "Ленинский", "lat": 55.118196, "lng": 61.460244, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077077578060"}, {"id": "street_70030077188081738", "name": "улица Ворошилова, 51", "district": "Калининский", "lat": 55.181268, "lng": 61.322893, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077188081738"}, {"id": "street_70030077077578064", "name": "улица Суркова, 18", "district": "Ленинский", "lat": 55.116809, "lng": 61.46152, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077077578064"}, {"id": "street_70030077077578067", "name": "улица Суркова, 18", "district": "Ленинский", "lat": 55.117013, "lng": 61.462379, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077077578067"}, {"id": "street_70030076987816311", "name": "Комсомольский проспект, 38В", "district": "Курчатовский", "lat": 55.195409, "lng": 61.338187, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076987816311"}, {"id": "street_70030077130245586", "name": "улица Братьев Кашириных, 100А", "district": "Калининский", "lat": 55.179901, "lng": 61.318887, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077130245586"}, {"id": "street_70030077143992751", "name": "улица Хохрякова, 10", "district": "Тракторозаводский", "lat": 55.182919, "lng": 61.484013, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077143992751"}, {"id": "street_70030077138724238", "name": "улица Куйбышева, 59", "district": "Курчатовский", "lat": 55.196569, "lng": 61.339659, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077138724238"}, {"id": "street_70030077106186609", "name": "проспект Победы, 332", "district": "Курчатовский", "lat": 55.18995, "lng": 61.32881, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077106186609"}, {"id": "street_70030076950186859", "name": "улица Куйбышева, 57", "district": "Курчатовский", "lat": 55.197392, "lng": 61.339026, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076950186859"}, {"id": "street_70030077096963383", "name": "Ярославская улица, 9", "district": "Советский", "lat": 55.113223, "lng": 61.3475, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077096963383"}, {"id": "street_70030077087585412", "name": "Новороссийская улица, 80", "district": "Ленинский", "lat": 55.113873, "lng": 61.460156, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087585412"}, {"id": "street_70030076948757385", "name": "Батумская улица, 15", "district": "Ленинский", "lat": 55.116622, "lng": 61.467147, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076948757385"}, {"id": "street_70030077111490546", "name": "Комсомольский проспект, 47А", "district": "Курчатовский", "lat": 55.193816, "lng": 61.330527, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077111490546"}, {"id": "street_70030077184573183", "name": "улица Куйбышева, 71", "district": "Курчатовский", "lat": 55.197896, "lng": 61.336543, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077184573183"}, {"id": "street_70030077028819939", "name": "Комсомольский проспект, 49А", "district": "Курчатовский", "lat": 55.193438, "lng": 61.328656, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077028819939"}, {"id": "street_70030077184573190", "name": "улица Молодогвардейцев, 23", "district": "Курчатовский", "lat": 55.197278, "lng": 61.333916, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077184573190"}, {"id": "street_70030077181524835", "name": "проспект Победы, 338А", "district": "Курчатовский", "lat": 55.191738, "lng": 61.325312, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077181524835"}, {"id": "street_70030077087319520", "name": "Комсомольский проспект, 50", "district": "Курчатовский", "lat": 55.195382, "lng": 61.33031, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087319520"}, {"id": "street_70030077097792093", "name": "улица Неймана, 30", "district": "Советский", "lat": 55.105158, "lng": 61.366085, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077097792093"}, {"id": "street_70030077097792092", "name": "улица Пономарёва, 29", "district": "Советский", "lat": 55.104892, "lng": 61.364445, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077097792092"}, {"id": "street_70030077109502050", "name": "улица Мамина, 5Б", "district": "Тракторозаводский", "lat": 55.197763, "lng": 61.475055, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077109502050"}, {"id": "street_70030077142206649", "name": "улица Молодогвардейцев, 14А", "district": "Курчатовский", "lat": 55.198445, "lng": 61.330738, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077142206649"}, {"id": "street_70030077006010854", "name": "улица 40-летия Победы, 41", "district": "Калининский", "lat": 55.179978, "lng": 61.309002, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077006010854"}, {"id": "street_70030077198238435", "name": "улица Мамина, 15А", "district": "Тракторозаводский", "lat": 55.194447, "lng": 61.483363, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077198238435"}, {"id": "street_70030077173591757", "name": "улица Академика Королёва, 5", "district": "Центральный", "lat": 55.166401, "lng": 61.300232, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077173591757"}, {"id": "street_70030077116661811", "name": "Солнечная улица, 56", "district": "Курчатовский", "lat": 55.190674, "lng": 61.316532, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077116661811"}, {"id": "street_70030077087055311", "name": "улица Академика Сахарова, 14", "district": "Центральный", "lat": 55.160832, "lng": 61.298224, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087055311"}, {"id": "street_70030077087055308", "name": "улица Академика Сахарова, 14", "district": "Центральный", "lat": 55.160762, "lng": 61.297879, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087055308"}, {"id": "street_70030077087055313", "name": "улица Академика Королёва, 15", "district": "Центральный", "lat": 55.162362, "lng": 61.297527, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087055313"}, {"id": "street_70030077087319466", "name": "улица Ворошилова, 17А", "district": "Курчатовский", "lat": 55.198005, "lng": 61.322965, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087319466"}, {"id": "street_70030077115143837", "name": "проспект Победы, 360", "district": "Курчатовский", "lat": 55.190601, "lng": 61.312464, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077115143837"}, {"id": "street_70030077116661801", "name": "Комсомольский проспект, 71А", "district": "Курчатовский", "lat": 55.192835, "lng": 61.315025, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077116661801"}, {"id": "street_70030077087319465", "name": "улица Ворошилова, 3", "district": "Курчатовский", "lat": 55.200861, "lng": 61.326714, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087319465"}, {"id": "street_70030077203021337", "name": "улица Ворошилова, 5", "district": "Курчатовский", "lat": 55.200514, "lng": 61.325388, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077203021337"}, {"id": "street_70030077093602518", "name": "улица Ворошилова, 12А", "district": "Курчатовский", "lat": 55.197017, "lng": 61.31953, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077093602518"}, {"id": "street_70030077173878091", "name": "улица 40-летия Победы, 30", "district": "Калининский", "lat": 55.181746, "lng": 61.303195, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077173878091"}, {"id": "street_70030077116661791", "name": "Комсомольский проспект, 75", "district": "Курчатовский", "lat": 55.192361, "lng": 61.313223, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077116661791"}, {"id": "street_70030077137057929", "name": "улица Братьев Кашириных, 138", "district": "Калининский", "lat": 55.171191, "lng": 61.296035, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077137057929"}, {"id": "street_70030077084467666", "name": "улица Академика Королёва, 27А", "district": "Центральный", "lat": 55.162179, "lng": 61.292888, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077084467666"}, {"id": "street_70030077116661772", "name": "Комсомольский проспект, 81В к1", "district": "Курчатовский", "lat": 55.193373, "lng": 61.31189, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077116661772"}, {"id": "street_70030077177504882", "name": "улица Академика Сахарова, 15", "district": "Центральный", "lat": 55.158514, "lng": 61.29204, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077177504882"}, {"id": "street_70030077084467501", "name": "улица Академика Сахарова, 20", "district": "Центральный", "lat": 55.16027, "lng": 61.291836, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077084467501"}, {"id": "street_70030077177504879", "name": "улица Академика Сахарова, 20", "district": "Центральный", "lat": 55.16027, "lng": 61.291796, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077177504879"}, {"id": "street_70030077173933432", "name": "улица Братьев Кашириных, 156А", "district": "Центральный", "lat": 55.165042, "lng": 61.292219, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077173933432"}, {"id": "street_70030077031792514", "name": "Молдавская улица, 25", "district": "Курчатовский", "lat": 55.190912, "lng": 61.307486, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077031792514"}, {"id": "street_70030077084467746", "name": "улица Академика Королёва, 31А", "district": "Центральный", "lat": 55.161935, "lng": 61.291214, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077084467746"}, {"id": "street_70030077131301002", "name": "улица Академика Королёва, 42", "district": "Центральный", "lat": 55.164743, "lng": 61.291014, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077131301002"}, {"id": "street_70030077173878100", "name": "улица 40-летия Победы, 24", "district": "Калининский", "lat": 55.183864, "lng": 61.30016, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077173878100"}, {"id": "street_70030077177497049", "name": "улица Захаренко, 1А", "district": "Курчатовский", "lat": 55.198057, "lng": 61.31531, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077177497049"}, {"id": "street_70030077115143806", "name": "Комсомольский проспект, 85", "district": "Курчатовский", "lat": 55.193719, "lng": 61.309147, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077115143806"}, {"id": "street_70030077137058006", "name": "улица Салавата Юлаева, 23", "district": "Калининский", "lat": 55.173666, "lng": 61.292757, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077137058006"}, {"id": "street_70030077090108112", "name": "Солнечная улица, 4", "district": "Курчатовский", "lat": 55.202161, "lng": 61.320065, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077090108112"}, {"id": "street_70030077117559665", "name": "Комсомольский проспект, 80В", "district": "Курчатовский", "lat": 55.196725, "lng": 61.31008, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077117559665"}, {"id": "street_70030077173933387", "name": "улица Академика Макеева, 27", "district": "Центральный", "lat": 55.166358, "lng": 61.288016, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077173933387"}, {"id": "street_70030077138210270", "name": "улица Зальцмана, 46", "district": "Тракторозаводский", "lat": 55.167637, "lng": 61.517342, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077138210270"}, {"id": "street_70030076812918637", "name": "улица 250-летия Челябинска, 77", "district": "Центральный", "lat": 55.160886, "lng": 61.286778, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076812918637"}, {"id": "street_70030077177504877", "name": "улица 250-летия Челябинска, 77", "district": "Центральный", "lat": 55.160887, "lng": 61.286699, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077177504877"}, {"id": "street_70030077112712076", "name": "улица 40-летия Победы, 21", "district": "Курчатовский", "lat": 55.187542, "lng": 61.298862, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077112712076"}, {"id": "street_70030077090108360", "name": "улица Захаренко, 6А", "district": "Курчатовский", "lat": 55.200057, "lng": 61.312986, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077090108360"}, {"id": "street_70030077115143754", "name": "Комсомольский проспект, 93", "district": "Курчатовский", "lat": 55.19379, "lng": 61.30458, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077115143754"}, {"id": "street_70030077173933364", "name": "улица Академика Макеева, 29", "district": "Центральный", "lat": 55.166615, "lng": 61.286871, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077173933364"}, {"id": "street_70030077177497037", "name": "Комсомольский проспект, 84", "district": "Курчатовский", "lat": 55.195577, "lng": 61.305493, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077177497037"}, {"id": "street_70030077090108346", "name": "Солнечная улица, 18В", "district": "Курчатовский", "lat": 55.20188, "lng": 61.313932, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077090108346"}, {"id": "street_70030077177497036", "name": "улица Захаренко, 11", "district": "Курчатовский", "lat": 55.197846, "lng": 61.305014, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077177497036"}, {"id": "street_70030077138210299", "name": "улица Зальцмана, 26А", "district": "Тракторозаводский", "lat": 55.168252, "lng": 61.522557, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077138210299"}, {"id": "street_70030077027226847", "name": "улица Чичерина, 15", "district": "Курчатовский", "lat": 55.185486, "lng": 61.29033, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077027226847"}, {"id": "street_70030077138926458", "name": "2-я Эльтонская улица, 65", "district": "Тракторозаводский", "lat": 55.17605, "lng": 61.521466, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077138926458"}, {"id": "street_70030077035770403", "name": "2-я Эльтонская улица, 69", "district": "Тракторозаводский", "lat": 55.1772, "lng": 61.521344, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077035770403"}, {"id": "street_70030077138457621", "name": "2-я Эльтонская улица, 53", "district": "Тракторозаводский", "lat": 55.169869, "lng": 61.524642, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077138457621"}, {"id": "street_70030077209157573", "name": "улица Зальцмана, 22", "district": "Тракторозаводский", "lat": 55.169076, "lng": 61.526031, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077209157573"}, {"id": "street_70030076995986566", "name": "Новороссийская улица, 18", "district": "Ленинский", "lat": 55.105162, "lng": 61.488946, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076995986566"}, {"id": "street_70030077205454676", "name": "улица Трашутина, 25", "district": "Тракторозаводский", "lat": 55.17077, "lng": 61.526929, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077205454676"}, {"id": "street_70030077205454718", "name": "2-я Эльтонская улица, 36", "district": "Тракторозаводский", "lat": 55.170269, "lng": 61.527658, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077205454718"}, {"id": "street_70030077122359002", "name": "улица Чичерина, 5", "district": "Курчатовский", "lat": 55.188592, "lng": 61.285828, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077122359002"}, {"id": "street_70030077065299974", "name": "Туруханская улица, 42", "district": "Ленинский", "lat": 55.099864, "lng": 61.485228, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077065299974"}, {"id": "street_70030077141551173", "name": "улица Трашутина, 13", "district": "Тракторозаводский", "lat": 55.171173, "lng": 61.53086, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077141551173"}, {"id": "street_70030077117583900", "name": "улица 40-летия Победы, 6", "district": "Курчатовский", "lat": 55.191254, "lng": 61.28613, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077117583900"}, {"id": "street_70030076979500078", "name": "Комсомольский проспект, 134", "district": "Курчатовский", "lat": 55.185569, "lng": 61.280439, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076979500078"}, {"id": "street_70030076979500081", "name": "Комсомольский проспект, 124", "district": "Курчатовский", "lat": 55.186664, "lng": 61.281217, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076979500081"}, {"id": "street_70030077143595895", "name": "улица 40-летия Победы, 4", "district": "Курчатовский", "lat": 55.191153, "lng": 61.283888, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077143595895"}, {"id": "street_70030077109645333", "name": "улица Чичерина, 6", "district": "Курчатовский", "lat": 55.188821, "lng": 61.281901, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077109645333"}, {"id": "street_70030077099668695", "name": "улица Полянка, 15", "district": "Курчатовский", "lat": 55.184561, "lng": 61.278168, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077099668695"}, {"id": "street_70030077113436321", "name": "Краснопольский проспект, 5Б", "district": "Курчатовский", "lat": 55.207495, "lng": 61.301217, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077113436321"}, {"id": "street_70030077168293270", "name": "улица 50-летия ВЛКСМ, 41Б", "district": "Металлургический", "lat": 55.233638, "lng": 61.384787, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077168293270"}, {"id": "street_70030076980016764", "name": "улица Чичерина, 2", "district": "Курчатовский", "lat": 55.18944, "lng": 61.280474, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076980016764"}, {"id": "street_70030077201601686", "name": "улица 50-летия ВЛКСМ, 43Б", "district": "Металлургический", "lat": 55.234382, "lng": 61.385207, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077201601686"}, {"id": "street_70030077122112771", "name": "Краснопольский проспект, 16", "district": "Курчатовский", "lat": 55.209886, "lng": 61.301905, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077122112771"}, {"id": "street_70030077211198664", "name": "улица Сергея Герасимова, 21", "district": "Тракторозаводский", "lat": 55.168715, "lng": 61.537694, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077211198664"}, {"id": "street_70030077096599113", "name": "улица 50-летия ВЛКСМ, 43", "district": "Металлургический", "lat": 55.235259, "lng": 61.38353, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077096599113"}, {"id": "street_70030077032388460", "name": "улица Салавата Юлаева, 8", "district": "Курчатовский", "lat": 55.191028, "lng": 61.278588, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077032388460"}, {"id": "street_70030077031135737", "name": "улица Салавата Юлаева, 8", "district": "Курчатовский", "lat": 55.190908, "lng": 61.278295, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077031135737"}, {"id": "street_70030077092176031", "name": "улица Хариса Юсупова, 54", "district": "Курчатовский", "lat": 55.203891, "lng": 61.291313, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077092176031"}, {"id": "street_70030076949284079", "name": "улица 50-летия ВЛКСМ, 41", "district": "Металлургический", "lat": 55.235772, "lng": 61.380916, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076949284079"}, {"id": "street_70030077031135747", "name": "Звенигородская улица, 66", "district": "Курчатовский", "lat": 55.191171, "lng": 61.277163, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077031135747"}, {"id": "street_70030077092176074", "name": "улица Хариса Юсупова, 66", "district": "Курчатовский", "lat": 55.204957, "lng": 61.291048, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077092176074"}, {"id": "street_70030077201601667", "name": "улица 50-летия ВЛКСМ, 37А", "district": "Металлургический", "lat": 55.23626, "lng": 61.380488, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077201601667"}, {"id": "street_70030076952247959", "name": "Кавказская улица, 29", "district": "Металлургический", "lat": 55.236742, "lng": 61.384361, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952247959"}, {"id": "street_70030076952247962", "name": "Кавказская улица, 29", "district": "Металлургический", "lat": 55.23682, "lng": 61.384439, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952247962"}, {"id": "street_70030077182322882", "name": "Звенигородская улица, 56", "district": "Курчатовский", "lat": 55.1906, "lng": 61.275056, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077182322882"}, {"id": "street_70030077092175955", "name": "улица Бейвеля, 40", "district": "Курчатовский", "lat": 55.201227, "lng": 61.284793, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077092175955"}, {"id": "street_70030077092175966", "name": "улица Бейвеля, 46А", "district": "Курчатовский", "lat": 55.202408, "lng": 61.285828, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077092175966"}, {"id": "street_70030077092176026", "name": "улица Хариса Юсупова, 68", "district": "Курчатовский", "lat": 55.205563, "lng": 61.289158, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077092176026"}, {"id": "street_70030077117582217", "name": "улица Лобырина, 11", "district": "Курчатовский", "lat": 55.214643, "lng": 61.302645, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077117582217"}, {"id": "street_70030077014202286", "name": "улица Лобырина, 11", "district": "Курчатовский", "lat": 55.214679, "lng": 61.302703, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077014202286"}, {"id": "street_70030077182322880", "name": "Звенигородская улица, 58", "district": "Курчатовский", "lat": 55.19109, "lng": 61.274065, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077182322880"}, {"id": "street_70030077182322875", "name": "Звенигородская улица, 58", "district": "Курчатовский", "lat": 55.191043, "lng": 61.273972, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077182322875"}, {"id": "street_70030077014202180", "name": "улица Лобырина, 7", "district": "Курчатовский", "lat": 55.214123, "lng": 61.301438, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077014202180"}, {"id": "street_70030076952786938", "name": "улица Пети Калмыкова, 27", "district": "Металлургический", "lat": 55.237558, "lng": 61.37565, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952786938"}, {"id": "street_70030076952247970", "name": "улица 50-летия ВЛКСМ, 31А", "district": "Металлургический", "lat": 55.238214, "lng": 61.381985, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952247970"}, {"id": "street_70030077014202182", "name": "улица Лобырина, 11А", "district": "Курчатовский", "lat": 55.215063, "lng": 61.301417, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077014202182"}, {"id": "street_70030077148715171", "name": "улица Пети Калмыкова, 14А", "district": "Металлургический", "lat": 55.23734, "lng": 61.372055, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077148715171"}, {"id": "street_70030077046141637", "name": "Рабоче-Крестьянская улица, 26А", "district": "Курчатовский", "lat": 55.234794, "lng": 61.355854, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077046141637"}, {"id": "street_70030077147390586", "name": "Черкасская улица, 10А", "district": "Металлургический", "lat": 55.238247, "lng": 61.37717, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077147390586"}, {"id": "street_70030076953837281", "name": "улица Пети Калмыкова, 10", "district": "Металлургический", "lat": 55.23764, "lng": 61.370096, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076953837281"}, {"id": "street_70030077087038720", "name": "улица Бейвеля, 27", "district": "Курчатовский", "lat": 55.203428, "lng": 61.283202, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087038720"}, {"id": "street_70030077092176078", "name": "улица Скульптора Головницкого, 6", "district": "Курчатовский", "lat": 55.207079, "lng": 61.287683, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077092176078"}, {"id": "street_70030077092176081", "name": "улица Скульптора Головницкого, 6", "district": "Курчатовский", "lat": 55.207077, "lng": 61.287572, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077092176081"}, {"id": "street_70030076953794459", "name": "Мартеновская улица, 16", "district": "Металлургический", "lat": 55.240171, "lng": 61.396953, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076953794459"}, {"id": "street_70030077203224492", "name": "улица Бейвеля, 27", "district": "Курчатовский", "lat": 55.203838, "lng": 61.28268, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077203224492"}, {"id": "street_70030077184573154", "name": "Раздольная улица, 12", "district": "Челябинск", "lat": 55.128789, "lng": 61.266583, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077184573154"}, {"id": "street_70030077014202856", "name": "улица Маршала Чуйкова, 19", "district": "Курчатовский", "lat": 55.213256, "lng": 61.295067, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077014202856"}, {"id": "street_70030076952247990", "name": "улица 50-летия ВЛКСМ, 21", "district": "Металлургический", "lat": 55.240082, "lng": 61.383743, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952247990"}, {"id": "street_70030077117083694", "name": "улица Маршала Чуйкова, 30", "district": "Курчатовский", "lat": 55.214717, "lng": 61.296868, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077117083694"}, {"id": "street_70030077117083695", "name": "улица Маршала Чуйкова, 26", "district": "Курчатовский", "lat": 55.214658, "lng": 61.296744, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077117083695"}, {"id": "street_70030077014202295", "name": "улица Генерала Мартынова, 8", "district": "Курчатовский", "lat": 55.215417, "lng": 61.298019, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077014202295"}, {"id": "street_70030076953794470", "name": "Прокатная улица, 22", "district": "Металлургический", "lat": 55.240912, "lng": 61.393548, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076953794470"}, {"id": "street_70030077148715177", "name": "улица Пети Калмыкова, 6", "district": "Металлургический", "lat": 55.238668, "lng": 61.367379, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077148715177"}, {"id": "street_70030076953794472", "name": "Прокатная улица, 20А", "district": "Металлургический", "lat": 55.240987, "lng": 61.39314, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076953794472"}, {"id": "street_70030076972646370", "name": "улица Петра Сумина, 24", "district": "Центральный", "lat": 55.172955, "lng": 61.258948, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076972646370"}, {"id": "street_70030077087038708", "name": "улица Бейвеля, 43", "district": "Курчатовский", "lat": 55.205565, "lng": 61.282682, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087038708"}, {"id": "street_70030076952786923", "name": "улица Комаровского, 13А", "district": "Металлургический", "lat": 55.239441, "lng": 61.371277, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952786923"}, {"id": "street_70030077014202290", "name": "улица Профессора Благих, 75", "district": "Курчатовский", "lat": 55.217313, "lng": 61.299811, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077014202290"}, {"id": "street_70030077110238400", "name": "Огневая улица, 26", "district": "Советский", "lat": 55.083733, "lng": 61.33208, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077110238400"}, {"id": "street_70030076952247980", "name": "улица 50-летия ВЛКСМ, 17Б", "district": "Металлургический", "lat": 55.240955, "lng": 61.385929, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952247980"}, {"id": "street_70030077014202398", "name": "улица Генерала Мартынова, 2", "district": "Курчатовский", "lat": 55.215424, "lng": 61.295918, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077014202398"}, {"id": "street_70030076952247991", "name": "улица 50-летия ВЛКСМ, 17А", "district": "Металлургический", "lat": 55.241257, "lng": 61.384956, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952247991"}, {"id": "street_70030077109400872", "name": "улица Петра Сумина, 2", "district": "Центральный", "lat": 55.177385, "lng": 61.259364, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077109400872"}, {"id": "street_70030076972646376", "name": "улица Петра Столыпина, 15А", "district": "Центральный", "lat": 55.173403, "lng": 61.25759, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076972646376"}, {"id": "street_70030076972757314", "name": "улица Петра Столыпина, 19", "district": "Центральный", "lat": 55.171839, "lng": 61.257033, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076972757314"}, {"id": "street_70030077093633613", "name": "улица Сталеваров, 94", "district": "Металлургический", "lat": 55.242161, "lng": 61.402972, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077093633613"}, {"id": "street_70030076972757323", "name": "улица Петра Столыпина, 17", "district": "Центральный", "lat": 55.172165, "lng": 61.257031, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076972757323"}, {"id": "street_70030077109400745", "name": "улица Петра Столыпина, 17", "district": "Центральный", "lat": 55.172202, "lng": 61.257032, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077109400745"}, {"id": "street_70030076972757330", "name": "улица Петра Столыпина, 17", "district": "Центральный", "lat": 55.172991, "lng": 61.256951, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076972757330"}, {"id": "street_70030077200007715", "name": "улица Комаровского, 3А", "district": "Металлургический", "lat": 55.241217, "lng": 61.378017, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077200007715"}, {"id": "street_70030077203189867", "name": "улица 50-летия ВЛКСМ, 20", "district": "Металлургический", "lat": 55.241638, "lng": 61.382762, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077203189867"}, {"id": "street_70030077141293732", "name": "улица Габдуллы Тукая, 22", "district": "Курчатовский", "lat": 55.205899, "lng": 61.28022, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077141293732"}, {"id": "street_70030077101835173", "name": "улица Пети Калмыкова, 11", "district": "Металлургический", "lat": 55.240432, "lng": 61.367485, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077101835173"}, {"id": "street_70030076957343020", "name": "улица Комаровского, 8", "district": "Металлургический", "lat": 55.241447, "lng": 61.373644, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076957343020"}, {"id": "street_70030077017179610", "name": "улица Мусы Джалиля, 7", "district": "Курчатовский", "lat": 55.211631, "lng": 61.286751, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077017179610"}, {"id": "street_70030076957343015", "name": "улица Комаровского, 4", "district": "Металлургический", "lat": 55.241876, "lng": 61.376686, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076957343015"}, {"id": "street_70030077120178688", "name": "улица Мусы Джалиля, 7", "district": "Курчатовский", "lat": 55.211697, "lng": 61.286633, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077120178688"}, {"id": "street_70030076953837408", "name": "улица Пети Калмыкова, 11Б", "district": "Металлургический", "lat": 55.241027, "lng": 61.36772, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076953837408"}, {"id": "street_70030077093900907", "name": "Краснодонская улица, 4", "district": "Металлургический", "lat": 55.243513, "lng": 61.409338, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077093900907"}, {"id": "street_70030076952862696", "name": "Андижанская улица, 25", "district": "Металлургический", "lat": 55.243688, "lng": 61.396153, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952862696"}, {"id": "street_70030077141293737", "name": "улица Габдуллы Тукая, 17", "district": "Курчатовский", "lat": 55.205938, "lng": 61.277864, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077141293737"}, {"id": "street_70030077015955439", "name": "улица Сталеваров, 49", "district": "Металлургический", "lat": 55.244028, "lng": 61.404571, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077015955439"}, {"id": "street_70030077088790440", "name": "Краснопольский проспект, 21", "district": "Курчатовский", "lat": 55.209134, "lng": 61.281258, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077088790440"}, {"id": "street_70030077093633620", "name": "Пекинская улица, 25Б", "district": "Металлургический", "lat": 55.244148, "lng": 61.400078, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077093633620"}, {"id": "street_70030077020713917", "name": "улица Маршала Чуйкова, 36", "district": "Курчатовский", "lat": 55.217517, "lng": 61.293413, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077020713917"}, {"id": "street_70030077195955237", "name": "Дачный переулок, 14А", "district": "Советский", "lat": 55.07063, "lng": 61.398789, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077195955237"}, {"id": "street_70030076953837634", "name": "улица Пети Калмыкова, 7А", "district": "Металлургический", "lat": 55.241801, "lng": 61.366923, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076953837634"}, {"id": "street_70030076940184177", "name": "Дачный переулок, 18А", "district": "Советский", "lat": 55.07058, "lng": 61.397899, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076940184177"}, {"id": "street_70030076952862697", "name": "Саянская улица, 26А", "district": "Металлургический", "lat": 55.244273, "lng": 61.395826, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952862697"}, {"id": "street_70030076952862729", "name": "Доменная улица, 45", "district": "Металлургический", "lat": 55.24422, "lng": 61.392403, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952862729"}, {"id": "street_70030077141293744", "name": "улица Генерала Брусилова, 5", "district": "Курчатовский", "lat": 55.203902, "lng": 61.274212, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077141293744"}, {"id": "street_70030077146951808", "name": "Беломорская улица, 8", "district": "Металлургический", "lat": 55.244531, "lng": 61.396638, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077146951808"}, {"id": "street_70030076953837644", "name": "шоссе Металлургов, 53А", "district": "Металлургический", "lat": 55.242971, "lng": 61.370451, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076953837644"}, {"id": "street_70030076953837643", "name": "шоссе Металлургов, 55А", "district": "Металлургический", "lat": 55.242876, "lng": 61.367946, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076953837643"}, {"id": "street_70030076952862682", "name": "улица Дегтярёва, 96", "district": "Металлургический", "lat": 55.245481, "lng": 61.395852, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952862682"}, {"id": "street_70030076589476937", "name": "улица Профессора Благих, 85", "district": "Курчатовский", "lat": 55.220667, "lng": 61.29482, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076589476937"}, {"id": "street_70030076952862637", "name": "улица 50-летия ВЛКСМ, 3А", "district": "Металлургический", "lat": 55.245757, "lng": 61.391165, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952862637"}, {"id": "street_70030077013740698", "name": "улица Бейвеля, 75", "district": "Курчатовский", "lat": 55.220051, "lng": 61.293063, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077013740698"}, {"id": "street_70030076952862636", "name": "улица 50-летия ВЛКСМ, 5А", "district": "Металлургический", "lat": 55.245916, "lng": 61.390915, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952862636"}, {"id": "street_70030077015955491", "name": "Хлебозаводская улица, 16", "district": "Металлургический", "lat": 55.246304, "lng": 61.408262, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077015955491"}, {"id": "street_70030076952862719", "name": "улица Жукова, 44А", "district": "Металлургический", "lat": 55.246236, "lng": 61.392896, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076952862719"}, {"id": "street_70030077013740661", "name": "улица Бейвеля, 61", "district": "Курчатовский", "lat": 55.21529, "lng": 61.284557, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077013740661"}, {"id": "street_70030077114407340", "name": "улица Александра Шмакова, 26", "district": "Курчатовский", "lat": 55.211183, "lng": 61.278749, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077114407340"}, {"id": "street_70030077114407342", "name": "улица Александра Шмакова, 26", "district": "Курчатовский", "lat": 55.211184, "lng": 61.278648, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077114407342"}, {"id": "street_70030077141625467", "name": "улица Александра Шмакова, 18", "district": "Курчатовский", "lat": 55.207765, "lng": 61.274361, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077141625467"}, {"id": "street_70030077114407345", "name": "улица Александра Шмакова, 26", "district": "Курчатовский", "lat": 55.21119, "lng": 61.278555, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077114407345"}, {"id": "street_70030077013740687", "name": "улица Маршала Чуйкова, 29", "district": "Курчатовский", "lat": 55.218349, "lng": 61.288741, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077013740687"}, {"id": "street_70030076589476943", "name": "улица Бейвеля, 75", "district": "Курчатовский", "lat": 55.220315, "lng": 61.291856, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076589476943"}, {"id": "street_70030077200688084", "name": "Пекинская улица, 4", "district": "Металлургический", "lat": 55.246939, "lng": 61.406769, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077200688084"}, {"id": "street_70030076957964274", "name": "шоссе Металлургов, 35", "district": "Металлургический", "lat": 55.246465, "lng": 61.380925, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076957964274"}, {"id": "street_70030077013740663", "name": "улица Клайна, 3", "district": "Курчатовский", "lat": 55.216783, "lng": 61.284131, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077013740663"}, {"id": "street_70030077114407352", "name": "улица Мусы Джалиля, 16", "district": "Курчатовский", "lat": 55.214046, "lng": 61.279926, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077114407352"}, {"id": "street_70030077114407354", "name": "улица Мусы Джалиля, 16", "district": "Курчатовский", "lat": 55.2141, "lng": 61.27993, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077114407354"}, {"id": "street_70030077158086629", "name": "шоссе Металлургов, 29А", "district": "Металлургический", "lat": 55.247333, "lng": 61.385936, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077158086629"}, {"id": "street_70030077090051175", "name": "улица Александра Шмакова, 27", "district": "Курчатовский", "lat": 55.208809, "lng": 61.272747, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077090051175"}, {"id": "street_70030077149047286", "name": "улица Аносова, 4", "district": "Металлургический", "lat": 55.247941, "lng": 61.405778, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077149047286"}, {"id": "street_70030077141625470", "name": "улица Александра Шмакова, 21", "district": "Курчатовский", "lat": 55.208037, "lng": 61.270992, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077141625470"}, {"id": "street_70030077013740667", "name": "улица Александра Шмакова, 46", "district": "Курчатовский", "lat": 55.216858, "lng": 61.281956, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077013740667"}, {"id": "street_70030077013740668", "name": "улица Александра Шмакова, 40", "district": "Курчатовский", "lat": 55.215939, "lng": 61.280004, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077013740668"}, {"id": "street_70030077090021633", "name": "улица Александра Шмакова, 25А", "district": "Курчатовский", "lat": 55.209157, "lng": 61.270739, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077090021633"}, {"id": "street_70030077013740666", "name": "улица Александра Шмакова, 46", "district": "Курчатовский", "lat": 55.21751, "lng": 61.281677, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077013740666"}, {"id": "street_70030076995682670", "name": "улица Сталеваров, 68", "district": "Металлургический", "lat": 55.249195, "lng": 61.402739, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076995682670"}, {"id": "street_70030077148959621", "name": "Байкальская улица, 29А", "district": "Металлургический", "lat": 55.247809, "lng": 61.370098, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077148959621"}, {"id": "street_70030076958294261", "name": "Байкальская улица, 42", "district": "Металлургический", "lat": 55.248834, "lng": 61.373022, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076958294261"}, {"id": "street_70030077089906048", "name": "улица Дружбы, 3", "district": "Металлургический", "lat": 55.249464, "lng": 61.378304, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077089906048"}, {"id": "street_70030076958787755", "name": "шоссе Металлургов, 16", "district": "Металлургический", "lat": 55.250755, "lng": 61.396512, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076958787755"}, {"id": "street_70030076958294267", "name": "улица Обухова, 2", "district": "Металлургический", "lat": 55.24936, "lng": 61.373281, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076958294267"}, {"id": "street_70030076958294235", "name": "улица Дружбы, 1", "district": "Металлургический", "lat": 55.250006, "lng": 61.378983, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076958294235"}, {"id": "street_70030077148537261", "name": "Липецкая улица, 26", "district": "Металлургический", "lat": 55.250911, "lng": 61.384626, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077148537261"}, {"id": "street_70030077148537268", "name": "Электростальская улица, 47", "district": "Металлургический", "lat": 55.251539, "lng": 61.381091, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077148537268"}, {"id": "street_70030077039676428", "name": "1-я Шагольская улица, 6", "district": "Курчатовский", "lat": 55.235118, "lng": 61.305391, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077039676428"}, {"id": "street_70030077039676436", "name": "1-я Шагольская улица, 8", "district": "Курчатовский", "lat": 55.235571, "lng": 61.304381, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077039676436"}, {"id": "street_70030077039676439", "name": "1-я Шагольская улица, 10", "district": "Курчатовский", "lat": 55.235265, "lng": 61.302788, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077039676439"}, {"id": "street_70030077013726678", "name": "Спортивная улица, 20", "district": "Челябинск", "lat": 55.114313, "lng": 61.251821, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077013726678"}, {"id": "street_70030076958787749", "name": "улица Дегтярёва, 68", "district": "Металлургический", "lat": 55.254016, "lng": 61.396244, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076958787749"}, {"id": "street_70030077149949052", "name": "2-я Шагольская улица, 32", "district": "Курчатовский", "lat": 55.233688, "lng": 61.298567, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077149949052"}, {"id": "street_70030076961157730", "name": "Социалистическая улица, 64", "district": "Металлургический", "lat": 55.253597, "lng": 61.381003, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076961157730"}, {"id": "street_70030077148537251", "name": "улица Мира, 51", "district": "Металлургический", "lat": 55.253904, "lng": 61.384116, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077148537251"}, {"id": "street_70030077149949049", "name": "2-я Шагольская улица, 34", "district": "Курчатовский", "lat": 55.233799, "lng": 61.297467, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077149949049"}, {"id": "street_70030077039676462", "name": "Шагольская улица, 6", "district": "Курчатовский", "lat": 55.235119, "lng": 61.299674, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077039676462"}, {"id": "street_70030077039676461", "name": "Шагольская улица, 2", "district": "Курчатовский", "lat": 55.235354, "lng": 61.300104, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077039676461"}, {"id": "street_70030077085936411", "name": "улица Мира, 14", "district": "Металлургический", "lat": 55.255136, "lng": 61.396236, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077085936411"}, {"id": "street_70030077085936383", "name": "улица Мира, 20", "district": "Металлургический", "lat": 55.255128, "lng": 61.393979, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077085936383"}, {"id": "street_70030077145887648", "name": "улица Мира, 40", "district": "Металлургический", "lat": 55.255019, "lng": 61.386131, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077145887648"}, {"id": "street_70030077086212916", "name": "улица Сталеваров, 23", "district": "Металлургический", "lat": 55.255676, "lng": 61.403891, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086212916"}, {"id": "street_70030077086212878", "name": "улица Дегтярёва, 55", "district": "Металлургический", "lat": 55.256246, "lng": 61.397949, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086212878"}, {"id": "street_70030077146553242", "name": "улица Сталеваров, 44", "district": "Металлургический", "lat": 55.256666, "lng": 61.401906, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077146553242"}, {"id": "street_70030077152110779", "name": "Ласковая улица, 9", "district": "Челябинск", "lat": 55.181482, "lng": 61.234451, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077152110779"}, {"id": "street_70030077086212882", "name": "улица Богдана Хмельницкого, 55А", "district": "Металлургический", "lat": 55.25687, "lng": 61.398304, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086212882"}, {"id": "street_70030077085936415", "name": "улица Богдана Хмельницкого, 15Б", "district": "Металлургический", "lat": 55.257119, "lng": 61.39448, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077085936415"}, {"id": "street_70030077086212886", "name": "улица Богдана Хмельницкого, 11", "district": "Металлургический", "lat": 55.257232, "lng": 61.39791, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086212886"}, {"id": "street_70030077085936412", "name": "улица Богдана Хмельницкого, 13", "district": "Металлургический", "lat": 55.257229, "lng": 61.395818, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077085936412"}, {"id": "street_70030077106000814", "name": "Лазурная улица, 4", "district": "Челябинск", "lat": 55.104268, "lng": 61.25519, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077106000814"}, {"id": "street_70030077145887671", "name": "Театральный переулок, 10", "district": "Металлургический", "lat": 55.256947, "lng": 61.386804, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077145887671"}, {"id": "street_70030076961157726", "name": "улица Румянцева, 15", "district": "Металлургический", "lat": 55.256717, "lng": 61.380382, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076961157726"}, {"id": "street_70030077145887645", "name": "Театральный переулок, 16", "district": "Металлургический", "lat": 55.257021, "lng": 61.384127, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077145887645"}, {"id": "street_70030077085936265", "name": "улица Богдана Хмельницкого, 25", "district": "Металлургический", "lat": 55.257875, "lng": 61.385939, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077085936265"}, {"id": "street_70030076961157718", "name": "улица Богдана Хмельницкого, 29А", "district": "Металлургический", "lat": 55.257742, "lng": 61.383654, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076961157718"}, {"id": "street_70030076961157723", "name": "улица Богдана Хмельницкого, 33", "district": "Металлургический", "lat": 55.257727, "lng": 61.382029, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076961157723"}, {"id": "street_70030077148261375", "name": "улица Дегтярёва, 51", "district": "Металлургический", "lat": 55.259072, "lng": 61.397869, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077148261375"}, {"id": "street_70030077200688077", "name": "улица Сталеваров, 13", "district": "Металлургический", "lat": 55.259325, "lng": 61.403804, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077200688077"}, {"id": "street_70030077197042447", "name": "улица Мечты, 15", "district": "Челябинск", "lat": 55.187303, "lng": 61.232196, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077197042447"}, {"id": "street_70030077087540142", "name": "улица Жукова, 4", "district": "Металлургический", "lat": 55.259401, "lng": 61.389216, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087540142"}, {"id": "street_70030077086212890", "name": "улица Ярослава Гашека, 4", "district": "Металлургический", "lat": 55.259908, "lng": 61.40407, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086212890"}, {"id": "street_70030077087540168", "name": "улица Богдана Хмельницкого, 30", "district": "Металлургический", "lat": 55.259083, "lng": 61.377196, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087540168"}, {"id": "street_70030077078306406", "name": "улица Сталеваров, 32", "district": "Металлургический", "lat": 55.260512, "lng": 61.401854, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077078306406"}, {"id": "street_70030077208318279", "name": "Коммунистическая улица, 5", "district": "Металлургический", "lat": 55.260519, "lng": 61.401398, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077208318279"}, {"id": "street_70030077152909561", "name": "улица Первого Спутника, 15", "district": "Металлургический", "lat": 55.260214, "lng": 61.386704, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077152909561"}, {"id": "street_70030076984370174", "name": "улица Первого Спутника, 15", "district": "Металлургический", "lat": 55.260243, "lng": 61.386572, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076984370174"}, {"id": "street_70030076919235541", "name": "улица Первого Спутника, 15", "district": "Металлургический", "lat": 55.260263, "lng": 61.386603, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076919235541"}, {"id": "street_70030076984370165", "name": "улица Первого Спутника, 15", "district": "Металлургический", "lat": 55.260283, "lng": 61.386635, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076984370165"}, {"id": "street_70030077041782860", "name": "улица Челябэнерго, 13", "district": "Курчатовский", "lat": 55.235908, "lng": 61.285221, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077041782860"}, {"id": "street_70030077165239771", "name": "Береговая улица, 4", "district": "Челябинск", "lat": 55.102542, "lng": 61.247003, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077165239771"}, {"id": "street_70030077087540140", "name": "улица Румянцева, 2В", "district": "Металлургический", "lat": 55.261305, "lng": 61.378406, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087540140"}, {"id": "street_70030076949156832", "name": "Коммунистическая улица, 8А", "district": "Металлургический", "lat": 55.262497, "lng": 61.40005, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076949156832"}, {"id": "street_70030077087540126", "name": "улица Румянцева, 2Б", "district": "Металлургический", "lat": 55.262089, "lng": 61.378126, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087540126"}, {"id": "street_70030077087540131", "name": "улица Румянцева, 2Б", "district": "Металлургический", "lat": 55.262069, "lng": 61.377817, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087540131"}, {"id": "street_70030077087540010", "name": "улица 60 лет Октября, 40", "district": "Металлургический", "lat": 55.263208, "lng": 61.385728, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087540010"}, {"id": "street_70030076950120658", "name": "улица 60 лет Октября, 16", "district": "Металлургический", "lat": 55.264762, "lng": 61.394791, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076950120658"}, {"id": "street_70030076949156790", "name": "улица Дегтярёва, 37", "district": "Металлургический", "lat": 55.265263, "lng": 61.397979, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076949156790"}, {"id": "street_70030077087539994", "name": "улица 60 лет Октября, 28", "district": "Металлургический", "lat": 55.265041, "lng": 61.388128, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077087539994"}, {"id": "street_70030077086531761", "name": "улица 60 лет Октября, 6А", "district": "Металлургический", "lat": 55.265908, "lng": 61.40028, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086531761"}, {"id": "street_70030077171470704", "name": "Просторная улица, 51", "district": "Челябинск", "lat": 55.100316, "lng": 61.241394, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077171470704"}, {"id": "street_70030076949156792", "name": "улица Дегтярёва, 29", "district": "Металлургический", "lat": 55.266866, "lng": 61.397406, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076949156792"}, {"id": "street_70030076949156812", "name": "Трудовая улица, 9А", "district": "Металлургический", "lat": 55.267059, "lng": 61.398915, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076949156812"}, {"id": "street_70030077200203392", "name": "улица Дегтярёва, 40А", "district": "Металлургический", "lat": 55.267028, "lng": 61.395207, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077200203392"}, {"id": "street_70030077086531740", "name": "улица Сталеваров, 14", "district": "Металлургический", "lat": 55.267189, "lng": 61.401765, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077086531740"}, {"id": "street_70030077148754954", "name": "улица Вахтангова, 7", "district": "Металлургический", "lat": 55.269495, "lng": 61.389636, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077148754954"}, {"id": "street_70030077200478209", "name": "Павелецкая улица, 16", "district": "Металлургический", "lat": 55.270672, "lng": 61.395029, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077200478209"}, {"id": "street_70030077064939384", "name": "Комсомольская улица, 48А", "district": "Челябинск", "lat": 55.060564, "lng": 61.513854, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077064939384"}, {"id": "street_70030077195457306", "name": "Челябинская улица, 20В", "district": "Советский", "lat": 55.040451, "lng": 61.378751, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077195457306"}, {"id": "street_70030077195457204", "name": "улица Громова, 5А", "district": "Советский", "lat": 55.039712, "lng": 61.380442, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077195457204"}, {"id": "street_70030077195457407", "name": "улица Громова, 9", "district": "Советский", "lat": 55.03882, "lng": 61.382924, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077195457407"}, {"id": "street_70030077036359833", "name": "улица Макаренко, 11", "district": "Челябинск", "lat": 55.112829, "lng": 61.595458, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077036359833"}, {"id": "street_70030076188357481", "name": "Озёрная улица, 5", "district": "Челябинск", "lat": 55.0459, "lng": 61.486537, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076188357481"}, {"id": "street_70030077197479550", "name": "улица Лермонтова, 26", "district": "Советский", "lat": 55.036293, "lng": 61.375164, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077197479550"}, {"id": "street_70030077064939419", "name": "Комсомольская улица, 33", "district": "Челябинск", "lat": 55.055381, "lng": 61.521433, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077064939419"}, {"id": "street_70030077179325244", "name": "Пионерская улица, 9", "district": "Центральный", "lat": 55.065132, "lng": 61.261402, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077179325244"}, {"id": "street_70030076993279923", "name": "улица Кожевникова, 39", "district": "Челябинск", "lat": 55.122377, "lng": 61.609846, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076993279923"}, {"id": "street_70030076980498452", "name": "улица Маяковского, 14", "district": "Челябинск", "lat": 55.109595, "lng": 61.60243, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076980498452"}, {"id": "street_70030076980158038", "name": "улица Дзержинского, 18", "district": "Челябинск", "lat": 55.104033, "lng": 61.606938, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076980158038"}, {"id": "street_70030076965452828", "name": "Челябинск", "district": "Челябинск", "lat": 55.112512, "lng": 61.616716, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076965452828"}, {"id": "street_70030077085399360", "name": "Челябинск", "district": "Челябинск", "lat": 55.103172, "lng": 61.615674, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077085399360"}, {"id": "street_70030077166407956", "name": "Челябинск", "district": "Челябинск", "lat": 55.114611, "lng": 61.627099, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077166407956"}, {"id": "street_70030076277441325", "name": "Строительная улица, 26", "district": "Челябинск", "lat": 55.287285, "lng": 61.317486, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076277441325"}, {"id": "street_70030077085944887", "name": "Челябинск", "district": "Челябинск", "lat": 55.133944, "lng": 61.65482, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077085944887"}, {"id": "street_70030076888647515", "name": "Челябинск", "district": "Челябинск", "lat": 55.132986, "lng": 61.655122, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076888647515"}, {"id": "street_70030077037566232", "name": "Челябинск", "district": "Челябинск", "lat": 55.188475, "lng": 61.151774, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077037566232"}, {"id": "street_70030077037566227", "name": "Челябинск", "district": "Челябинск", "lat": 55.188514, "lng": 61.151747, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077037566227"}, {"id": "street_70030076888615315", "name": "Челябинск", "district": "Челябинск", "lat": 55.132852, "lng": 61.656455, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076888615315"}, {"id": "street_70030077158612624", "name": "Челябинск", "district": "Челябинск", "lat": 55.133483, "lng": 61.658534, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077158612624"}, {"id": "street_70030077158612627", "name": "Челябинск", "district": "Челябинск", "lat": 55.132526, "lng": 61.65942, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077158612627"}, {"id": "street_70030077158612631", "name": "Челябинск", "district": "Челябинск", "lat": 55.132526, "lng": 61.66114, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077158612631"}, {"id": "street_70030076985007685", "name": "Челябинск", "district": "Челябинск", "lat": 54.990779, "lng": 61.476022, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076985007685"}, {"id": "street_70030077093841129", "name": "Свердловская улица, 1А", "district": "Челябинск", "lat": 55.342208, "lng": 61.337647, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077093841129"}, {"id": "street_70030076995889982", "name": "Свердловская улица, 2А", "district": "Челябинск", "lat": 55.344694, "lng": 61.341569, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030076995889982"}, {"id": "street_70030077149968984", "name": "Челябинск", "district": "Челябинск", "lat": 55.351939, "lng": 61.352175, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077149968984"}, {"id": "street_70030077106619650", "name": "Челябинск", "district": "Челябинск", "lat": 54.916766, "lng": 61.450247, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077106619650"}, {"id": "street_70030077157852798", "name": "Челябинск", "district": "Челябинск", "lat": 54.79339, "lng": 61.230909, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077157852798"}, {"id": "street_70030077078230763", "name": "Челябинск", "district": "Челябинск", "lat": 54.759839, "lng": 61.30995, "gisUrl": "https://2gis.ru/chelyabinsk/geo/70030077078230763"}];
  var DISTRICT_POLYGONS = [{"name": "Калининский", "color": "#3b82f6", "coords": [[55.17082, 61.29215], [55.17341, 61.28886], [55.184, 61.29625], [55.19048, 61.39697], [55.18672, 61.44404], [55.18431, 61.43856], [55.17386, 61.40776]]}, {"name": "Курчатовский", "color": "#a855f7", "coords": [[55.18365, 61.3845], [55.18365, 61.27447], [55.19049, 61.27013], [55.20951, 61.26685], [55.23764, 61.28214], [55.23694, 61.35836], [55.19051, 61.39416], [55.18387, 61.39664]]}, {"name": "Ленинский", "color": "#f97316", "coords": [[55.09811, 61.48829], [55.11827, 61.42013], [55.1239, 61.42055], [55.13677, 61.42509], [55.14366, 61.42908], [55.14675, 61.43138], [55.1501, 61.43691], [55.1491, 61.44314], [55.14315, 61.45374], [55.12717, 61.47107], [55.10371, 61.49231]]}, {"name": "Металлургический", "color": "#ef4444", "coords": [[55.23085, 61.38512], [55.23563, 61.36737], [55.23693, 61.36431], [55.2404, 61.36353], [55.2471, 61.36631], [55.26457, 61.37605], [55.27213, 61.39093], [55.27307, 61.39706], [55.26902, 61.40473], [55.24271, 61.4131]]}, {"name": "Советский", "color": "#eab308", "coords": [[55.03349, 61.37508], [55.08266, 61.32846], [55.11422, 61.34384], [55.11834, 61.34655], [55.14512, 61.38143], [55.15944, 61.40114], [55.1625, 61.4232], [55.06835, 61.40106], [55.03603, 61.38332]]}, {"name": "Тракторозаводский", "color": "#06b6d4", "coords": [[55.15826, 61.4427], [55.17715, 61.41994], [55.20053, 61.47447], [55.19714, 61.48443], [55.17725, 61.52526], [55.16835, 61.54158], [55.1581, 61.45746]]}, {"name": "Центральный", "color": "#ec4899", "coords": [[55.06286, 61.2591], [55.17385, 61.25322], [55.17843, 61.25572], [55.1726, 61.42225], [55.17037, 61.4267]]}];

  var customStreetSpots = [];
  var streetPresenceMap = {};
  var activeDistrict = 'Все';
  var searchQuery = '';
  var activeQuickFilter = 'all';
  var selectedSpotId = null;
  var streetMap = null;
  var streetDistrictsLayer = null;
  var streetMarkersLayer = null;
  var streetMarkersById = {};
  var currentRadarMode = 'clubs';
  var TableMarkerClass = null;
  var FAVORITES_KEY = 'tt_street_favorites_v1';

  function getFavoriteIds() {
    try {
      var raw = localStorage.getItem(FAVORITES_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveFavoriteIds(ids) {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
    } catch (e) {}
  }

  function isFavoriteSpot(spotId) {
    return getFavoriteIds().indexOf(spotId) !== -1;
  }

  window.toggleStreetFavorite = function(spotId, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (!spotId) return;
    var ids = getFavoriteIds();
    var idx = ids.indexOf(spotId);
    if (idx === -1) ids.push(spotId);
    else ids.splice(idx, 1);
    saveFavoriteIds(ids);
    if (typeof vibrate === 'function') vibrate('light');
    renderStreetSection();
    if (streetMap && streetMarkersById[spotId] && streetMarkersById[spotId].isPopupOpen && streetMarkersById[spotId].isPopupOpen()) {
      streetMarkersById[spotId].openPopup();
    }
  };

  function ensureTableMarkerClass() {
    if (TableMarkerClass || typeof L === 'undefined') return TableMarkerClass;
    TableMarkerClass = L.CircleMarker.extend({
      options: {
        tableState: 'free'
      },
      _updatePath: function() {
        var renderer = this._renderer;
        if (!renderer || !renderer._ctx) {
          L.CircleMarker.prototype._updatePath.call(this);
          return;
        }
        var ctx = renderer._ctx;
        var p = this._point;
        var z = this._map ? this._map.getZoom() : 12;
        var r = z >= 15 ? 8.5 : (z >= 13 ? 7 : 5.5);
        var h = r * 2.3;
        var st = this.options.tableState || 'free';
        var fill = st === 'busy' ? '#22c55e' : (st === 'plan' ? '#f59e0b' : '#10b981');
        var cy = p.y - h * 0.62;

        ctx.save();
        // Тень на земле в точке геолокации
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 0.5, r * 0.65, r * 0.25, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
        ctx.fill();

        // Аккуратная капля-пин геолокации
        ctx.beginPath();
        ctx.arc(p.x, cy, r, Math.PI * 0.82, Math.PI * 0.18, false);
        ctx.quadraticCurveTo(p.x + r * 0.6, cy + r * 1.15, p.x, p.y);
        ctx.quadraticCurveTo(p.x - r * 0.6, cy + r * 1.15, p.x - r * Math.cos(Math.PI * 0.18), cy + r * Math.sin(Math.PI * 0.18));
        ctx.closePath();

        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = z >= 13 ? 1.8 : 1.4;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        // Белая точка в центре пина
        ctx.beginPath();
        ctx.arc(p.x, cy, r * 0.36, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();
      }
    });
    return TableMarkerClass;
  }

  function getMergedSpots() {
    var byId = {};
    var list = [];
    DEFAULT_STREET_SPOTS.forEach(function(s) {
      byId[s.id] = s;
      list.push(s);
    });
    customStreetSpots.forEach(function(s) {
      if (!s || !s.id) return;
      if (byId[s.id]) {
        var idx = list.indexOf(byId[s.id]);
        if (idx !== -1) list[idx] = s;
      } else {
        list.push(s);
      }
      byId[s.id] = s;
    });
    return list;
  }

  function streetSortKey(name) {
    if (!name) return '';
    return String(name)
      .replace(/^\s*(улица|ул\.?|проспект|пр-т|пр\.?|переулок|пер\.?|бульвар|бул\.?|шоссе|набережная|наб\.?|площадь|пл\.?)\s+/i, '')
      .trim()
      .toLowerCase();
  }

  window.getStreetSpotById = function(id) {
    if (!id) return null;
    var all = getMergedSpots();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  };

  window.getRadarLocTitle = function(loc) {
    if (typeof LOCATION_NAMES !== 'undefined' && LOCATION_NAMES[loc]) return LOCATION_NAMES[loc];
    if (typeof LOCATIONS !== 'undefined' && LOCATIONS[loc]) return LOCATIONS[loc].name;
    var spot = window.getStreetSpotById(loc);
    return spot ? spot.name : loc;
  };

  window.switchRadarMode = function(mode) {
    currentRadarMode = mode === 'street' ? 'street' : 'clubs';
    var btnClubs = document.getElementById('radar-tab-btn-clubs');
    var btnStreet = document.getElementById('radar-tab-btn-street');
    var clubsEl = document.getElementById('radar-clubs-content');
    var streetEl = document.getElementById('radar-street-content');

    if (btnClubs) btnClubs.classList.toggle('active', currentRadarMode === 'clubs');
    if (btnStreet) btnStreet.classList.toggle('active', currentRadarMode === 'street');
    if (clubsEl) clubsEl.style.display = currentRadarMode === 'clubs' ? 'flex' : 'none';
    if (streetEl) streetEl.style.display = currentRadarMode === 'street' ? 'flex' : 'none';

    if (typeof vibrate === 'function') vibrate('light');
    if (currentRadarMode === 'street') {
      initStreetMap();
      renderStreetSection();
      setTimeout(function() {
        if (streetMap) streetMap.invalidateSize();
      }, 120);
    }
  };

  function initStreetMap() {
    var mapEl = document.getElementById('street-map');
    if (!mapEl || streetMap || typeof L === 'undefined') return;
    streetMap = L.map(mapEl, {
      center: [55.1644, 61.4368],
      zoom: 12,
      preferCanvas: true,
      zoomControl: true,
      attributionControl: false
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(streetMap);
    streetDistrictsLayer = L.layerGroup().addTo(streetMap);
    streetMarkersLayer = L.layerGroup().addTo(streetMap);
  }

  function renderDistrictBoundaries() {
    if (!streetMap || !streetDistrictsLayer || typeof L === 'undefined') return;
    streetDistrictsLayer.clearLayers();
    DISTRICT_POLYGONS.forEach(function(dp) {
      var isSelected = activeDistrict === dp.name;
      var isAll = activeDistrict === 'Все';
      if (!isAll && !isSelected) return;
      var poly = L.polygon(dp.coords, {
        color: dp.color,
        weight: isSelected ? 3 : 2,
        opacity: isSelected ? 0.95 : 0.75,
        fillColor: dp.color,
        fillOpacity: isSelected ? 0.14 : 0.08,
        dashArray: isSelected ? null : '5, 4',
        interactive: false
      });
      poly.addTo(streetDistrictsLayer);
    });
  }

  function renderStreetMapMarkers(spots) {
    if (!streetMap || !streetMarkersLayer || typeof L === 'undefined') return;
    renderDistrictBoundaries();
    streetMarkersLayer.clearLayers();
    streetMarkersById = {};
    var TMarker = ensureTableMarkerClass();

    spots.forEach(function(spot) {
      if (!spot.lat || !spot.lng) return;
      var st = streetPresenceMap[spot.id] || { players: [], plans: [] };
      var count = (st.players || []).length;
      var plansCount = (st.plans || []).length;
      var tState = count > 0 ? 'busy' : (plansCount > 0 ? 'plan' : 'free');

      var marker;
      if (count > 0) {
        var liveIcon = L.divIcon({
          className: 'street-live-marker',
          html: '<div class="street-live-pin"><span class="street-live-pulse"></span><span class="street-live-badge">🏓 ' + count + '</span></div>',
          iconSize: [48, 28],
          iconAnchor: [24, 14]
        });
        marker = L.marker([spot.lat, spot.lng], {
          icon: liveIcon,
          zIndexOffset: 1000
        });
      } else {
        marker = new TMarker([spot.lat, spot.lng], {
          radius: 13,
          tableState: tState,
          stroke: false,
          fill: false
        });
      }

      var isFav = isFavoriteSpot(spot.id);
      var favBtnStyle = isFav
        ? 'padding:6px 8px; border-radius:8px; background:#f59e0b; color:#ffffff; border:1px solid #f59e0b; font-weight:700; font-size:11px; cursor:pointer;'
        : 'padding:6px 8px; border-radius:8px; background:rgba(245,158,11,0.12); color:#f59e0b; border:1px solid rgba(245,158,11,0.4); font-weight:700; font-size:11px; cursor:pointer;';

      var popupHtml =
        '<div style="min-width:195px; font-family:Inter,sans-serif;">' +
          '<div style="font-weight:800; font-size:13px; margin-bottom:3px; color:#34d399;">🏓 Теннисный стол</div>' +
          '<div style="font-size:12px; font-weight:600; line-height:1.3; margin-bottom:5px; color:#f8fafc;"><span style="color:#94a3b8;">Адрес:</span> ' + cleanHtml(spot.name) + '</div>' +
          '<div style="font-size:11px; color:#94a3b8; margin-bottom:8px;">Сейчас: <b style="color:#10b981;">' + count + '</b></div>' +
          '<div style="display:flex; gap:6px; align-items:center;">' +
            '<button onclick="selectStreetSpot(\'' + escapeJS(spot.id) + '\', false); focusStreetCard(\'' + escapeJS(spot.id) + '\')" style="flex:1; padding:6px 8px; border:none; border-radius:8px; background:linear-gradient(135deg,#10b981,#059669); color:#ffffff; font-weight:700; font-size:11px; cursor:pointer;">Выбрать</button>' +
            (spot.gisUrl ? '<a href="' + cleanHtml(spot.gisUrl) + '" target="_blank" rel="noopener" style="padding:6px 8px; border-radius:8px; background:rgba(16,185,129,0.12); color:#10b981; border:1px solid rgba(16,185,129,0.35); font-weight:700; font-size:11px; text-decoration:none;">Маршрут</a>' : '') +
            '<button onclick="toggleStreetFavorite(\'' + escapeJS(spot.id) + '\', event)" title="В избранное" style="' + favBtnStyle + '">' + (isFav ? '★' : '☆') + '</button>' +
          '</div>' +
        '</div>';

      marker.bindTooltip(cleanHtml(spot.name), { direction: 'top', offset: [0, -10] });
      marker.on('click', function() {
        selectStreetSpot(spot.id, false);
      });
      marker.addTo(streetMarkersLayer);
      streetMarkersById[spot.id] = marker;
    });
  }

  function fitMapToVisibleMarkers() {
    if (!streetMap || !streetMarkersLayer) return;
    var latlngs = [];
    streetMarkersLayer.eachLayer(function(l) {
      if (l.getLatLng) latlngs.push(l.getLatLng());
    });
    if (latlngs.length > 1) {
      streetMap.fitBounds(L.latLngBounds(latlngs), { padding: [20, 20], maxZoom: 15 });
    } else if (latlngs.length === 1) {
      streetMap.setView(latlngs[0], 15);
    }
  }

  window.selectStreetSpot = function(spotId, panToMap) {
    if (!spotId) return;
    selectedSpotId = spotId;
    renderSelectedSpotCard();
    renderFavoritesBar();
    var spot = window.getStreetSpotById(spotId);
    if (panToMap && spot && spot.lat && spot.lng) {
      initStreetMap();
      if (streetMap) {
        streetMap.setView([spot.lat, spot.lng], 16, { animate: true });
        var m = streetMarkersById[spotId];
        if (m) m.openPopup();
      }
    }
  };

  window.clearSelectedStreetSpot = function() {
    selectedSpotId = null;
    renderSelectedSpotCard();
    renderFavoritesBar();
  };

  window.focusStreetMapSpot = function(spotId) {
    selectStreetSpot(spotId, true);
    var mapEl = document.getElementById('street-map');
    if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  window.focusStreetCard = function(spotId) {
    selectStreetSpot(spotId, false);
    var card = document.getElementById('street-selected-spot');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  window.toggleStreetDistrictDropdown = function(ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var dd = document.getElementById('street-district-dropdown');
    var menu = document.getElementById('street-district-menu');
    var btn = document.getElementById('street-district-btn');
    if (!dd || !menu) return;
    var isOpen = dd.classList.contains('open');
    closeAddressSuggestions();
    if (isOpen) {
      dd.classList.remove('open');
      menu.style.display = 'none';
      if (btn) btn.setAttribute('aria-expanded', 'false');
    } else {
      dd.classList.add('open');
      menu.style.display = 'block';
      if (btn) btn.setAttribute('aria-expanded', 'true');
    }
  };

  function closeStreetDistrictDropdown() {
    var dd = document.getElementById('street-district-dropdown');
    var menu = document.getElementById('street-district-menu');
    var btn = document.getElementById('street-district-btn');
    if (dd) dd.classList.remove('open');
    if (menu) menu.style.display = 'none';
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function closeAddressSuggestions() {
    var sugEl = document.getElementById('street-address-suggestions');
    if (sugEl) {
      sugEl.style.display = 'none';
      sugEl.innerHTML = '';
    }
  }

  window.setStreetDistrictFilter = function(district) {
    activeDistrict = district || 'Все';
    closeStreetDistrictDropdown();
    if (typeof vibrate === 'function') vibrate('light');
    renderStreetSection();
    fitMapToVisibleMarkers();
  };

  window.setStreetQuickFilter = function(mode) {
    activeQuickFilter = mode || 'all';
    if (typeof vibrate === 'function') vibrate('light');
    renderStreetSection();
    fitMapToVisibleMarkers();
  };

  function highlightMatch(text, query) {
    var safe = cleanHtml(text || '');
    if (!query) return safe;
    var lower = text.toLowerCase();
    var qLower = query.toLowerCase();
    var idx = lower.indexOf(qLower);
    if (idx === -1) return safe;
    return cleanHtml(text.slice(0, idx)) + '<mark>' + cleanHtml(text.slice(idx, idx + query.length)) + '</mark>' + cleanHtml(text.slice(idx + query.length));
  }

  function renderAddressSuggestions() {
    var sugEl = document.getElementById('street-address-suggestions');
    if (!sugEl) return;
    var q = (searchQuery || '').trim().toLowerCase();
    if (!q) {
      sugEl.style.display = 'none';
      sugEl.innerHTML = '';
      return;
    }

    var allSpots = getMergedSpots();
    var pool = activeDistrict === 'Все' ? allSpots : allSpots.filter(function(s) { return s.district === activeDistrict; });
    var matches = [];
    pool.forEach(function(s) {
      var nameLower = (s.name || '').toLowerCase();
      var keyLower = streetSortKey(s.name);
      var idx = nameLower.indexOf(q);
      if (idx !== -1 || keyLower.indexOf(q) !== -1) {
        var score = keyLower.indexOf(q) === 0 ? 0 : (idx === 0 ? 1 : 2);
        matches.push({ spot: s, score: score });
      }
    });

    matches.sort(function(a, b) {
      if (a.score !== b.score) return a.score - b.score;
      return streetSortKey(a.spot.name).localeCompare(streetSortKey(b.spot.name), 'ru', { numeric: true });
    });

    var top = matches.slice(0, 8);
    if (top.length === 0) {
      sugEl.innerHTML = '<div class="street-suggestion-item" style="cursor:default; color:var(--text-muted);">Адреса не найдены</div>';
      sugEl.style.display = 'block';
      return;
    }

    sugEl.innerHTML = top.map(function(item) {
      var s = item.spot;
      return (
        '<button type="button" class="street-suggestion-item" onclick="pickStreetSuggestion(\'' + escapeJS(s.id) + '\')">' +
          '<span class="street-suggestion-name">' + highlightMatch(s.name, searchQuery.trim()) + '</span>' +
          '<span class="street-suggestion-dist">' + cleanHtml(s.district || '') + '</span>' +
        '</button>'
      );
    }).join('');
    sugEl.style.display = 'block';
  }

  window.onStreetSearchInput = function(val) {
    searchQuery = val || '';
    var clearBtn = document.getElementById('street-search-clear');
    if (clearBtn) clearBtn.style.display = searchQuery.trim() ? 'flex' : 'none';
    renderAddressSuggestions();
    renderStreetSection();
  };

  window.onStreetSearchFocus = function() {
    closeStreetDistrictDropdown();
    if ((searchQuery || '').trim()) renderAddressSuggestions();
  };

  window.clearStreetSearch = function() {
    searchQuery = '';
    var inputEl = document.getElementById('street-address-search');
    if (inputEl) inputEl.value = '';
    var clearBtn = document.getElementById('street-search-clear');
    if (clearBtn) clearBtn.style.display = 'none';
    closeAddressSuggestions();
    renderStreetSection();
    fitMapToVisibleMarkers();
  };

  window.pickStreetSuggestion = function(spotId) {
    var spot = window.getStreetSpotById(spotId);
    if (!spot) return;
    searchQuery = spot.name;
    var inputEl = document.getElementById('street-address-search');
    if (inputEl) {
      inputEl.value = spot.name;
      inputEl.blur();
    }
    var clearBtn = document.getElementById('street-search-clear');
    if (clearBtn) clearBtn.style.display = 'flex';
    closeAddressSuggestions();
    renderStreetSection();
    selectStreetSpot(spot.id, true);
  };

  document.addEventListener('click', function(ev) {
    var dd = document.getElementById('street-district-dropdown');
    if (dd && !dd.contains(ev.target)) closeStreetDistrictDropdown();
    var sw = document.querySelector('.street-search-wrap');
    if (sw && !sw.contains(ev.target)) closeAddressSuggestions();
  });

  window.toggleStreetCard = function(spotId) {
    var card = document.getElementById('street-card-' + spotId);
    if (card) card.classList.toggle('expanded');
    if (typeof vibrate === 'function') vibrate('light');
  };

  function renderFavoritesBar() {
    var barEl = document.getElementById('street-favorites-bar');
    if (!barEl) return;
    var favIds = getFavoriteIds();
    var allSpots = getMergedSpots();
    var favSpots = [];
    favIds.forEach(function(fid) {
      var found = allSpots.find(function(s) { return s.id === fid; });
      if (found) favSpots.push(found);
    });

    if (favSpots.length === 0) {
      barEl.style.display = 'none';
      barEl.innerHTML = '';
      return;
    }

    var chipsHtml = favSpots.map(function(spot) {
      var st = streetPresenceMap[spot.id] || { players: [], plans: [] };
      var cnt = (st.players || []).length;
      var activeCls = selectedSpotId === spot.id ? ' active' : '';
      return (
        '<button type="button" class="street-fav-chip' + activeCls + '" onclick="focusStreetMapSpot(\'' + escapeJS(spot.id) + '\')">' +
          '<span>★ ' + cleanHtml(spot.name) + '</span>' +
          (cnt > 0 ? '<span class="street-fav-chip-cnt">' + cnt + '</span>' : '') +
        '</button>'
      );
    }).join('');

    barEl.innerHTML =
      '<div class="street-favorites-title">★ Ваши избранные адреса</div>' +
      '<div class="street-favorites-chips">' + chipsHtml + '</div>';
    barEl.style.display = 'flex';
  }

  function renderSelectedSpotCard() {
    var container = document.getElementById('street-selected-spot');
    if (!container) return;
    if (!selectedSpotId) {
      container.innerHTML =
        '<div class="street-empty-hint">' +
          '📍 Нажмите на любую метку на карте или выберите улицу в поиске выше — здесь откроется карточка стола, где можно отметиться и сохранить адрес в избранное.' +
        '</div>';
      return;
    }

    var spot = window.getStreetSpotById(selectedSpotId);
    if (!spot) {
      selectedSpotId = null;
      renderSelectedSpotCard();
      return;
    }

    var myUid = typeof getVerifiedUserId === 'function' ? getVerifiedUserId() : null;
    var st = streetPresenceMap[spot.id] || { players: [], plans: [] };
    var players = st.players || [];
    var plans = st.plans || [];
    var count = players.length;

    var amIHere = false;
    var playersHtml = '';
    if (count === 0) {
      playersHtml = '<span class="empty-note">Пока свободно</span>';
    } else {
      players.forEach(function(p) {
        var pUid = p.uid || '';
        if (myUid && pUid === myUid) amIHere = true;
        var tStr = typeof formatDuration === 'function' ? formatDuration(p.time) : '';
        playersHtml += '<div class="player-row"><span class="clickable-name" onclick="showUserInfoModal(\'' + escapeJS(pUid) + '\')">' + cleanHtml(p.name || 'Игрок') + '</span><span style="font-size:11px; color:var(--text-muted);">' + tStr + '</span></div>';
      });
    }

    var amIPlanning = false;
    var plansHtml = '';
    if (plans.length === 0) {
      plansHtml = '<span class="empty-note">Никто не планировал</span>';
    } else {
      plans.forEach(function(pl) {
        var plUid = pl.uid || '';
        if (myUid && plUid === myUid) amIPlanning = true;
        var untilStr = typeof formatUntil === 'function' ? formatUntil(pl.planTime) : '';
        plansHtml += '<div class="player-row"><span class="clickable-name" onclick="showUserInfoModal(\'' + escapeJS(plUid) + '\')">' + cleanHtml(pl.name || 'Игрок') + '</span><span style="font-size:11px; color:var(--accent-amber);">' + untilStr + '</span></div>';
      });
    }

    var joinBtn = amIHere
      ? '<button class="btn btn-leave" onclick="streetLeave(\'' + escapeJS(spot.id) + '\')">Освободить</button>'
      : '<button class="btn btn-join" onclick="streetCheckIn(\'' + escapeJS(spot.id) + '\')">Я уже здесь</button>';

    var planBtn = amIPlanning
      ? '<button class="btn btn-leave" onclick="cancelPlan(\'' + escapeJS(spot.id) + '\')">Отменить план</button>'
      : '<button class="btn btn-plan" onclick="handlePlanClick(\'' + escapeJS(spot.id) + '\')">Буду позже...</button>';

    var badgeCls = count > 0 ? 'counter active' : 'counter';
    var suf = typeof getPlayersCountSuffix === 'function' ? getPlayersCountSuffix(count) : 'игроков';
    var isFav = isFavoriteSpot(spot.id);

    container.innerHTML =
      '<div class="card street-spot-card street-selected-card expanded" id="street-card-' + cleanHtml(spot.id) + '">' +
        '<div class="street-selected-head">' +
          '<div style="min-width:0; flex:1;">' +
            '<div class="street-selected-kicker">🏓 Теннисный стол · ' + cleanHtml(spot.district || 'Челябинск') + '</div>' +
            '<div class="street-selected-title">' + cleanHtml(spot.name) + '</div>' +
          '</div>' +
          '<div class="street-selected-actions-top">' +
            '<span class="' + badgeCls + '">' + count + ' ' + suf + '</span>' +
            '<button type="button" class="street-fav-toggle-btn' + (isFav ? ' is-fav' : '') + '" onclick="toggleStreetFavorite(\'' + escapeJS(spot.id) + '\', event)">' + (isFav ? '★ В избранном' : '☆ В избранное') + '</button>' +
            '<button type="button" class="street-close-selected-btn" onclick="clearSelectedStreetSpot()" aria-label="Закрыть карточку">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="street-quick-links">' +
          (spot.gisUrl ? '<a class="btn-plan street-mini-btn" href="' + cleanHtml(spot.gisUrl) + '" target="_blank" rel="noopener">🗺 Маршрут 2ГИС</a>' : '') +
          '<button class="btn-plan street-mini-btn" onclick="inviteToStreetSpot(\'' + escapeJS(spot.id) + '\')">📣 Позвать играть</button>' +
        '</div>' +
        '<div class="section-label">Сейчас играют:</div>' +
        '<div class="player-list">' + playersHtml + '</div>' +
        '<div class="section-label">Собираются прийти:</div>' +
        '<div class="player-list">' + plansHtml + '</div>' +
        '<div class="action-group">' + joinBtn + planBtn + '</div>' +
      '</div>';
  }

  function renderStreetSection() {
    var allSpots = getMergedSpots();
    var districts = [];
    allSpots.forEach(function(s) {
      if (s.district && districts.indexOf(s.district) === -1) districts.push(s.district);
    });
    districts.sort(function(a, b) { return a.localeCompare(b, 'ru'); });

    var labelEl = document.getElementById('street-district-label');
    var menuEl = document.getElementById('street-district-menu');
    if (labelEl) {
      var activeCnt = activeDistrict === 'Все'
        ? allSpots.length
        : allSpots.filter(function(s) { return s.district === activeDistrict; }).length;
      labelEl.innerText = (activeDistrict === 'Все' ? 'Все районы' : activeDistrict) + ' (' + activeCnt + ')';
    }
    if (menuEl) {
      var menuHtml =
        '<button type="button" class="street-dropdown-option' + (activeDistrict === 'Все' ? ' active' : '') + '" onclick="setStreetDistrictFilter(\'Все\')">' +
          '<span>Все районы</span><span class="street-dropdown-opt-cnt">' + allSpots.length + '</span>' +
        '</button>';
      districts.forEach(function(d) {
        var cnt = allSpots.filter(function(s) { return s.district === d; }).length;
        menuHtml +=
          '<button type="button" class="street-dropdown-option' + (activeDistrict === d ? ' active' : '') + '" onclick="setStreetDistrictFilter(\'' + escapeJS(d) + '\')">' +
            '<span>' + cleanHtml(d) + '</span><span class="street-dropdown-opt-cnt">' + cnt + '</span>' +
          '</button>';
      });
      menuEl.innerHTML = menuHtml;
    }

    var favIds = getFavoriteIds();
    var activePlayersSpotsCount = 0;
    allSpots.forEach(function(s) {
      var st = streetPresenceMap[s.id];
      if (st && st.players && st.players.length > 0) activePlayersSpotsCount++;
    });
    var favCntEl = document.getElementById('street-fav-count');
    if (favCntEl) favCntEl.innerText = favIds.filter(function(id) { return !!window.getStreetSpotById(id); }).length;
    var actCntEl = document.getElementById('street-active-count');
    if (actCntEl) actCntEl.innerText = activePlayersSpotsCount;

    ['all', 'favorites', 'active'].forEach(function(m) {
      var tab = document.getElementById('street-qtab-' + m);
      if (tab) tab.classList.toggle('active', activeQuickFilter === m);
    });

    var filtered = activeDistrict === 'Все'
      ? allSpots.slice()
      : allSpots.filter(function(s) { return s.district === activeDistrict; });

    if (activeQuickFilter === 'favorites') {
      filtered = filtered.filter(function(s) { return favIds.indexOf(s.id) !== -1; });
    } else if (activeQuickFilter === 'active') {
      filtered = filtered.filter(function(s) {
        var st = streetPresenceMap[s.id];
        return st && st.players && st.players.length > 0;
      });
    }

    var q = (searchQuery || '').trim().toLowerCase();
    if (q) {
      filtered = filtered.filter(function(s) {
        return (s.name || '').toLowerCase().indexOf(q) !== -1;
      });
    }

    renderStreetMapMarkers(filtered);

    var countEl = document.getElementById('street-spots-count');
    if (countEl) countEl.innerText = filtered.length;

    renderFavoritesBar();
    renderSelectedSpotCard();
  }

  window.streetCheckIn = function(spotId) {
    var uid = typeof getVerifiedUserId === 'function' ? getVerifiedUserId() : null;
    if (!uid || typeof currentUserProfile === 'undefined' || !currentUserProfile) {
      if (typeof promptAuthRedirect === 'function') promptAuthRedirect('Войдите, чтобы отметиться за уличным столом.');
      else if (typeof customAlert === 'function') customAlert('Сначала авторизуйтесь в клубе!');
      return;
    }
    if (window.isTableActionRunning) return;
    window.isTableActionRunning = true;

    var spot = window.getStreetSpotById(spotId);
    var now = Date.now();

    db.runTransaction(function(t) {
      return t.get(db.collection('locations').doc(spotId)).then(function(doc) {
        var tP = doc.exists ? (doc.data().players || []) : [];
        var tPl = doc.exists ? (doc.data().plans || []) : [];
        var fFn = function(p) { return (p.uid || p) !== uid; };
        tP = tP.filter(fFn);
        tPl = tPl.filter(fFn);
        tP.unshift({
          name: currentUserProfile.name || 'Игрок',
          time: now,
          uid: uid,
          avatarSvg: currentUserProfile.avatarSvg || '',
          maxLimitMs: (typeof DEFAULT_LIMIT_MS !== 'undefined' ? DEFAULT_LIMIT_MS : 7200000)
        });
        t.set(db.collection('locations').doc(spotId), { players: tP, plans: tPl }, { merge: true });
      });
    }).then(function() {
      if (typeof vibrate === 'function') vibrate('medium');
      if (typeof canSendTgAlert === 'function' && canSendTgAlert('status_checkin_' + spotId + '_' + uid)) {
        var label = spot ? spot.name : spotId;
        var linkLine = (spot && spot.gisUrl) ? ('\n📍 Карта: ' + spot.gisUrl) : '';
        if (typeof sendTelegramAlert === 'function') {
          sendTelegramAlert('🏓 игрок <b>' + cleanHtml(currentUserProfile.name || 'Игрок') + '</b> уже на точке <b>' + cleanHtml(label) + '</b>!' + linkLine + '\n\nКто составит компанию?');
        }
      }
      window.isTableActionRunning = false;
    }).catch(function() {
      window.isTableActionRunning = false;
    });
  };

  window.streetLeave = function(spotId) {
    var uid = typeof getVerifiedUserId === 'function' ? getVerifiedUserId() : null;
    if (!uid) return;
    if (window.isTableActionRunning) return;
    window.isTableActionRunning = true;

    db.runTransaction(function(t) {
      return t.get(db.collection('locations').doc(spotId)).then(function(doc) {
        if (!doc.exists) return;
        var p = (doc.data().players || []).filter(function(pl) { return (pl.uid || pl) !== uid; });
        t.set(db.collection('locations').doc(spotId), { players: p }, { merge: true });
      });
    }).then(function() {
      if (typeof vibrate === 'function') vibrate('light');
      window.isTableActionRunning = false;
    }).catch(function() {
      window.isTableActionRunning = false;
    });
  };

  window.inviteToStreetSpot = function(spotId) {
    var spot = window.getStreetSpotById(spotId);
    if (!spot) return;
    var selectEl = document.getElementById('challenge-loc-select');
    if (selectEl) {
      var existing = selectEl.querySelector('option[value="' + spotId + '"]');
      if (!existing) {
        var opt = document.createElement('option');
        opt.value = spotId;
        opt.textContent = spot.name;
        selectEl.appendChild(opt);
      }
      selectEl.value = spotId;
    }
    if (typeof openChallengeModal === 'function') openChallengeModal();
  };

  window.openStreetSpotModal = function() {
    if (typeof isSuperAdmin === 'function' && !isSuperAdmin()) return;
    if (typeof openModalSmoothly === 'function') openModalSmoothly('street-spot-modal');
  };

  window.saveStreetSpot = function() {
    if (typeof isSuperAdmin === 'function' && !isSuperAdmin()) return;
    var name = (document.getElementById('street-spot-name').value || '').trim();
    var district = (document.getElementById('street-spot-district').value || '').trim() || 'Челябинск';
    var gisUrl = (document.getElementById('street-spot-gis').value || '').trim();
    var lat = parseFloat(document.getElementById('street-spot-lat').value);
    var lng = parseFloat(document.getElementById('street-spot-lng').value);

    if ((isNaN(lat) || isNaN(lng)) && gisUrl) {
      var decoded = decodeURIComponent(gisUrl);
      var m = decoded.match(/(\d{2}\.\d+),\s*(\d{2}\.\d+)/);
      if (m) {
        var v1 = parseFloat(m[1]), v2 = parseFloat(m[2]);
        if (v1 > 58 && v2 < 58) { lng = v1; lat = v2; }
        else { lat = v1; lng = v2; }
      }
    }

    if (!name || isNaN(lat) || isNaN(lng)) {
      if (typeof customAlert === 'function') customAlert('Укажите адрес и координаты (или вставьте ссылку с координатами).');
      return;
    }

    var id = 'street_' + Date.now();
    db.collection('street_spots').doc(id).set({
      id: id,
      name: name,
      district: district,
      lat: lat,
      lng: lng,
      gisUrl: gisUrl,
      createdAt: Date.now()
    }).then(function() {
      if (typeof closeModalSmoothly === 'function') closeModalSmoothly('street-spot-modal');
      ['street-spot-name', 'street-spot-desc', 'street-spot-gis', 'street-spot-lat', 'street-spot-lng'].forEach(function(fid) {
        var el = document.getElementById(fid);
        if (el) el.value = '';
      });
      if (typeof customAlert === 'function') customAlert('✅ Адрес добавлен на карту!');
    }).catch(function(e) {
      if (typeof customAlert === 'function') customAlert('Ошибка сохранения: ' + e.message);
    });
  };

  function startStreetListeners() {
    if (typeof db === 'undefined') return;
    db.collection('street_spots').onSnapshot(function(snap) {
      var list = [];
      snap.forEach(function(doc) {
        var d = doc.data();
        if (d) { d.id = d.id || doc.id; list.push(d); }
      });
      customStreetSpots = list;
      if (currentRadarMode === 'street') renderStreetSection();
    }, function() {});

    db.collection('locations').onSnapshot(function(snap) {
      var nextMap = {};
      snap.forEach(function(doc) {
        if (doc.id && doc.id.indexOf('street_') === 0) {
          nextMap[doc.id] = doc.data() || { players: [], plans: [] };
        }
      });
      streetPresenceMap = nextMap;
      if (currentRadarMode === 'street') renderStreetSection();
    }, function() {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      setTimeout(startStreetListeners, 700);
    });
  } else {
    setTimeout(startStreetListeners, 30);
  }

  /* =====================================================
   * ГЕОЛОКАЦИЯ — найти ближайший стол
   * ===================================================*/
  function haversineDist(lat1, lng1, lat2, lng2) {
    var R = 6371000;
    var dLat = (lat2 - lat1) * Math.PI / 180;
    var dLng = (lng2 - lng1) * Math.PI / 180;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  var userLocationMarker = null;

  window.findNearestStreetSpot = function() {
    var btn = document.getElementById('street-qtab-nearby');
    if (!navigator.geolocation) {
      var msg = 'Геолокация не поддерживается браузером.';
      if (typeof customAlert === 'function') customAlert(msg); else alert(msg);
      return;
    }
    if (btn) { btn.textContent = '⏳ Определяю...'; btn.disabled = true; }

    navigator.geolocation.getCurrentPosition(function(pos) {
      var lat = pos.coords.latitude;
      var lng = pos.coords.longitude;

      // Убедимся, что карта инициализирована
      initStreetMap();

      // Маркер «Вы здесь»
      if (streetMap) {
        if (userLocationMarker) { userLocationMarker.remove(); }
        userLocationMarker = L.circleMarker([lat, lng], {
          radius: 10, color: '#3b82f6', fillColor: '#3b82f6',
          fillOpacity: 0.9, weight: 3
        }).addTo(streetMap).bindPopup('<b style="color:#3b82f6;">📍 Вы здесь</b>');
      }

      // Найти ближайший стол с координатами
      var spots = getMergedSpots().filter(function(s) { return s.lat && s.lng; });
      var nearest = null;
      var minDist = Infinity;
      spots.forEach(function(s) {
        var d = haversineDist(lat, lng, s.lat, s.lng);
        if (d < minDist) { minDist = d; nearest = s; }
      });

      if (btn) { btn.textContent = '📍 Рядом'; btn.disabled = false; }

      if (!nearest) {
        var m2 = 'Столы поблизости не найдены.';
        if (typeof customAlert === 'function') customAlert(m2); else alert(m2);
        return;
      }

      var distM = Math.round(minDist);
      var distStr = distM >= 1000 ? (distM / 1000).toFixed(1) + ' км' : distM + ' м';

      // Лететь на карту: показать и пользователя, и стол
      if (streetMap) {
        streetMap.fitBounds([[lat, lng], [nearest.lat, nearest.lng]], { padding: [40, 40], maxZoom: 16 });
      }

      // Выбрать стол (карточка снизу)
      selectStreetSpot(nearest.id, false);

      // Обновить кикер карточки с дистанцией
      setTimeout(function() {
        var kicker = document.querySelector('.street-selected-kicker');
        if (kicker) kicker.textContent = '🏓 Ближайший стол · ' + distStr + ' от вас';
        var card = document.getElementById('street-selected-spot');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 80);

    }, function(err) {
      if (btn) { btn.textContent = '📍 Рядом'; btn.disabled = false; }
      var errMsg = err.code === 1 ? 'Доступ к геолокации запрещён. Разрешите в настройках браузера.' :
                   err.code === 2 ? 'Местоположение недоступно.' :
                                    'Истекло время определения местоположения.';
      if (typeof customAlert === 'function') customAlert(errMsg); else alert(errMsg);
    }, { timeout: 10000, maximumAge: 60000 });
  };

})();
