# Verificarea versiunii de test

3 decembrie 2026. Versiunea este pregătită în ramura `codex/inventopia-activities`, PR #2; actualizarea ramurii `main` și a aplicației online așteaptă aprobarea explicită.

## Verificări executate

- `npm ci --ignore-scripts --no-audit --no-fund`: instalare curată reușită după corectarea fișierului lock.
- `npm test`: 147 teste, fără eșecuri. Include pornirea celor 28 × 3 combinații misiune–vârstă, restaurarea modelelor, cazuri corecte/greșite/ambigue, stocare indisponibilă, export și restaurare validate, compatibilitatea parcursului existent și rutele HTTP.
- Browser: pagina de intrare existentă → module → catalog cu 28 misiuni; căutare; Mașina cuvintelor, trei provocări; salvare; reîncărcare; textul și rezultatul verificat în portofoliu.
- Browser: Misiunea Satelitului într-o fereastră de 360 px — program `S → S → E → E → U`, atingerea coordonatelor `(2,2,1)`, alegerea a trei reazeme și rezultat verificat.
- Browser: toate cele 28 misiuni, 5 ateliere și portofoliul la lățimi de 360 și 390 px: 68 de verificări, fără depășire orizontală a documentului. Catalogul a fost inspectat separat la 390 px.
- Browser: modelul geometric local există și se afișează fără încărcarea GeoGebra; serviciul extern este solicitat numai la deschiderea panoului opțional.

Verificarea mobilă folosește ferestre înguste în browser, nu dispozitiv Android fizic. Resursele externe (hărți reale, meteo, Scratch, GeoGebra) nu sunt garantate de aceste verificări. Corectitudinea textelor creative necesită revizuire umană. Nu a fost modificată baza de date PostgreSQL și nu a fost publicată această versiune pe ramura principală.
