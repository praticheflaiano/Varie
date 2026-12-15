# Ginevra voce: "Chiama Ginevra" non avvia la chiamata (15/12/2026)

## Sintomo
Antonio, dal sito: si apre "Parla con Ginevra", si preme "Chiama Ginevra" e non succede niente, nessun messaggio.

## Causa
Microfono bloccato nel browser per praticheflaiano.it. Il widget vocale di GHL chiede il microfono prima di avviare la chiamata; se il permesso è negato scrive solo `NotAllowedError` nella console. Dopo aver consentito il microfono Antonio: "Ora funziona".

## Falsa pista
Con Playwright la chiamata (`POST services.leadconnectorhq.com/chat-widget/public/start-voice-ai-call/<agente>`) rispondeva 403 senza intestazioni CORS: è Cloudflare di GHL che rifiuta i browser con "HeadlessChrome" nel nome. Con un `userAgent` normale risponde 201 e la chiamata parte. Ogni prova crea una chiamata vera e un contatto "guest visitor" in GHL. Anche il browser integrato dell'app blocca il microfono: non serve per provare la voce.

## Soluzione
`sito/src/components/layout/GinevraVoce.astro`: dopo l'apertura della voce e dopo ogni clic su "Chiama Ginevra" controlla `navigator.permissions.query({name: "microphone"})`; se è `denied` (o il browser non ha `getUserMedia`) mostra sotto il pulsante l'avviso `#pf-microfono` con i passaggi e il pulsante "Scrivi a Ginevra in chat". L'avviso sparisce quando il permesso cambia.
