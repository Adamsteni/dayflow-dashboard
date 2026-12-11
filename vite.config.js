import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite configuration for a React project.
// This keeps the setup simple and beginner-friendly.
export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/dayflow-dashboard/' : '/',
  plugins: [react()],
})
