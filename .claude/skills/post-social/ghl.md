# Pubblicare i post con GHL (GoHighLevel)

Richiamato dalla skill `post-social`. Procedura usata dal 12/11/2026. `<locationId>` e gli id degli account si leggono da GHL (o dal documento del progetto claude.ai): non scriverli nel repo. Il token API non va mai nel repo né in chat.

## Con il token API
1. **Immagine** nella libreria media: `POST /medias/upload-file` (multipart: `file`, `name`, `hosted=false`, `altType=location`, `altId=<locationId>`). Restituisce l'URL pubblico.
2. **Account collegati**: `GET /social-media-posting/<locationId>/accounts` (pagina Facebook, profilo Instagram, scheda Google).
3. **Post**: `POST /social-media-posting/<locationId>/posts` con `accountIds`, `summary` (il testo), `media: [{url, type}]`, `status: "published"` (o la data di programmazione), `type: "post"`, `userId`. Un post per piattaforma, così il testo si adatta al canale.
4. **Verifica**: `POST /social-media-posting/<locationId>/posts/list` e controlla `status: published` (Instagram circa un minuto).
- Con Python imposta uno user-agent da browser: con quello predefinito Cloudflare risponde 403 (`vault/lessons/2026-11-ghl-cloudflare-user-agent.md`).

## Senza token: caricamento CSV dal browser integrato
1. Immagini con un URL pubblico (`https://praticheflaiano.it/social/<file>.jpg` dopo il deploy, o libreria media di GHL).
2. CSV "formato avanzato" (modello GHL: `https://storage.googleapis.com/leadgen-social-planner-scheduled-media-production/public/social-planner-advance-sample.csv`, due righe di intestazione, 40 colonne). Un file per account:
   - Facebook: colonna 13 `type` = `post`; Instagram: colonna 14 `type` = `post`;
   - Google: `eventType` = `call_to_action`, `actionType` = `learn_more`, `actionUrl` = URL dell'articolo (pulsante "Scopri di più");
   - `postAtSpecificTime` nel fuso dell'account (Roma), formato `YYYY-MM-DD HH:mm:ss`.
3. In GHL: Agenda social → Nuovo post → Carica da CSV → Formato avanzato. Il file si allega da JavaScript (DataTransfer sull'`input[type=file]`), poi Successivo → account → Crea → controlla anteprime e orari → Programma → Importa.
4. Verifica nella vista elenco dell'agenda (stato Programmato/Pubblicato).
