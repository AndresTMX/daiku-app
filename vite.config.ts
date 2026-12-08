import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: "happy-dom",
    // Las pruebas unitarias no dependen de .env.local: el cliente de Supabase solo exige que existan (no se conecta).
    env: { VITE_SUPABASE_URL: "http://127.0.0.1:54321", VITE_SUPABASE_PUBLISHABLE_KEY: "test-publishable-key" },
    setupFiles: ["./src/test-setup.ts"],
  },
});
