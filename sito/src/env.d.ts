/// <reference path="../.astro/types.d.ts" />
// Tipi delle variabili d'ambiente (import.meta.env) del sito; esempi in sito/.env.example.

interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL: string;
  readonly SHOW_DRAFTS: string;
  readonly PUBLIC_TURNSTILE_SITE_KEY: string;
  readonly TURNSTILE_SECRET_KEY: string;
  readonly RESEND_API_KEY: string;
  readonly CONTACT_TO_EMAIL: string;
  readonly PUBLIC_PACCHETTI_ATTIVI?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
