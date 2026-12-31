# INVENTOPIA · Aventura STEAM

Platforma educațională a Elenei M. Hreciuc. Slogan: **Descoperă. Construiește. Investighează.**

- Intrare: `/inventopia` — Profesor / Elev / Părinte.
- Toate activitățile elevilor: `/activitati.html` — **28 de misiuni**, pe cele trei grupe 7–8, 8–9, 9–10 ani, și **5 ateliere cu 15 provocări deschise**.
- Portofoliu, export complet și restaurare: `/portofolio.html`.
- Profesor: `/teacher`; resursele de planificare, observațiile și rapoartele sunt protejate de autentificarea existentă.

## Pornire și verificare

```sh
npm ci
npm test
npm start
```

Serverul Express ascultă pe `process.env.PORT` și pe `0.0.0.0`. `DATABASE_URL` este opțional pentru activitățile publice; conturile existente au în continuare integrarea separată cu PostgreSQL. Nu sunt necesare modificări ale bazei de date pentru misiuni.

## Catalog unic

`activity-catalog.js` alimentează meniurile și `/api/learner/missions`. `missions.json` este copia pentru compatibilitate; după schimbarea catalogului rulați `node scripts/sync-catalog.cjs`. Aliasurile istorice sunt rezolvate la URL-uri funcționale; transformările de cuvinte și transformările geometrice au identități distincte.

Inventarul complet, aliasurile și limitele modelelor sunt în [docs/INVENTAR_ACTIVITATI.md](docs/INVENTAR_ACTIVITATI.md).

## Progres și lucrări

`activity-core.js` conectează modelele și răspunsurile la progres, salvare și restaurare. Stările sunt separate pe activitate și grupă de vârstă. Rezultatele verificate în modelele cu răspunsuri determinate sunt distincte de autoevaluare și de produsele creative care necesită revizuire. Sunt păstrate cheile și lucrările din versiunea anterioară.

Salvarea este **locală, în browserul dispozitivului**, și nu constituie sincronizare între conturi, elevi, profesor și părinte. Pentru transfer utilizați exportul și restaurarea. Backupul elevului exclude notele profesorului, parolele și datele conturilor. Restaurarea este validată complet înainte de scriere; înregistrările cu aceeași cheie sunt înlocuite numai prin acțiunea explicită din portofoliu. La eroare de salvare, activitatea rămâne utilizabilă, iar exportul din activitate include și varianta curentă din memorie.

## Verificări

`npm test` include pornirea celor 108 combinații misiune–vârstă în mediul DOM de test, restaurarea modelelor, rezultate corecte și greșite, limitele navigării, clasificare ambiguă, export/restaurare, erori de stocare, compatibilitatea parcursului existent și verificarea rutelor HTTP. Aceste teste nu înlocuiesc inspecția vizuală în browser.

Modelele științifice sunt educaționale și simplificate. Imaginile de hartă, serviciile meteo, Scratch și GeoGebra necesită conexiune pentru conținutul lor extern; exercițiile, modelele locale și salvarea nu solicită cameră sau microfon. Modelul geometric local este disponibil și când GeoGebra nu se încarcă.

## Ateliere creative cu sunete

Modulul Sunete și Animații include 15 activități, dintre care opt ateliere creative noi. Descrierea produselor, progresia pe vârste și modelul comun pentru melodie/partitură sunt în [docs/ATELIERE_SUNETE.md](docs/ATELIERE_SUNETE.md).

Actualizarea activităților inițiale adaugă simulări sonore, editor de două cadre, povești cu ramificații, distincția model–proiect Scratch și exemple sonore noi pentru clasificare. Accesul rapid afișează separat cele șapte ateliere creative. Validare: 219 teste trecute; detalii în [docs/VALIDARE.md](docs/VALIDARE.md).
