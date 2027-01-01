# Inventopia · oferta de lansare

1 ianuarie 2027. Implementarea este publicată inițial în previzualizare. Activitățile pot fi explorate; nu se acceptă plăți și nu se activează restricțiile comerciale înaintea conectării și verificării magazinului.

## Oferta implementată

| Pachet | Preț propus | Acces |
|---|---:|---|
| Descoperă | 0 lei | Câte o activitate completă din fiecare modul |
| Modul complet | 49 lei | Toate activitățile unui modul, toate grupele de vârstă |
| Inventopia complet | 129 lei | Cele patru module și toate cele 36 de activități |

Pachetele plătite includ contul adultului și două profiluri de copii din familia sa. Perioada este de 12 luni calendaristice, cu plată unică și reînnoire voluntară. Licența unei clase și pachetele de trei activități sunt etape ulterioare, fără buton de cumpărare în oferta inițială.

Activități gratuite: Mașina cuvintelor, Harta Grid 5×5, Constructor 3D, Laborator ritmuri. Legăturile din `/gratuit` păstrează vârsta aleasă. Catalogul rămâne public și prezintă rezultatele posibile.

## Diferența la extinderea accesului

Un modul → complet: 80 lei. Două module → complet: 31 lei. Se deduc numai plățile active din aceeași perioadă. La al treilea modul, utilizatorul este îndrumat la diferența pentru complet, evitând depășirea prețului integral. Pachetele suplimentare păstrează expirarea primei cumpărături; data este afișată înaintea trimiterii la checkout. O perioadă expirată nu generează credit nou.

## Componente

- `/acces`: oferta pentru adulți; fără butoane de plată active în previzualizare.
- `/gratuit`: patru activități complete și alegerea vârstei.
- `/cont/acces`: licențele adultului și repartizarea a maximum două profiluri proprii pe licență.
- `commerce-policy.js`: identități gratuite și calculul ofertelor.
- `commerce-service.js`: comenzi rezervate, confirmare de plată, licențe, locuri și verificarea accesului.
- `commerce-routes.js`: pagini, verificare pe server, endpoint Shopify.
- `account_sessions`: sesiuni persistente, cu amprenta tokenului și expirare de opt ore; cookie HttpOnly/Secure pentru întregul domeniu.
- `inventopia_orders`, `inventopia_licenses`, `inventopia_license_seats`, `inventopia_refund_orders`: tabele adăugate tranzacțional la pornire. Nu se șterg date existente.

Rutele directe de activități, inclusiv variantele din rădăcină și aliasurile istorice, sunt verificate pe server. Fișierele serverului nu sunt servite ca resurse publice. Progresul, etichetele sau starea localStorage nu pot acorda o licență. Acesta este un control de acces la serviciul găzduit; nu reprezintă protecție împotriva copierii conținutului deja livrat în browser.

Portofoliul și exportul local rămân accesibile independent de licență. Lucrările continuă să fie salvate pe dispozitiv, fără a promite sincronizare între conturi sau dispozitive.

## Conectarea magazinului

Configurația fără secrete este în `.env.example`. Valorile reale se păstrează în variabilele private ale găzduirii. În producția verificată înaintea acestui pas lipsesc Shopify și configurația e-mailului; nu au fost inventate sau înlocuite credențiale.

1. Conectați magazinul existent STEAMLab Studio. Creați patru variante pentru module la 49 lei, una pentru complet la 129 lei și două pentru extinderea la complet la 80 și 31 lei. Produse digitale, fără transport, în RON, cu totalul final configurat conform prețului afișat și situației fiscale aplicabile. Nu utilizați variantele de extindere ca produse independente de catalog; dreptul se recalculează pe server.
2. Introduceți ID-urile de variantă ca șiruri în `SHOPIFY_INVENTOPIA_VARIANTS`; toate trebuie să fie distincte. Configurați domeniul `.myshopify.com` al magazinului și secretul pentru notificările semnate.
3. Configurați e-mailul tranzacțional pentru confirmarea conturilor adulte. Verificați înregistrarea și confirmarea; nu se creează conturi active fără confirmare.
4. Abonați notificările clasice `orders/paid` și `refunds/create` la `POST /integrari/shopify`, JSON. Implementarea verifică semnătura HMAC a corpului brut și domeniul magazinului înainte de procesare. Nu este un endpoint pentru formatul Shopify Events.
5. Verificați produsul, prețul total, durata, condițiile comerciale, procedura de retragere/rambursare și facturarea. Configurați taxele împreună cu contabilul.
6. Pentru o verificare comercială într-un mediu separat, configurați `INVENTOPIA_COMMERCE_MODE=live` și `INVENTOPIA_SALES_VERIFIED=true` numai cu toate celelalte setări pregătite. Comenzile marcate de Shopify ca `test:true` nu acordă acces comercial. Un test real de acceptanță și rambursarea sa trebuie efectuate de proprietar înaintea deschiderii vânzării publice.
7. Deschideți producția abia după această verificare. Dacă se solicită modul live cu setări incomplete, activitățile plătite și checkoutul răspund indisponibil; cele gratuite rămân accesibile. O valoare de mod necunoscută suspendă accesul comercial, fără revenire implicită la previzualizare.

Permalinkul checkoutului include numai o referință aleatoare către comanda rezervată, nu datele copilului sau identitatea adultului. Webhookul verifică referința, produsul, cantitatea, moneda, suma, contul adult și oferta curentă. Rezervările mai vechi de două ore și ofertele devenite neconcordante trec în verificare fără acordarea automată a accesului.

Identificatorii numerici mari din Shopify sunt citiți fără pierdere de precizie. Confirmarea repetată a aceleiași plăți nu creează o a doua licență și nu schimbă expirarea. O notificare de rambursare suspendă întreaga perioadă pentru revizuire, inclusiv extinderile care au folosit creditul ei. Se reține și rambursarea sosită înaintea notificării plății. Administratorul trebuie să soluționeze comenzile aflate în verificare din evidențele magazinului; nu există încă o interfață de reconciliere manuală în aplicație.

Referințe de integrare: [legături directe către coșul Shopify](https://shopify.dev/docs/apps/build/checkout/create-cart-permalinks), [verificarea notificărilor](https://shopify.dev/docs/apps/build/webhooks/verify-deliveries), [temele notificărilor](https://shopify.dev/docs/api/webhooks/latest).

## Verificare

Testele folosesc HTTP real și `pg-mem` pentru executarea schemei și a operațiilor SQL. Acoperă prețurile, expirarea, separarea familiilor, locurile, autorizarea, blocarea adreselor directe, notificări invalide, duplicate, identificatori numerici mari și rambursări în ordine inversă. Emulatorul nu certifică blocările concurente și tranzacțiile unui PostgreSQL real. Plățile reale, livrarea e-mailurilor și activarea comercială nu sunt certificate de testele locale.
