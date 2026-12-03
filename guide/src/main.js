import './style.css'
import heroBg from '../assets/marvin-meyer-SYTO3xs06fU-unsplash.jpg'
import teamPhoto from '../assets/austin-distel-mpN7xjKQ_Ns-unsplash.jpg'

const captureAssets = import.meta.glob('../assets/captures/*.png', {
  eager: true,
  import: 'default',
})

function findCaptureUrl(fragment) {
  const entry = Object.entries(captureAssets).find(([path]) => path.includes(fragment))
  return entry ? entry[1] : ''
}

const assetMap = {
  hero: heroBg,
  team: teamPhoto,
  capture1: findCaptureUrl('9.11.46'),
  capture2: findCaptureUrl('9.12.24'),
  capture3: findCaptureUrl('9.12.43'),
}

function hydrateAssets() {
  document.querySelectorAll('[data-asset]').forEach((img) => {
    const key = img.getAttribute('data-asset')
    if (key && assetMap[key]) {
      img.src = assetMap[key]
    }
  })

  document.querySelectorAll('[data-asset-bg]').forEach((el) => {
    const key = el.getAttribute('data-asset-bg')
    if (key && assetMap[key]) {
      el.style.backgroundImage = `url("${assetMap[key]}")`
    }
  })
}

let toastTimer = null
function showToast(message) {
  const toast = document.getElementById('toast')
  if (!toast) return
  toast.textContent = message
  toast.hidden = false
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toast.hidden = true
  }, 2200)
}

function setupCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || ''
      if (!value) return

      try {
        await navigator.clipboard.writeText(value)
      } catch {
        const helper = document.createElement('textarea')
        helper.value = value
        helper.setAttribute('readonly', '')
        helper.style.position = 'absolute'
        helper.style.left = '-9999px'
        document.body.appendChild(helper)
        helper.select()
        document.execCommand('copy')
        document.body.removeChild(helper)
      }

      const tag = btn.querySelector('.copy-tag')
      btn.classList.add('is-copied')
      if (tag) tag.textContent = 'Copiado'
      showToast(`Copiado: ${value}`)

      window.setTimeout(() => {
        btn.classList.remove('is-copied')
        if (tag) tag.textContent = 'Copiar'
      }, 1500)
    })
  })
}

const STORAGE_KEY = 'gcs_guide_completed_steps_v1'

function setupStepChecklist() {
  const checkboxes = Array.from(document.querySelectorAll('.step-checkbox'))
  const progressLabel = document.getElementById('progress-label')
  const progressFill = document.getElementById('progress-fill')
  const progressWrap = document.getElementById('progress-bar-wrap')
  const resetBtn = document.getElementById('reset-progress-btn')

  if (checkboxes.length === 0) return

  let saved = []
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (Array.isArray(parsed)) saved = parsed
  } catch {
    saved = []
  }

  function updateUI() {
    const total = checkboxes.length
    const completedIds = []

    checkboxes.forEach((cb) => {
      const card = cb.closest('.step-card')
      const id = cb.getAttribute('data-step-id')
      if (cb.checked) {
        completedIds.push(id)
        card?.classList.add('is-done')
      } else {
        card?.classList.remove('is-done')
      }
    })

    const count = completedIds.length
    const pct = Math.round((count / total) * 100)

    if (progressLabel) {
      progressLabel.textContent = `${count} de ${total} pasos completados`
    }
    if (progressFill) {
      progressFill.style.width = `${pct}%`
    }
    if (progressWrap) {
      progressWrap.setAttribute('aria-valuenow', String(pct))
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds))
    } catch {
      // Ignora restricciones de almacenamiento privado
    }
  }

  checkboxes.forEach((cb) => {
    const id = cb.getAttribute('data-step-id')
    if (saved.includes(id)) {
      cb.checked = true
    }
    cb.addEventListener('change', updateUI)
  })

  resetBtn?.addEventListener('click', () => {
    checkboxes.forEach((cb) => {
      cb.checked = false
    })
    updateUI()
    showToast('Checklist reiniciado')
  })

  updateUI()
}

