import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/FrogStudio/",
  plugins: [react(), VitePWA({ registerType: "autoUpdate", includeAssets: [], manifest: { name: "FrogStudio AI", short_name: "FrogStudio", theme_color: "#14251d", background_color: "#101c16", display: "standalone", start_url: "/FrogStudio/" } })]
});
