# Configurazione di produzione di praticheflaiano.it (progetto Vercel `info-praticheflaiano`)

Il deploy di produzione NON usa sito/vercel.json: usa questi due file, caricati con un deploy "files".
- `build.sh`: scarica il tar del ramo `nuova-grafica-info`, fa la build in `sito/` e copia `dist` in `public`.
- `vercel.json`: rimandi dal vecchio sito GHL (301/308), rimandi temporanei verso shop.praticheflaiano.it, header.

Per cambiare un rimando: modificare `vercel.json` qui, poi fare un deploy di produzione con questi due file
(create_deployment con `files`; build.sh si può indicare per sha). Un semplice redeploy riusa il vercel.json del deploy precedente.

Ultimo aggiornamento: 14/11/2026, aggiunto /luce-e-gas → /luce-gas (deploy dpl_9SCTMqVj66XznGESi4bcgbG3nd3G).
Aggiornamento 18/11/2026: aggiunto il rimando esplicito della radice di info.praticheflaiano.it (rispondeva 200 con la home invece di 308; le altre pagine di info. rimandavano già).
Aggiornamento 25/11/2026: aggiunti il rimando dell'articolo sul Fondo di garanzia verso /naspi/fondo-garanzia-tfr e la sezione `rewrites` (la lettura dei documenti del calcolo NASpI, /api/naspi/analyze-document, viene girata alla funzione di domandedisoccupazione.it). Il file ora è su una riga sola (stesso contenuto, più corto da caricare).
Aggiornamento 29/11/2026: aggiunto in `rewrites` /api/invalidita/trova → https://domandedisoccupazione.it/api/trova-invalidita (chat del calcolo della percentuale di invalidità). File nuovo: 16.031 byte, SHA-1 3dfd0a9637e68758bd005f98b435f08ae70d1e26 (prima 15.926 byte, 4cd84090bbea7ba587088822a257701424c9f136): al primo deploy va caricato con `upload_file` (skill `pubblica-sito`).
Attenzione: un deploy da git (gitSource) fallisce, perché il progetto non ha la cartella `sito` come radice: usare sempre i due file.

Aggiornamento 14/12/2026: `Permissions-Policy` permette il microfono al sito e a https://widgets.leadconnectorhq.com (Ginevra, assistente vocale: con `microphone=()` il telefono non chiedeva nemmeno il permesso e GHL rispondeva "Microphone access is required"). File nuovo: 16.075 byte, SHA-1 ed1b8d51e2ca6092023b9d3ce3b4611b00dcf90b (prima 16.031 byte, 3dfd0a9637e68758bd005f98b435f08ae70d1e26): al primo deploy va caricato con `upload_file`.

Aggiornamento 18/12/2026: aggiunti due rimandi 308 per i vecchi indirizzi `/notizie-7134/...` (Search Console segnalava 404 su `/notizie-7134/assegno-di-inclusione-2026-adi-a-roma-guida-completa-requisiti-e-come-fare-domanda-al-caf`, scansione del 9/12): quell'articolo va a `/adi-sfl`, tutti gli altri `/notizie-7134/*` a `/blog` (come già `/notizie-4259/*`). File nuovo: 16.307 byte, SHA-1 192bf8c8fea1fad7f93165d4abaffa3233ce2033 (prima 16.075 byte, ed1b8d51e2ca6092023b9d3ce3b4611b00dcf90b): al primo deploy va caricato con `upload_file`.

Aggiornamento 28/12/2026: aggiunto il rimando 308 `/documenti_isee_2024` → `/isee` (Search Console segnalava 404 su `info.praticheflaiano.it/documenti_isee_2024`, scansione del 23/12; come già `/documenti_isee_2025`). File nuovo: 16.380 byte, SHA-1 3918f96a4e4257134dcc27e9421a5314aaea2bc3 (prima 16.307 byte, 192bf8c8fea1fad7f93165d4abaffa3233ce2033): al primo deploy va caricato con `upload_file`.


Preparato il 31/12/2026, IN ATTESA della conferma di Antonio: 31 rimandi 308 per gli indirizzi sbagliati trovati nei 404 di dicembre (`/preno`, `/prenota»`, `/red&amp;icric`, vecchie pagine `-page` di GHL, indirizzi con il punto finale). File nuovo: 19261 byte, SHA-1 d0e1d4d0077946c87282575e6a97b34b88824e45 (prima 16.380 byte, 3918f96a4e4257134dcc27e9421a5314aaea2bc3): al primo deploy va caricato con `upload_file`. Dopo il deploy provare a mano quelli con » e con &amp;.
