// Variables de entorno de Vite que usa la app (ver .env.example). Solo valores públicos: la publishable key
// de Supabase está pensada para el navegador; la secret key nunca entra al bundle.
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
