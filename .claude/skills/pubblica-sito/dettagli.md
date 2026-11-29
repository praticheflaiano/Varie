# Pubblicare: comandi e parametri esatti

Richiamato da `.claude/skills/pubblica-sito/SKILL.md`. Valori verificati il 28/11/2026.

## Deploy di produzione (Vercel MCP `create_deployment`)
- `teamId`: `team_3d3wtSuFBvCDAPeG2qcEO8sx`
- `forceNew`: `"1"`; `skipAutoDetectionConfirmation`: `"1"`
- `requestBody`:
  ```json
  {"name":"info-praticheflaiano","project":"info-praticheflaiano","target":"production",
   "files":[{"file":"build.sh","sha":"<sha1 di build.sh>","size":<byte>},
            {"file":"vercel.json","sha":"<sha1 di vercel.json>","size":<byte>}]}
  ```
- Valori al 29/11/2026 (ricalcolali sempre con `sha1sum` e `wc -c`): build.sh `2ef953c33aa24e8a25bdb110109736bf41ba8aa7` 341 byte; vercel.json `3dfd0a9637e68758bd005f98b435f08ae70d1e26` 16031 byte (con il rimando della chat invalidità; prima `4cd84090bbea7ba587088822a257701424c9f136` 15926 byte).
- Sha nuovo (file cambiato): prima Vercel `upload_file` con il contenuto del file, poi il deploy. Il file nel repo deve essere quello unito in `nuova-grafica-info`.
- Cambiare un rimando: modifica `vault/riferimenti/vercel-produzione/vercel.json` nella PR (una riga sola, JSON valido: `python3 -m json.tool vault/riferimenti/vercel-produzione/vercel.json >/dev/null`), dopo l'unione deploy con il file nuovo, poi una riga datata in `vault/riferimenti/vercel-produzione/LEGGIMI.md`.

## Verifica online (in background, un controllo ogni 20 s, massimo 15 minuti)
```bash
URL="https://praticheflaiano.it/<pagina>"; TESTO="<frase nuova della pagina>"
for i in $(seq 1 45); do
  if curl -fsS "$URL" | grep -qF "$TESTO"; then echo "ONLINE dopo $((i*20)) s"; exit 0; fi
  sleep 20
done; echo "Non ancora online dopo 15 minuti: controlla lo stato del deploy"; exit 1
```
Un 403 con `x-vercel-mitigated` è il firewall: aspetta, non accorciare l'intervallo.

## IndexNow
```bash
curl -sS -o /dev/null -w '%{http_code}\n' -X POST https://api.indexnow.org/indexnow \
  -H 'Content-Type: application/json; charset=utf-8' \
  -d '{"host":"praticheflaiano.it","key":"565a199082274f65a6e10f5bc05d81bf","keyLocation":"https://praticheflaiano.it/565a199082274f65a6e10f5bc05d81bf.txt","urlList":["https://praticheflaiano.it/<pagina-1>","https://praticheflaiano.it/blog/<slug>"]}'
```
La chiave è pubblica per natura (file `sito/public/565a199082274f65a6e10f5bc05d81bf.txt`). Risposta 200 o 202 = ricevuto.

## Search Console: richiesta di indicizzazione (browser integrato)
1. Apri `https://search.google.com/search-console?resource_id=sc-domain%3Apraticheflaiano.it` (ricaricala prima di ogni indirizzo; `inspect?id=` dà 404).
2. Clic sulla casella di ricerca in alto, attendi 1 s, scrivi l'indirizzo canonico (senza barra finale), Invio, attendi circa 20 s.
3. Clic su "Richiesta di indicizzazione" (trovala con `find`), attendi; chiudi la finestra con "Ignora" (non Esc).
4. Esito: l'ultima occorrenza di "Indicizzazione richiesta" o "Quota superata" in `document.body.innerText`.
5. Quota circa 10 al giorno a finestra mobile, condivisa con le altre sessioni. Il "test URL pubblicato" non consuma quota (circa 40 s). Con la quota finita: elenco delle pagine nell'attività programmata del giorno dopo.
6. Un gruppo di azioni del browser dura al massimo circa 50 s: un indirizzo per gruppo.