function setupTableFilter() {
  const buttons = Array.from(document.querySelectorAll('.filter-btn'))
  const rows = Array.from(document.querySelectorAll('#ref-table-body tr'))
  if (buttons.length === 0 || rows.length === 0) return

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all'
      buttons.forEach((b) => b.classList.toggle('active', b === btn))

      rows.forEach((row) => {
        const kind = row.getAttribute('data-kind')
        row.hidden = filter !== 'all' && kind !== filter
      })
    })
  })
}

const referenceShots = [
  {
    step: 'Referencia · Paso 1',
    title: 'Panel de inicio de GCS Event Manager',
    caption:
      'Vista principal al iniciar sesión con contadores rápidos y acceso directo a + Nuevo Evento.',
    assetKey: 'capture1',
  },
  {
    step: 'Referencia · Paso 2',
    title: 'Explorar eventos publicados',
    caption:
      'Los eventos guardados en estado Published quedan disponibles en Explorar para búsqueda y registro rápido.',
    assetKey: 'capture2',
  },
  {
    step: 'Referencia · Paso 7',
    title: 'Detalle del evento y chat integrado',
    caption:
      'Vista por pestañas (Resumen, Miembros, Tareas y Chat) con mensajes grupales y privados identificados por rol.',
    assetKey: 'capture3',
  },
]

function setupLightbox() {
  const lightbox = document.getElementById('lightbox')
  const imgEl = document.getElementById('lightbox-img')
  const stepEl = document.getElementById('lightbox-step')
  const titleEl = document.getElementById('lightbox-title')
  const captionEl = document.getElementById('lightbox-caption')
  const prevBtn = document.getElementById('lightbox-prev')
  const nextBtn = document.getElementById('lightbox-next')

  if (!lightbox || !imgEl || !stepEl || !titleEl || !captionEl) return

  let currentIndex = 0
  let lastFocused = null

  function render(index) {
    currentIndex = (index + referenceShots.length) % referenceShots.length
    const item = referenceShots[currentIndex]
    imgEl.src = assetMap[item.assetKey] || ''
    imgEl.alt = item.title
    stepEl.textContent = item.step
    titleEl.textContent = item.title
    captionEl.textContent = item.caption
  }

  function open(index) {
    lastFocused = document.activeElement
    render(index)
    lightbox.hidden = false
    document.body.style.overflow = 'hidden'
    document.getElementById('lightbox-close')?.focus()
  }

  function close() {
    lightbox.hidden = true
    document.body.style.overflow = ''
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus()
    }
  }

  document.querySelectorAll('[data-lightbox-index]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const idx = Number(trigger.getAttribute('data-lightbox-index'))
      open(Number.isNaN(idx) ? 0 : idx)
    })
  })

  lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', close)
  })

  prevBtn?.addEventListener('click', () => render(currentIndex - 1))
  nextBtn?.addEventListener('click', () => render(currentIndex + 1))

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return
    if (event.key === 'Escape') close()
    if (event.key === 'ArrowLeft') render(currentIndex - 1)
    if (event.key === 'ArrowRight') render(currentIndex + 1)
  })
}

function setupActiveNav() {
  const navLinks = Array.from(document.querySelectorAll('.nav-link'))
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean)

  if (sections.length === 0) return

  function updateActive() {
    const scrollMarker = window.scrollY + 140
    let activeId = `#${sections[0].id}`

    for (const section of sections) {
      if (section.offsetTop <= scrollMarker) {
        activeId = `#${section.id}`
      }
    }

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      activeId = `#${sections[sections.length - 1].id}`
    }

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === activeId)
    })
  }

  window.addEventListener('scroll', updateActive, { passive: true })
  updateActive()
}

hydrateAssets()
setupCopyButtons()
setupStepChecklist()
setupTableFilter()
setupLightbox()
setupActiveNav()
