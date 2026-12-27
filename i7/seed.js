// Umumiy namuna baza: universitet. Hamma ism va raqamlar öylab topilgan.
export const UNI = `CREATE TABLE guruh (id INTEGER PRIMARY KEY, nomi TEXT NOT NULL, kurator TEXT);
CREATE TABLE talaba (id INTEGER PRIMARY KEY, ism TEXT NOT NULL, guruh_id INT REFERENCES guruh(id), yil INT, stipendiya INT);
CREATE TABLE fan (id INTEGER PRIMARY KEY, nomi TEXT NOT NULL, soat INT);
CREATE TABLE baho (talaba_id INT REFERENCES talaba(id), fan_id INT REFERENCES fan(id), ball INT CHECK (ball BETWEEN 0 AND 100), PRIMARY KEY (talaba_id, fan_id));
INSERT INTO guruh VALUES (1,'A-101','Karimova'),(2,'B-202','Olimov'),(3,'C-303','Sobirova');
INSERT INTO talaba VALUES (1,'Aziza',1,2005,780000),(2,'Bekzod',1,2006,640000),(3,'Dilnoza',2,2005,920000),(4,'Eldor',2,2004,NULL),(5,'Farida',1,2006,780000),(6,'Jasur',2,2005,640000),(7,'Kamola',NULL,2006,NULL),(8,'Laziz',1,2004,920000);
INSERT INTO fan VALUES (1,'SQL',60),(2,'Algebra',90),(3,'Tarix',30);
INSERT INTO baho VALUES (1,1,95),(1,2,78),(2,1,66),(2,2,54),(3,1,88),(3,3,91),(4,2,47),(5,1,73),(5,3,85),(6,1,59),(6,2,81),(8,1,90),(8,2,84),(8,3,69);`;
export const NOTE = { talaba: 'Kamola hali guruhga biriktirilmagan.', baho: 'Bir satr — bitta talabaning bitta fandan bali.' };
export const DOKON = `CREATE TABLE mijoz (id INTEGER PRIMARY KEY, ism TEXT, shahar TEXT);
CREATE TABLE mahsulot (id INTEGER PRIMARY KEY, nomi TEXT, tur TEXT, narx INT, qoldiq INT);
CREATE TABLE buyurtma (id INTEGER PRIMARY KEY, mijoz_id INT REFERENCES mijoz(id), sana DATE);
CREATE TABLE qator (buyurtma_id INT REFERENCES buyurtma(id), mahsulot_id INT REFERENCES mahsulot(id), soni INT, PRIMARY KEY (buyurtma_id, mahsulot_id));
INSERT INTO mijoz VALUES (1,'Anvar','Qarshi'),(2,'Laylo','Kitob'),(3,'Bekzod','Qarshi'),(4,'Zuhra','Koson');
INSERT INTO mahsulot VALUES (1,'Non','oziq-ovqat',4000,120),(2,'Sut','oziq-ovqat',12000,45),(3,'Guruch','oziq-ovqat',21000,80),(4,'Sovun','xo''jalik',9000,0),(5,'Lampa','xo''jalik',18000,32),(6,'Daftar','kantselyariya',5000,200);
INSERT INTO buyurtma VALUES (101,1,'2026-09-02'),(102,2,'2026-09-02'),(103,1,'2026-09-05'),(104,3,'2026-10-01'),(105,1,'2026-10-12');
INSERT INTO qator VALUES (101,1,2),(101,2,1),(102,1,5),(102,6,10),(103,3,2),(103,5,1),(104,2,3),(104,6,4),(105,1,4),(105,3,1);`;
