---
title: "Lesson: controllo mensile, tre strumenti che non rispondono come previsto"
type: lesson
tags: [controllo-mensile, pagespeed, agenti, search-console]
created: 2026-12-15
related: [[procedure/08-ottimizzazione-search-console]]
severity: medio
---

# Controllo mensile: tre strumenti che non rispondono come previsto (15/12/2026)

## 1. PageSpeed Insights senza chiave: quota esaurita
L'API `pagespeedonline/v5/runPagespeed` chiamata senza chiave (anche dal browser integrato) risponde 429 "Queries per day": la quota anonima è condivisa e finisce presto.
**Cosa fare**: misurare l'LCP mobile con Playwright dal contenitore (preinstallato): `devices['Moto G4']`, CDP `Network.emulateNetworkConditions` (150 ms, 1,6 Mbit/s) e `Emulation.setCPUThrottlingRate` 4, `waitUntil: 'load'` + 3 s, poi `PerformanceObserver` di `largest-contentful-paint`; 8 s tra una pagina e l'altra (firewall Vercel). Il 15/12/2026: home 2,1 s, /isee 1,0 s, /730 1,1 s, /dimissioni-online 1,0 s, /successioni 1,5 s. È una misura di laboratorio, non il dato reale degli utenti: se serve PageSpeed, aprire pagespeed.web.dev nel browser integrato.

## 2. L'agente `revisore-fatti` non si può chiamare come tipo di agente
Nelle sessioni cloud l'Agent tool non trova il tipo `revisore-fatti` (solo general-purpose, Explore, ecc.).
**Cosa fare**: lanciare un agente `general-purpose` che come primo passo legge `.claude/agents/revisore-fatti.md` e lo segue alla lettera, in sola lettura.

## 3. Search Console: 504 al primo caricamento
La pagina Rendimento a volte risponde 504: ricaricare dopo qualche secondo. Con `breakdown=query` la tabella contiene già 1.000 righe (`tr`): si leggono tutte con JavaScript senza cambiare pagina.
