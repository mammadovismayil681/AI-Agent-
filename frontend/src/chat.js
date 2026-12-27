let started = false

export async function mountChat() {
  if (started) return
  started = true

  const res = await fetch('/api/ayarlar')
  if (!res.ok) throw new Error(`/api/ayarlar: ${res.status}`)
  const { chatUrl } = await res.json()
  if (!chatUrl) return // .env-də CHAT_URL yoxdursa düymə görünmür

  await import('@n8n/chat/style.css')
  await import('./chat.css')
  const { createChat } = await import('@n8n/chat')

  createChat({
    webhookUrl: chatUrl,
    mode: 'window',
    showWelcomeScreen: false,
    loadPreviousSession: false,
    initialMessages: ['Salam! Sualınızı yazın.'],
    // Paket yalnız "en" açarını oxuyur, mətnlər isə Azərbaycan dilindədir.
    defaultLanguage: 'en',
    i18n: {
      en: {
        title: 'Köməkçi',
        subtitle: '',
        footer: '',
        getStarted: 'Yeni söhbət',
        inputPlaceholder: 'Sualınızı yazın…',
        closeButtonTooltip: 'Chat-ı bağla',
        repostButton: 'Mesajı yenidən göndər',
        reuseButton: 'Mesajı yenidən istifadə et',
      },
    },
  })

  // Paketdə açma düyməsi adi div-dir: klaviatura və ekran oxuyucu üçün düzəldirik.
  const toggle = document.querySelector('#n8n-chat .chat-window-toggle')
  if (toggle) {
    toggle.setAttribute('role', 'button')
    toggle.setAttribute('tabindex', '0')
    toggle.setAttribute('aria-label', 'Chat-ı aç və ya bağla')
    toggle.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      toggle.click()
    })
  }
}
