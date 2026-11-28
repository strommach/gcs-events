// Minimal VanillaJS helpers for GCS Events

function scrollChatToBottom() {
  const box = document.getElementById('chat-messages')
  if (box) {
    box.scrollTop = box.scrollHeight
  }
}

document.addEventListener('DOMContentLoaded', () => {
  scrollChatToBottom()
})

document.body.addEventListener('htmx:afterSwap', (evt) => {
  const target = evt.detail?.target
  if (target && target.id === 'chat-messages') {
    scrollChatToBottom()
  }
})
