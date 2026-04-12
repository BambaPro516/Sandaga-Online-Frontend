import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // server: {
  //   host: true,
  //   allowedHosts: [
  //     "c940-41-82-17-64.ngrok-free.app"
  //   ]
  // },
});
