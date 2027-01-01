# Oferta și accesul Inventopia – 1 ianuarie 2027

- `npm test`: 238 de teste trecute, fără eșecuri; 16 teste noi pentru oferta și mecanismul de licențiere.
- `/gratuit`: câte o activitate completă din cele patru module, cu legături pentru toate grupele de vârstă.
- `/acces`: module de 49 lei și acces complet la 129 lei; previzualizare fără plăți active.
- Executare SQL în `pg-mem` și verificări HTTP: activare după plată verificată, diferențe de 80/31 lei, expirare păstrată la extindere, sesiuni persistente, maximum două profiluri proprii, separarea familiilor, adrese directe și aliasuri, notificări invalide, duplicate și rambursări înainte/după plată. Identificatorii mari Shopify rămân exacți.
- Nu au fost efectuate cumpărături reale. Confirmarea e-mailurilor și activarea comercială necesită conectarea și verificarea serviciilor externe. Detalii și limite: [MONETIZARE.md](MONETIZARE.md).

---

# Verificarea actualizării – 31 decembrie 2026

- Catalog: 36 de misiuni; modulul Sunete și Animații: 15 activități.
- `npm test`: 222 teste trecute, fără eșecuri. Sunt incluse cele 108 combinații misiune–vârstă și 20 de verificări noi pentru activitățile sonore inițiale.
- Au fost verificate numeric ordinea fazelor și momentul semnalelor, anularea temporizărilor, creșterea densității sonore pentru precipitații, oprirea sunetului apei, consumul evitat, ramificațiile poveștii și diferența dintre probele de antrenare și de test.
- Produsele creative sunt completate pentru revizuire, fără evaluare automată a coerenței, originalității sau expresivității. Verificarea modelului Scratch nu validează proiectul extern.
- Progresul, autoevaluarea și stelele din modul sunt afișate pentru vârsta selectată; rezumatul scenelor se actualizează în timpul editării.
- Browser, aplicația publicată: selectorul de vârstă și cele șapte legături rapide, pornirea ritmului și cele două ramuri ale poveștii animate.
- Datele și notițele vechi sunt păstrate la redeschidere; noile produse sunt completate folosind instrumentele adăugate.

Verificările automate folosesc un DOM și o interfață audio substituită pentru a controla timpii și a inspecta parametrii. Nu certifică dispozitive fizice Android/iOS sau vocile instalate în acestea.

---

## Istoricul validării inițiale

# Verificarea versiunii de test

3 decembrie 2026. Modificările din PR #2 au fost aprobate explicit de Elena Matroana și integrate în `main`. Publicarea inițială a commitului `b3a34b6` a ajuns la starea `SUCCESS` (deployment `c0b34b4f-3d58-4038-a349-f503376040be`).

## Verificări executate

- `npm ci --ignore-scripts --no-audit --no-fund`: instalare curată reușită după corectarea fișierului lock.
- `npm test`: 148 teste, fără eșecuri. Include pornirea celor 28 × 3 combinații misiune–vârstă, restaurarea modelelor, cazuri corecte/greșite/ambigue, stocare indisponibilă, export și restaurare validate, compatibilitatea parcursului existent și rutele HTTP.
- Browser: pagina de intrare existentă → module → catalog cu 28 misiuni; căutare; Mașina cuvintelor, trei provocări; salvare; reîncărcare; textul și rezultatul verificat în portofoliu.
- Browser: Misiunea Satelitului într-o fereastră de 360 px — program `S → S → E → E → U`, atingerea coordonatelor `(2,2,1)`, alegerea a trei reazeme și rezultat verificat.
- Browser: toate cele 28 misiuni, 5 ateliere și portofoliul la lățimi de 360 și 390 px: 68 de verificări, fără depășire orizontală a documentului. Catalogul a fost inspectat separat la 390 px.
- Browser: modelul geometric local există și se afișează fără încărcarea GeoGebra; serviciul extern este solicitat numai la deschiderea panoului opțional.

Verificarea mobilă folosește ferestre înguste în browser, nu dispozitiv Android fizic. Resursele externe (hărți reale, meteo, Scratch, GeoGebra) nu sunt garantate de aceste verificări. Corectitudinea textelor creative necesită revizuire umană. Nu a fost modificată baza de date PostgreSQL. Versiunea a fost publicată pe ramura principală după aprobare.

## Verificare după publicare

Catalogul online afișează 28 de misiuni și cele cinci ateliere. Fluxul pentru 8–9 ani a fost verificat în aplicația publicată: alegerea vârstei → căutare → Mașina cuvintelor → trei răspunsuri corecte → salvare → reîncărcare → rezultat verificat în portofoliu. Descrierile din portofoliu folosesc limbaj pentru elevi și păstrează modelul complet în datele salvate.
