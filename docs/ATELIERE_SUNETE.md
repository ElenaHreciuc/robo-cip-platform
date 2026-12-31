# Sunete și Animații — ateliere creative

Modulul conține 15 activități: cele șapte activități existente și opt ateliere interactive noi. Catalogul comun, API-ul misiunilor, selecția vârstei și portofoliul folosesc aceleași identificatoare.

| Atelier | Produs | Progresie 7–8 → 8–9 → 9–10 ani |
| --- | --- | --- |
| Studioul de efecte sonore | Secvență de efecte cu început, durată și intensitate; înregistrare proprie opțională | 3 efecte din 2 surse → 4 efecte și pauză → 5 efecte, pauză și intensități diferite |
| Povestea care se aude | Scene animate cu efecte sincronizate și final alternativ | 2 scene → 3 scene și modificarea unui moment sonor → 4 scene și final alternativ |
| Desene care cântă | Partitură grafică editabilă, export SVG, variante A/B | 4 sunete și pauză → 3 înălțimi și variante A/B → motiv de 4 pași repetat |
| Depanează orchestra | Predicție și ritm reparat | 1 diferență → 2 diferențe → 3 diferențe și explicarea repetiției |
| Detectivul ecoului | Model cu întârziere, ecouri atenuate și variante A/B | Recunoașterea ecoului → două întârzieri → distanță estimată prin drumul dus–întors |
| Harta sonoră a școlii | Două hărți, sunete pe locuri și un loc liniștit | 3 locuri → pauză și oră → propunere de îmbunătățire |
| Robotul cu reacții sonore | Trei reguli eveniment–sunet–simbol–mesaj | Un eveniment testat → toate evenimentele și sunete distincte → test cu coleg și explicație |
| Povestea ta – Melodia mea | Poveste de 250 de cuvinte, melodie, partitură, MusicXML și WAV | Creație cu sprijin → comparație A/B → justificarea alegerilor |

## Povestea ta – Melodia mea

Elevul scrie textul; titlul nu intră în numărătoarea de 250 de cuvinte. Cratima sau apostroful din interiorul unui cuvânt leagă o singură unitate de numărare. Sunt disponibile întrebări de sprijin și împărțirea textului în trei fragmente de lucru. La 7–8 ani, profesorul poate împărți activitatea în două sesiuni.

Elevul confirmă atmosfera pentru început, întâmplare și final. Generatorul algoritmic combină aceste alegeri cu o variație determinată de text. Nu realizează analiză semantică a emoțiilor și nu înlocuiește autorul poveștii.

Melodia este monodică, cu opt măsuri de patru timpi în 4/4: două pentru început, patru pentru întâmplare și două pentru final. În modul de introducere folosește Do4 și Sol4. Modul de extindere adaugă Re4, Mi4 și Fa4. Cvinta perfectă are cinci trepte și șapte semitonuri. Fragmentul Do–Re–Mi–Fa–Sol nu este prezentat drept gamă pentatonică.

Modelul simbolic din `sound-model.js` este singura sursă pentru redare, partitura SVG, MusicXML și WAV. Notele pot fi înlocuite cu alte înălțimi sau pauze fără schimbarea duratelor. Completarea cere o partitură actualizată și cel puțin o cvintă. Pătrimea are un timp, doimea doi și nota întreagă patru, în măsura aleasă. Notele sună în aceeași ordine în care sunt afișate.

## Salvare și evaluare

Modelele, textele, partitura și variantele A/B se salvează automat prin mecanismul Inventopia existent, separat pentru fiecare vârstă. Copia JSON și restaurarea din portofoliu includ atelierele. Înregistrarea proprie este opțională, limitată la 128 KB și inclusă în copia locală. Nu este necesar microfonul.

Verificarea produselor creative controlează cerințele observabile și marchează produsul ca fiind completat pentru revizuire, fără a evalua automat originalitatea sau valoarea literară. Depanarea ritmului și identificarea ecoului au criterii obiective; explicațiile rămân pentru discuția cu profesorul.

