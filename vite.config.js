import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { NAME } from "./src/content.js";

export default defineConfig({
  base: "./", // works on any host or sub-folder
  plugins: [react(), { name: "site-name", transformIndexHtml: (html) => html.replaceAll("%NAME%", NAME) }],
  build: { chunkSizeWarningLimit: 1400 },
});
