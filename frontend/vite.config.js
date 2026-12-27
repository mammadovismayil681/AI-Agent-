import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// @n8n/chat xəta mətnlərini ingiliscə koda yazıb, i18n ilə dəyişmir.
// Paket yenilənib mətnlər dəyişsə, build səssiz keçməsin deyə xəta verir.
const CHAT_ERROR = 'Xəta baş verdi. Bir az sonra yenidən yazın.'
const CHAT_TEXTS = [
  ['"Error: Failed to receive response"', JSON.stringify(CHAT_ERROR)],
  [
    '"[No response received. This could happen if streaming is enabled in the trigger but disabled in agent node(s)]"',
    JSON.stringify(CHAT_ERROR),
  ],
  // n8n-in xəta cavabı ({ message: "Error in workflow" }) bot mesajı kimi göstərilməsin.
  ['e.output ?? e.text ?? e.message ?? ""', `e.output ?? e.text ?? ${JSON.stringify(CHAT_ERROR)}`],
]

const chatInAzerbaijani = {
  name: 'chat-in-azerbaijani',
  transform(code, id) {
    if (!id.includes('@n8n/chat/dist/chat.es.js')) return
    for (const [from, to] of CHAT_TEXTS) {
      if (!code.includes(from)) this.error(`@n8n/chat-də mətn tapılmadı: ${from}`)
      code = code.replace(from, to)
    }
    return { code, map: null }
  },
}

export default defineConfig({
  plugins: [react(), chatInAzerbaijani],
  optimizeDeps: { exclude: ['@n8n/chat'] },
  server: { proxy: { '/api': 'http://localhost:3000' } },
})