Sunetul pornește numai printr-o acțiune a elevului. Există oprire, controlul volumului, descrieri vizuale și navigare cu tastatura pentru partitură și desen. Pierderea focalizării sau părăsirea paginii oprește redarea. Preferința pentru mișcare redusă este respectată. Nivelurile hărții sunt procente de redare, nu măsurători în decibeli.

În modelul ecoului, distanța estimată este `d = v × t / 2`, folosind aproximativ 343 m/s pentru aer la 20 °C. Modelul presupune o reflexie dus–întors și nu constituie o măsurare efectuată cu microfonul.

S-a corectat și verificarea semaforului pentru 7–8 ani: timpul ales trebuie să fie de minimum șase secunde și cel puțin egal cu timpul necesar pietonului în simulare.

## Validare

`npm test` include pornirea tuturor celor 108 combinații misiune–vârstă, restaurare, export/import, cerințe corecte și incorecte, izolare între vârste, partitură și evenimente audio comune, MusicXML, antet și durată PCM/WAV, editarea notelor, protejarea textelor și rutele HTTP. Testele DOM nu certifică sunetul sau accesibilitatea pe dispozitive fizice Android/iOS.


## Corecțiile activităților inițiale

| Activitate | Modificarea integrată |
| --- | --- |
| Laborator ritmuri | Înălțime identică Do în modul ghidat; timbru și înălțime controlate explicit în creația liberă. Sunetul nu se mai schimbă automat după poziție. Duratele sonore nu depășesc pasul ritmic. Expresivitatea nu este evaluată automat. |
| Constructor povești | Text, efect, durată și moment sonor pentru fiecare scenă; decizie IF/ELSE cu două continuări efectiv redate și testate. Numărul scenelor nu este prezentat drept verificare a coerenței. |
| Semaforul sonor | Două faze cu lumini, deplasarea pietonului și semnale sonore la aceleași momente. Un timp insuficient blochează pornirea traversării în simulare. Editor de două cadre cu texte și efecte. |
| Alerta meteo | Precipitații pe 24 h; reprezentare vizuală și sonificare a unei variabile alese. Densitatea picăturilor sau intensitatea zgomotului este un cod didactic. Editor pentru buletin animat în două cadre. |
| Economisim apa | Comparație cu robinetul deschis, la debit inițial constant, și oprirea sunetului după închidere. L/zi și L pentru intervalul ales. La 9–10 ani, problema indică debitul de 6 L/min, evitând recompensarea creșterii debitului. Editor de mesaj animat. |
| Scratch online | Repetiții și instrucțiuni coerente pentru 2/3/4 deplasări; modelul inițial nu este rezolvat. Separare între verificarea modelului și confirmarea proiectului realizat în Scratch. Bula „spune” este text vizibil, nu voce. Linkul proiectului este opțional. |
| Orchestra Inteligentă | Tobă, clopoțel și pași cu sinteze distincte; pașii au impulsuri repetate. Probele diferă de exemplele de antrenare. Vocea indisponibilă nu este înlocuită cu un ton etichetat drept voce. Modelul folosește caracteristici didactice prestabilite și nu pretinde analiza înregistrărilor. |

Pagina modulului afișează separat accesul rapid la cele șapte ateliere creative, apoi activitatea Povestea ta – Melodia mea, împreună cu un selector de vârstă. Catalogul complet păstrează toate cele 15 activități.

În cele trei activități STEAM, butonul „Verifică datele” verifică numai modelul numeric. Produsul complet necesită predicție, două texte și o alegere sonoră și este marcat pentru revizuire umană. În constructorul de povești și în Scratch se păstrează aceeași distincție între structură și calitatea produsului.

Modelele și notițele mai vechi sunt păstrate. O verificare numerică anterioară nu certifică automat produsul creativ nou: după redeschidere, elevul poate continua cu textele și sunetele lipsă. Controalele care reprezintă un model sunt restaurate din acel model, astfel încât previzualizarea altui cadru să nu invalideze o poveste completată.

`test/sound-originals.test.cjs` adaugă 17 verificări pentru accesul la ateliere, izolarea înălțimii în ritm, faze și semnale sincronizate, oprire, sonificare, consum evitat, ramificații efective, proiect Scratch revizuit uman, probe sonore distincte, voce indisponibilă și compatibilitatea datelor vechi.
