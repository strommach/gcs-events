import './style.css'
import heroBg from '../assets/marvin-meyer-SYTO3xs06fU-unsplash.jpg'
import scrumbanPhoto from '../assets/austin-distel-wD1LRb9OeEo-unsplash.jpg'

// Carga automática de las capturas reales desde cartel/assets/captures/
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
  scrumban: scrumbanPhoto,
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

const captures = [
  {
    step: '01 · Panel de inicio',
    title: 'Panel principal centralizado',
    caption:
      'Resume en un vistazo tus eventos activos, los eventos publicados disponibles y tus tareas pendientes, con acceso rápido para crear un nuevo evento.',
    assetKey: 'capture1',
  },
  {
    step: '02 · Explorar eventos publicados',
    title: 'Descubrimiento y registro inmediato',
    caption:
      'Catálogo de eventos publicados con buscador por título o ubicación, fechas, modalidad y botón para unirse como Miembro con un clic.',
    assetKey: 'capture2',
  },
  {
    step: '03 · Detalle y chat por evento',
    title: 'Coordinación y comunicación en pestañas',
    caption:
      'Integra Resumen, Miembros, Tareas y Chat dentro de cada evento, separando el canal grupal de los mensajes privados al organizador o staff.',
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
    currentIndex = (index + captures.length) % captures.length
    const item = captures[currentIndex]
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

function setupTestsToggle() {
  const btn = document.getElementById('toggle-tests-btn')
  const grid = document.getElementById('tests-grid')
  if (!btn || !grid) return

  btn.addEventListener('click', () => {
    const isExpanded = btn.getAttribute('aria-expanded') === 'true'
    btn.setAttribute('aria-expanded', String(!isExpanded))
    grid.hidden = isExpanded
    btn.textContent = isExpanded ? 'Ver detalle de los 8 casos' : 'Ocultar detalle de casos'
  })
}

function setupActiveNavAndReveal() {
  const navLinks = Array.from(document.querySelectorAll('.nav-link'))
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean)

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const id = `#${entry.target.id}`
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === id)
          })
        })
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    sections.forEach((section) => navObserver.observe(section))
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revealEls = document.querySelectorAll('.reveal')
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.remove('is-hidden')
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.08 },
    )

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.top > window.innerHeight * 0.95) {
        el.classList.add('is-hidden')
        revealObserver.observe(el)
      }
    })
  }
}

hydrateAssets()
setupLightbox()
setupTestsToggle()
setupActiveNavAndReveal()
