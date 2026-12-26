import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./", // works on any host or sub-folder
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1400 },
});
