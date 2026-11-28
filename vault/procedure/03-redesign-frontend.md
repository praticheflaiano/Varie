---
title: "Procedura: cambiare l'aspetto del sito (colori, font, componenti)"
type: procedura
tags: [design-system, frontend, astro, tailwind, css]
created: 2026-04-28
updated: 2026-11-28
---

# Cambiare l'aspetto del sito

Riscritta il 28/11/2026: la versione di aprile (stile "Adriatic Blue", font Newsreader e Public Sans da Google Fonts, `Hero.astro`, prove su praticheflaiano-sito) non vale più. Per una sola correzione (un colore, un margine) basta modificare il file; questa procedura serve per i cambi di stile che toccano molte pagine. Regole di accessibilità e schermi larghi: `.claude/rules/layout-accessibilita.md`.

## Dove sta lo stile (stile "Giovane", dal 07/11/2026)
| Cosa | Dove |
|---|---|
| Colori, font, ombre (token) | blocco `@theme` in cima a `sito/src/styles/global.css` (viola `#5B3DF5`, lime `#D4FF4F`, inchiostro `#14142B`) |
| Font | Inter (testo) e Bricolage Grotesque (titoli), in locale: `sito/public/fonts/*.woff2`, `@font-face` e `preload` in `sito/src/layouts/BaseLayout.astro`; variabili `--font-sans`, `--font-display`, `--font-alt` |
| Schermi larghi | sezione "SCHERMI LARGHI" in fondo a `global.css`, variabili `--ps-*` in cima |
| Pagine servizio-funnel | HTML in `sito/src/fragments/*.html` + `sito/public/landing.css` (classi `c0…c87`, file statico); modello per pagine nuove: `sito/src/components/ui/ServiceLanding.astro` |
| Parti comuni | `sito/src/components/layout/` (Navbar, Footer, MobileActionBar, PageAside, WhatsAppFab), `sito/src/components/illustrations/Logo.astro` |
| Dati del marchio e dell'ufficio | `sito/src/consts.ts` |

Per trovare un componente: `node sito/scripts/mappa-codice.mjs <parola>`.

## Passi
1. Cambia i token in `@theme`: Tailwind v4 genera le classi da solo (`--color-primary` → `bg-primary`, `text-primary`).
2. **Mai rinominare un token** senza cambiare tutte le classi che lo usano: le classi del nome vecchio smettono di funzionare senza errori. In un restyle cambia i valori e lascia gli alias (`--color-brand-*`, `--color-accent-*`) puntati ai colori nuovi.
3. Colori nuovi: controlla il contrasto (testo piccolo ≥4,5:1) e aggiungi la coppia verificata nella rule di impaginazione.
4. Font nuovi: solo file `.woff2` in locale in `sito/public/fonts/` con `font-display:swap` e `preload` (niente Google Fonts esterni); licenza libera verificata.
5. Le illustrazioni SVG usano `currentColor` o le variabili CSS: seguono i token senza toccarle.
6. Controlli dalla cartella `sito/`: `npm run build`, poi sulla build servita `npm run axe` e `npm run larghezza` su home, un articolo, un calcolatore, una pagina servizio e `/prezzi` (comandi nella skill `pubblica-sito`), più screenshot a 390 e 1440 px.
7. Pubblicazione: skill `pubblica-sito`.

## Se arriva un pacchetto di Claude Design
Come aprirlo: `vault/lessons/2026-04-anthropic-design-bundle.md`. Il prototipo è React: si riporta l'aspetto in Astro, non il codice. Prima di copiare codice o asset di skill di terzi controlla la licenza (`vault/lessons/2026-04-licenza-skill-commerciali.md`).
