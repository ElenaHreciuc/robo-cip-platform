/* Single public activity catalogue, shared by server and browser. */
(function(g){'use strict';
const modules={
  "algoritmi-lingvistici": {
    "title": "Algoritmi lingvistici și emoții",
    "subtitle": "Mesaje „buguite”, reguli și excepții, etichetare (ML simplificat) și discuții despre emoții.",
    "heroTag": "Limbaj · ML · mesaje",
    "heroImage": "/assets/img/robo_algoritmi.png",
    "cardClass": "module-algoritmi-card",
    "items": [
      {
        "missionId": "parser-propozitii",
        "pill": "Parser de propoziții",
        "miniLabel": "Subiect · predicat · sens",
        "image": "/assets/img/robo_algoritmi.png",
        "tagline": "Împarți propoziții pe părți și verifici dacă sensul rămâne clar.",
        "bullets": [
          "Subliniezi verbele și subiectele.",
          "Arăți cum se schimbă sensul când schimbi ordinea.",
          "Clarifici propoziții ambigue."
        ],
        "creative": "Provocare: găsește o propoziție cu 2 sensuri și repar-o.",
        "pageHref": "/resources/parser-propozitii.html",
        "resources": []
      },
      {
        "missionId": "eticheteaza-lumea",
        "pill": "Etichetează lumea",
        "miniLabel": "ML simplificat · categorii",
        "image": "/assets/img/robo_algoritmi.png",
        "tagline": "Înveți un „model” simplu să grupeze obiecte după criterii.",
        "bullets": [
          "Alegi 3 criterii.",
          "Etichetezi 10 obiecte.",
          "Discuți despre criterii nedrepte."
        ],
        "creative": "Provocare: schimbă criteriul și compară deciziile.",
        "pageHref": "/resources/eticheteaza-lumea.html",
        "resources": []
      },
      {
        "missionId": "clinica-mesaje",
        "pill": "Clinica de mesaje",
        "miniLabel": "Empatie · ton · claritate",
        "image": "/assets/img/robo_algoritmi.png",
        "tagline": "Rescrii mesaje astfel încât să fie clare, respectuoase și utile.",
        "bullets": [
          "Identifici un mesaj care poate răni.",
          "Îl rescrii empatic.",
          "Explici schimbările."
        ],
        "creative": "Provocare: propune 2 variante – una scurtă și una super clară.",
        "pageHref": "/resources/clinica-mesaje.html",
        "resources": []
      },
      {
        "missionId": "laborator-emotii",
        "pill": "Laborator emoții",
        "miniLabel": "Emoții · context · nuanțe",
        "image": "/assets/img/robo_algoritmi.png",
        "tagline": "Explorezi cum se schimbă emoția în funcție de context și cuvinte.",
        "bullets": [
          "Asociezi emoții cu situații.",
          "Compari 2 contexte.",
          "Găsești cuvinte care schimbă tonul."
        ],
        "creative": "Provocare: rescrie aceeași propoziție în 3 tonuri diferite.",
        "pageHref": "/resources/laborator-emotii.html",
        "resources": []
      },
      {
        "missionId": "reflection-talk",
        "pill": "Jurnal de reflecție",
        "miniLabel": "Metacogniție · explicații",
        "image": "/assets/img/robo_algoritmi.png",
        "tagline": "Reflectezi asupra a ce ai învățat și cum ai explica altcuiva.",
        "bullets": [
          "Ce a fost ușor și greu?",
          "Dă un exemplu de regulă/excepție.",
          "Cum îmbunătățești data viitoare?"
        ],
        "creative": "Provocare: explică în 30 secunde ce e o excepție.",
        "pageHref": "/resources/reflection-talk.html",
        "resources": []
      },
      {
        "missionId": "transformari-cuvinte",
        "pill": "Mașina cuvintelor",
        "miniLabel": "Reguli · excepții",
        "image": "/assets/img/robo_algoritmi.png",
        "tagline": "Transformă cuvinte și repară o regulă care nu funcționează mereu.",
        "bullets": [
          "Citește provocarea pentru vârsta ta.",
          "Construiește și testează soluția.",
          "Explică rezultatul și salvează."
        ],
        "creative": "Explică ce ai schimbat și ce ai observat.",
        "pageHref": "/resources/transformari-cuvinte.html",
        "resources": []
      }
    ]
  },
  "cartografie-digitala": {
    "title": "Hărți și Sateliți",
    "subtitle": "Lucrezi cu hărți 5×5, trasee de robot, misiuni și decizii responsabile.",
    "heroTag": "Trasee · mediu · reciclare",
    "heroImage": "/assets/img/robo_cartografie.png",
    "cardClass": "module-cartografie-card",
    "items": [
      {
        "missionId": "harta-grid",
        "pill": "Harta Grid 5×5",
        "miniLabel": "Trasee · coordonate",
        "image": "/assets/img/robo_cartografie.png",
        "tagline": "Ajută robotul să ajungă la țintă, pas cu pas.",
        "bullets": [
          "Găsește robotul și ținta.",
          "Apasă săgețile pentru traseu.",
          "Rulează și repară dacă ai greșit."
        ],
        "creative": "Desenează și tu o hartă mică.",
        "pageHref": "/resources/harta-grid.html",
        "resources": []
      },
      {
        "missionId": "sateliti-pamant",
        "pill": "Sateliți și Pământul",
        "miniLabel": "Observații · imagini",
        "image": "/assets/img/robo_cartografie.png",
        "tagline": "Privește orașul Suceava de sus și descoperă locuri cunoscute.",
        "bullets": [
          "Deschide imaginea orașului.",
          "Găsește un parc sau un râu.",
          "Spune ce ai observat."
        ],
        "creative": "Spune ce ai descoperit în activitate.",
        "pageHref": "/resources/sateliti-pamant.html",
        "resources": []
      },
      {
        "missionId": "jurnal-meteo",
        "pill": "Vremea și observațiile",
        "miniLabel": "Meteo · măsurători",
        "image": "/assets/img/robo_cartografie.png",
        "tagline": "Privește norii și spune cum este vremea.",
        "bullets": [
          "Privește harta norilor.",
          "Compară două zone.",
          "Scrie cum este vremea."
        ],
        "creative": "Spune ce ai descoperit în activitate.",
        "pageHref": "/resources/jurnal-meteo.html",
        "resources": []
      },
      {
        "missionId": "reciclare-materiale",
        "pill": "Reciclare și materiale",
        "miniLabel": "Resurse · deșeuri",
        "image": "/assets/img/robo_cartografie.png",
        "tagline": "Alege materialul și sortează corect deșeurile.",
        "bullets": [
          "Recunoaște materialul.",
          "Alege containerul potrivit.",
          "Verifică răspunsul."
        ],
        "creative": "Spune ce ai descoperit în activitate.",
        "pageHref": "/resources/reciclare-materiale.html",
        "resources": []
      },
      {
        "missionId": "ecosisteme",
        "pill": "Ecosisteme și biodiversitate",
        "miniLabel": "Plante · viețuitoare",
        "image": "/assets/img/robo_cartografie.png",
        "tagline": "Recunoaște pădurile și câmpurile din imagini.",
        "bullets": [
          "Găsește o pădure și un câmp.",
          "Compară culorile.",
          "Spune ce este diferit."
        ],
        "creative": "Spune ce ai descoperit în activitate.",
        "pageHref": "/resources/ecosisteme.html",
        "resources": []
      },
      {
        "missionId": "misiunea-satelitului",
        "pill": "Misiunea Satelitului",
        "miniLabel": "Navigare · stabilitate",
        "image": "/assets/img/robo_cartografie.png",
        "tagline": "Condu robotul la platformă și pregătește baza satelitului.",
        "bullets": [
          "Citește provocarea pentru vârsta ta.",
          "Construiește și testează soluția.",
          "Explică rezultatul și salvează."
        ],
        "creative": "Explică ce ai schimbat și ce ai observat.",
        "pageHref": "/resources/misiunea-satelitului.html",
        "resources": []
      },
      {
        "missionId": "gradinarul-digital",
        "pill": "Grădinarul Digital",
        "miniLabel": "Exemple · observații",
        "image": "/assets/img/robo_cartografie.png",
        "tagline": "Compară frunze și testează limitele clasificării după aspect.",
        "bullets": [
          "Citește provocarea pentru vârsta ta.",
          "Construiește și testează soluția.",
          "Explică rezultatul și salvează."
        ],
        "creative": "Explică ce ai schimbat și ce ai observat.",
        "pageHref": "/resources/gradinarul-digital.html",
        "resources": []
      }
    ]
  },
  "proiectare-3d": {
    "title": "Orașe și Poduri 3D",
    "subtitle": "Construiești în 3D: orașe, poduri, transformări și gândire spațială.",
    "heroTag": "Forme · stabilitate · origami",
    "heroImage": "/assets/img/robo_3d.png",
    "cardClass": "module-proiectare-card",
    "items": [
      {
        "missionId": "constructor-3d",
        "pill": "Constructor 3D",
        "miniLabel": "Niveluri · volum",
        "image": "/assets/img/robo_3d.png",
        "tagline": "Construiești un oraș 3D pe niveluri și explici alegerile.",
        "bullets": [
          "Alegi elemente.",
          "Le plasezi pe niveluri.",
          "Testezi stabilitatea."
        ],
        "creative": "Provocare: proiectează un mini-oraș cu 3 zone.",
        "pageHref": "/resources/constructor-3d.html",
        "resources": []
      },
      {
        "missionId": "pod-inteligent",
        "pill": "Podul Inteligent",
        "miniLabel": "Inginerie · structuri",
        "image": "/assets/img/robo_3d.png",
        "tagline": "Proiectezi un pod, reglezi susținerile și compari solicitări într-un model educațional.",
        "bullets": [
          "Ajustezi parametrii.",
          "Observi și calculezi.",
          "Verifici obiectivul."
        ],
        "creative": "Provocare: explică și îmbunătățește soluția.",
        "pageHref": "/resources/pod-inteligent.html",
        "resources": []
      },
      {
        "missionId": "parghii-echilibru",
        "pill": "Pârghii și echilibru",
        "miniLabel": "Fizică · mecanică",
        "image": "/assets/img/robo_3d.png",
        "tagline": "Experimentezi cu forțe, brațe și echilibru folosind un model de pârghie.",
        "bullets": [
          "Ajustezi parametrii.",
          "Observi și calculezi.",
          "Verifici obiectivul."
        ],
        "creative": "Provocare: explică și îmbunătățește soluția.",
        "pageHref": "/resources/parghii-echilibru.html",
        "resources": []
      },
      {
        "missionId": "lumina-umbre",
        "pill": "Lumina și umbrele",
        "miniLabel": "Optică · geometrie",
        "image": "/assets/img/robo_3d.png",
        "tagline": "Modifici sursa și obiectul, apoi estimezi matematic lungimea umbrei.",
        "bullets": [
          "Ajustezi parametrii.",
          "Observi și calculezi.",
          "Verifici obiectivul."
        ],
        "creative": "Provocare: explică și îmbunătățește soluția.",
        "pageHref": "/resources/lumina-umbre.html",
        "resources": []
      },
      {
        "missionId": "corpuri-geometrice",
        "pill": "Atelierul corpurilor",
        "miniLabel": "Volum · arii",
        "image": "/assets/img/robo_3d.png",
        "tagline": "Construiești corpuri geometrice și calculezi volumul și aria totală.",
        "bullets": [
          "Ajustezi parametrii.",
          "Observi și calculezi.",
          "Verifici obiectivul."
        ],
        "creative": "Provocare: explică și îmbunătățește soluția.",
        "pageHref": "/resources/corpuri-geometrice.html",
        "resources": []
      },
      {
        "missionId": "masina-transformari",
        "pill": "Mașina de transformări",
        "miniLabel": "2D → 3D · forme",
        "image": "/assets/img/robo_3d.png",
        "tagline": "Transformi forme și înțelegi cum apar volumele.",
        "bullets": [
          "Alegi o formă 2D.",
          "Aplici transformări.",
          "Obții un volum 3D."
        ],
        "creative": "Provocare: creează 2 obiecte din aceeași formă.",
        "pageHref": "/resources/masina-transformari.html",
        "resources": []
      },
      {
        "missionId": "robot-origami-3d",
        "pill": "Robot Origami 3D",
        "miniLabel": "Rețele · pliere",
        "image": "/assets/img/robo_3d.png",
        "tagline": "Explorează plierea unei rețele de cub pentru capul unui robot.",
        "bullets": [
          "Citește provocarea pentru vârsta ta.",
          "Construiește și testează soluția.",
          "Explică rezultatul și salvează."
        ],
        "creative": "Explică ce ai schimbat și ce ai observat.",
        "pageHref": "/resources/robot-origami-3d.html",
        "resources": []
      },
      {
        "missionId": "harta-spatiului-3d",
        "pill": "Harta Spațiului 3D",
        "miniLabel": "Coordonate · niveluri",
        "image": "/assets/img/robo_3d.png",
        "tagline": "Programează deplasări pe două niveluri și compară rutele.",
        "bullets": [
          "Citește provocarea pentru vârsta ta.",
          "Construiește și testează soluția.",
          "Explică rezultatul și salvează."
        ],
        "creative": "Explică ce ai schimbat și ce ai observat.",
        "pageHref": "/resources/harta-spatiului-3d.html",
        "resources": []
      }
    ]
  },
  "programare-vizuala": {
    "title": "Sunete și Animații",
    "subtitle": "Sunete, animații și misiuni STEAM inspirate din viața reală.",
    "heroTag": "Tipare · STEAM · animații",
    "heroImage": "/assets/img/robo_programare.png",
    "cardClass": "module-programare-card",
    "items": [
      {
        "missionId": "laborator-ritmuri",
        "pill": "Laborator ritmuri",
        "miniLabel": "Ritm · înălțime · creație",
        "image": "/assets/img/robo_programare.png",
        "tagline": "Compari ritmuri la aceeași înălțime, apoi creezi variante libere.",
        "bullets": [
          "Alegi misiune ghidată sau creație liberă.",
          "Construiești și asculți ritmurile A și B.",
          "Explici ce ai modificat."
        ],
        "creative": "Provocare: creează un ritm care exprimă o emoție.",
        "pageHref": "/resources/laborator-ritmuri.html",
        "resources": []
      },
      {
        "missionId": "constructor-povesti",
        "pill": "Constructor povești",
        "miniLabel": "Scene · sunete · decizii",
        "image": "/assets/img/robo_programare.png",
        "tagline": "Construiești scene cu efecte sincronizate și două continuări ale poveștii.",
        "bullets": [
          "Alegi scenele și sunetele.",
          "Potrivești momentele și duratele.",
          "La 9–10 ani testezi două ramuri."
        ],
        "creative": "",
        "pageHref": "/resources/constructor-povesti.html",
        "resources": []
      },
      {
        "missionId": "semafor-sonor",
        "pill": "Semaforul sonor",
        "miniLabel": "Sunet · faze · algoritmi",
        "image": "/assets/img/robo_programare.png",
        "tagline": "Rulezi un semafor didactic cu faze și semnale sonore, apoi creezi un mesaj animat.",
        "bullets": [
          "Reglezi timpii în simulare.",
          "Observi schimbarea fazelor.",
          "Editezi și redai două cadre."
        ],
        "creative": "Provocare: explică regula și rezultatul colegilor.",
        "pageHref": "/resources/semafor-sonor.html",
        "resources": []
      },
      {
        "missionId": "alerta-meteo-steam",
        "pill": "Alerta meteo",
        "miniLabel": "Date · sunete · animație",
        "image": "/assets/img/robo_programare.png",
        "tagline": "Transformi precipitațiile sau vântul în sunete și construiești un buletin animat.",
        "bullets": [
          "Formulezi o predicție.",
          "Compari datele și sunetele.",
          "Creezi un mesaj în două cadre."
        ],
        "creative": "Provocare: explică regula și rezultatul colegilor.",
        "pageHref": "/resources/alerta-meteo-steam.html",
        "resources": []
      },
      {
        "missionId": "economisim-apa",
        "pill": "Economisim apa",
        "miniLabel": "Consum evitat · sunet · mesaj",
        "image": "/assets/img/robo_programare.png",
        "tagline": "Compari robinetul deschis cu robinetul închis și comunici consumul evitat.",
        "bullets": [
          "Calculezi la un debit constant.",
          "Asculți diferența dintre cele două situații.",
          "Creezi un mesaj animat propriu."
        ],
        "creative": "Provocare: explică regula și rezultatul colegilor.",
        "pageHref": "/resources/economisim-apa.html",
        "resources": []
      },
      {
        "missionId": "scratchjr-steam",
        "pill": "Scratch online – Animații STEAM",
        "miniLabel": "Model local · proiect Scratch",
        "image": "/assets/img/robo_programare.png",
        "tagline": "Testezi un model pregătitor, apoi construiești și explici proiectul în Scratch.",
        "bullets": [
          "Repari numărul de repetiții.",
          "Recreezi programul în Scratch.",
          "Prezinți produsul pentru revizuire."
        ],
        "creative": "Provocare: o poveste animată despre siguranță, vreme sau economisirea apei.",
        "pageHref": "/resources/scratchjr-steam.html",
        "resources": []
      },
      {
        "missionId": "orchestra-inteligenta",
        "pill": "Orchestra Inteligentă",
        "miniLabel": "Sunete · exemple noi · clasificare",
        "image": "/assets/img/robo_programare.png",
        "tagline": "Etichetezi exemple sonore și testezi alte exemple într-un model didactic.",
        "bullets": [
          "Asculți surse sonore distincte.",
          "Antrenezi și compari etichetele.",
          "Testezi exemple nefolosite la antrenare."
        ],
        "creative": "Explică ce ai schimbat și ce ai observat.",
        "pageHref": "/resources/orchestra-inteligenta.html",
        "resources": []
      }
    ]
  }
};
const soundActivities=[
  {
    "missionId": "studiou-efecte-sonore",
    "pill": "Studioul de efecte sonore",
    "miniLabel": "Timbru · durată · intensitate",
    "image": "/assets/img/robo_programare.png",
    "tagline": "Construiești o secvență din efecte sonore, obiecte și pauze.",
    "bullets": [
      "Alegi și editezi efectele.",
      "Asculți secvența.",
      "Compari și explici alegerile."
    ],
    "creative": "Creează, compară și explică alegerile tale.",
    "pageHref": "/resources/studiou-efecte-sonore.html",
    "resources": [],
    "durationMinutes": 30
  },
  {
    "missionId": "povestea-care-se-aude",
    "pill": "Povestea care se aude",
    "miniLabel": "Scene · sincronizare",
    "image": "/assets/img/robo_programare.png",
    "tagline": "Regizezi scene și sincronizezi efectele sonore cu acțiunile.",
    "bullets": [
      "Construiești scenele.",
      "Potrivești momentele sonore.",
      "Încerci un final alternativ."
    ],
    "creative": "Creează, compară și explică alegerile tale.",
    "pageHref": "/resources/povestea-care-se-aude.html",
    "resources": [],
    "durationMinutes": 30
  },
  {
    "missionId": "desene-care-canta",
    "pill": "Desene care cântă",
    "miniLabel": "Înălțime · timp · reprezentare",
    "image": "/assets/img/robo_programare.png",
    "tagline": "Desenezi sunete și pauze într-o partitură grafică pe care o poți asculta.",
    "bullets": [
      "Așezi sunetele pe desen.",
      "Repeți un motiv.",
      "Compari două variante."
    ],
    "creative": "Creează, compară și explică alegerile tale.",
    "pageHref": "/resources/desene-care-canta.html",
    "resources": [],
    "durationMinutes": 30
  },
  {
    "missionId": "depaneaza-orchestra",
    "pill": "Depanează orchestra",
    "miniLabel": "Predicție · ritm · depanare",
    "image": "/assets/img/robo_programare.png",
    "tagline": "Găsești și repari lovituri sau pauze schimbate într-un ritm.",
    "bullets": [
      "Scrii predicția.",
      "Asculți și repari.",
      "Explici regula."
    ],
    "creative": "Creează, compară și explică alegerile tale.",
    "pageHref": "/resources/depaneaza-orchestra.html",
    "resources": [],
    "durationMinutes": 30
  },
  {
    "missionId": "detectivul-ecoului",
    "pill": "Detectivul ecoului",
    "miniLabel": "Sunet · reflecție · întârziere",
    "image": "/assets/img/robo_programare.png",
    "tagline": "Explorezi ecoul și compari întârzierile aceluiași sunet.",
    "bullets": [
      "Reglezi întârzierea.",
      "Compari două variante.",
      "Explici ce se repetă."
    ],
    "creative": "Creează, compară și explică alegerile tale.",
    "pageHref": "/resources/detectivul-ecoului.html",
    "resources": [],
    "durationMinutes": 30
  },
  {
    "missionId": "harta-sonora",
    "pill": "Harta sonoră a școlii",
    "miniLabel": "Hartă · mediu · observație",
    "image": "/assets/img/robo_programare.png",
    "tagline": "Construiești hărți sonore pentru pauză și pentru timpul orei.",
    "bullets": [
      "Așezi sunetele pe hartă.",
      "Marchezi un loc liniștit.",
      "Propui o îmbunătățire."
    ],
    "creative": "Creează, compară și explică alegerile tale.",
    "pageHref": "/resources/harta-sonora.html",
    "resources": [],
    "durationMinutes": 30
  },
  {
    "missionId": "robotul-cu-reactii-sonore",
    "pill": "Robotul cu reacții sonore",
    "miniLabel": "Evenimente · condiții · semnale",
    "image": "/assets/img/robo_programare.png",
    "tagline": "Programezi sunete și mesaje pentru trei evenimente ale unui joc.",
    "bullets": [
      "Construiești regulile.",
      "Testezi fiecare eveniment.",
      "Încerci jocul cu un coleg."
    ],
    "creative": "Creează, compară și explică alegerile tale.",
    "pageHref": "/resources/robotul-cu-reactii-sonore.html",
    "resources": [],
    "durationMinutes": 30
  },
  {
    "missionId": "povestea-ta-melodia-mea",
    "pill": "Povestea ta – Melodia mea",
    "miniLabel": "250 de cuvinte · cvintă · partitură",
    "image": "/assets/img/robo_programare.png",
    "tagline": "Scrii o poveste de 250 de cuvinte și creezi o melodie simplă cu partitură și explicații muzicale.",
    "bullets": [
      "Scrii povestea și alegi trei momente.",
      "Generezi și modifici melodia.",
      "Urmărești partitura și compari variante."
    ],
    "creative": "Creează, compară și explică alegerile tale.",
    "pageHref": "/resources/povestea-ta-melodia-mea.html",
    "resources": [],
    "durationMinutes": 60
  }
];
modules['programare-vizuala'].items.push(...soundActivities);
modules['programare-vizuala'].subtitle='Creezi efecte sonore, povești animate, desene muzicale și melodii cu partitură.';
const aliases={
  "copy-paste-logic": "transformari-cuvinte",
  "povestea-algoritmului": "constructor-povesti",
  "programatorul-de-gramatica": "parser-propozitii",
  "debugging-creativ": "clinica-mesaje",
  "robotul-care-recunoaste-emotii": "laborator-emotii",
  "robot-navigator": "harta-grid",
  "robotul-ecologist": "reciclare-materiale",
  "constructor-orase-3d": "constructor-3d",
  "podul-inteligent": "pod-inteligent"
};
const workshops=[
  {
    "id": "student-journey",
    "title": "Călătoria lui ROBO-CIP",
    "description": "Trei etape: descoperire, investigație, prototip.",
    "url": "/student-journey.html"
  },
  {
    "id": "creative-center",
    "title": "Misiuni creative",
    "description": "Posterul viitorului, ROBO-CIP inventator, Orașul sunetelor.",
    "url": "/creative-center.html"
  },
  {
    "id": "free-sandbox",
    "title": "Explorare liberă",
    "description": "Umbre în mișcare, Turnul stabil, Consum responsabil.",
    "url": "/free-sandbox.html"
  },
  {
    "id": "interdisciplinar-hub",
    "title": "Hub interdisciplinar",
    "description": "Cartier sigur, Stație meteo creativă, Podul comunității.",
    "url": "/interdisciplinar-hub.html"
  },
  {
    "id": "story-engine",
    "title": "Povești interactive",
    "description": "Pădurea senzorilor, Misiunea râului, Muzeul viitorului.",
    "url": "/story-engine.html"
  }
];
const ages=['7-8','8-9','9-10'];
const items=Object.entries(modules).flatMap(([moduleId,mod])=>mod.items.map(item=>({...item,moduleId,title:item.pill})));
function resolve(id,moduleId){if(id==='masina-transformari'&&moduleId==='algoritmi-lingvistici')id='transformari-cuvinte';return items.find(x=>x.missionId===(aliases[id]||id))||null}
function link(item,age){const u=new URL(item.pageHref,'https://inventopia.local');u.searchParams.set('moduleId',item.moduleId);u.searchParams.set('missionId',item.missionId);u.searchParams.set('age',ages.includes(age)?age:ages[0]);return u.pathname+u.search}
function missions(){return items.map(x=>({id:x.missionId,moduleId:x.moduleId,title:x.title,ageRange:'7–10 ani',ageTracks:ages,durationMinutes:x.durationMinutes||30,stepsShort:x.bullets,creativePrompt:x.creative,aliases:Object.keys(aliases).filter(a=>aliases[a]===x.missionId),resources:[{label:x.title,url:x.pageHref}]}))}
const api={modules,items,aliases,workshops,ages,resolve,link,missions};
if(typeof module==='object'&&module.exports)module.exports=api;else g.InventopiaCatalog=api;
})(typeof window==='object'?window:globalThis);
