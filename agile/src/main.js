import './style.css'

const captureAssets = import.meta.glob('../assets/*.png', {
  eager: true,
  import: 'default',
})

function findAsset(fragment) {
  const entry = Object.entries(captureAssets).find(([path]) => path.includes(fragment))
  return entry ? entry[1] : ''
}

const assetMap = {
  backlog: findAsset('9.14.42'),
  board: findAsset('9.14.17'),
  sprints: findAsset('9.14.28'),
}

const slides = [
  {
    key: 'backlog',
    kicker: 'Captura 01 · Product Backlog priorizado',
    title: 'Épicas priorizadas e historias estimadas',
    desc: 'Agrupamos el Product Backlog en épicas con objetivos claros, criterios de terminado y responsable asignado (Fundamentos y seguridad con Diego Kaliz; Gestión de eventos con Mariana Danae), priorizando las historias esenciales en puntos.',
    highlights: [
      'EPIC-01: Fundamentos y seguridad (60% completado)',
      'EPIC-02: Gestión de eventos (52% completado)',
      'Historias GCSEVE estimadas con criterios de cierre',
    ],
  },
  {
    key: 'board',
    kicker: 'Captura 02 · Tablero de trabajo Scrumban',
    title: 'Control visual del avance con límites WIP',
    desc: 'Gestionamos el flujo diario en cinco columnas (Backlog, To do, Doing, Review y Done) con límites WIP activos (Doing /3 y Review /4) para concentrarnos en cerrar 20 historias prioritarias (60 pts) y mantener el alcance no esencial en Backlog.',
    highlights: [
      '20 historias cerradas en Done (60 puntos)',
      'Límites WIP visibles: Doing /3 y Review /4',
      'Responsables (DK, OD) y etiquetas por módulo',
    ],
  },
  {
    key: 'sprints',
    kicker: 'Captura 03 · Cierre y avance de sprints',
    title: 'Entregas completas en Sprint 1 y Sprint 2',
    desc: 'Cada sprint contó con meta definida, capacidad y control WIP (Flexible 4 / Hard 6). Cerramos el 100% del trabajo comprometido sin pendientes abiertos: 17/17 pts en Fundamentos y 19/19 pts en Eventos.',
    highlights: [
      'Sprint 1 — Fundamentos: 17/17 pts · 6 tareas cerradas',
      'Sprint 2 — Eventos: 19/19 pts · 5 tareas cerradas',
      'Trabajo distribuido entre DK, OD y MA',
    ],
  },
]

function hydrateAssets() {
  document.querySelectorAll('[data-asset]').forEach((img) => {
    const key = img.getAttribute('data-asset')
    if (key && assetMap[key]) {
      img.src = assetMap[key]
    }
  })
}

let currentSlide = 0

function renderSlide(index) {
  currentSlide = (index + slides.length) % slides.length
  const item = slides[currentSlide]

  const track = document.getElementById('carousel-track')
  const counter = document.getElementById('slide-counter')
  const kicker = document.getElementById('caption-kicker')
  const title = document.getElementById('caption-title')
  const desc = document.getElementById('caption-desc')
  const highlights = document.getElementById('caption-highlights')

  if (track) {
    track.style.transform = `translateX(-${currentSlide * 100}%)`
  }
  if (counter) {
    counter.textContent = `${currentSlide + 1} / ${slides.length}`
  }
  if (kicker) kicker.textContent = item.kicker
  if (title) title.textContent = item.title
  if (desc) desc.textContent = item.desc

  if (highlights) {
    highlights.innerHTML = ''
    item.highlights.forEach((point) => {
      const li = document.createElement('li')
      li.textContent = point
      highlights.appendChild(li)
    })
  }

  document.querySelectorAll('[data-slide-to]').forEach((el) => {
    const target = Number(el.getAttribute('data-slide-to'))
    const isActive = target === currentSlide
    el.classList.toggle('active', isActive)
    if (el.getAttribute('role') === 'tab') {
      el.setAttribute('aria-selected', String(isActive))
    }
  })
}

function setupCarousel() {
  document.getElementById('prev-slide')?.addEventListener('click', () => {
    renderSlide(currentSlide - 1)
  })
  document.getElementById('next-slide')?.addEventListener('click', () => {
    renderSlide(currentSlide + 1)
  })

  document.querySelectorAll('[data-slide-to]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number(el.getAttribute('data-slide-to'))
      if (!Number.isNaN(idx)) renderSlide(idx)
    })
  })

  // Soporte táctil (swipe) en dispositivos móviles
  const stage = document.getElementById('carousel-stage')
  if (stage) {
    let startX = 0
    stage.addEventListener(
      'touchstart',
      (e) => {
        startX = e.changedTouches[0]?.clientX ?? 0
      },
      { passive: true },
    )
    stage.addEventListener(
      'touchend',
      (e) => {
        const endX = e.changedTouches[0]?.clientX ?? 0
        const delta = endX - startX
        if (Math.abs(delta) > 45) {
          renderSlide(delta < 0 ? currentSlide + 1 : currentSlide - 1)
        }
      },
      { passive: true },
    )
  }

  renderSlide(0)
}

function setupLightbox() {
  const lightbox = document.getElementById('lightbox')
  const imgEl = document.getElementById('lightbox-img')
  const kickerEl = document.getElementById('lightbox-kicker')
  const titleEl = document.getElementById('lightbox-title')
  const descEl = document.getElementById('lightbox-desc')
  const prevBtn = document.getElementById('lightbox-prev')
  const nextBtn = document.getElementById('lightbox-next')

  if (!lightbox || !imgEl || !kickerEl || !titleEl || !descEl) return

  let lbIndex = 0
  let lastFocused = null

  function renderLightbox(index) {
    lbIndex = (index + slides.length) % slides.length
    const item = slides[lbIndex]
    imgEl.src = assetMap[item.key] || ''
    imgEl.alt = item.title
    kickerEl.textContent = item.kicker
    titleEl.textContent = item.title
    descEl.textContent = item.desc
    renderSlide(lbIndex)
  }

  function open(index) {
    lastFocused = document.activeElement
    renderLightbox(index)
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

  document.getElementById('zoom-slide')?.addEventListener('click', () => open(currentSlide))

  document.querySelectorAll('[data-open-lightbox]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-open-lightbox'))
      open(Number.isNaN(idx) ? currentSlide : idx)
    })
  })

  lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', close)
  })

  prevBtn?.addEventListener('click', () => renderLightbox(lbIndex - 1))
  nextBtn?.addEventListener('click', () => renderLightbox(lbIndex + 1))

  document.addEventListener('keydown', (event) => {
    if (!lightbox.hidden) {
      if (event.key === 'Escape') close()
      if (event.key === 'ArrowLeft') renderLightbox(lbIndex - 1)
      if (event.key === 'ArrowRight') renderLightbox(lbIndex + 1)
      return
    }
    if (event.key === 'ArrowLeft') renderSlide(currentSlide - 1)
    if (event.key === 'ArrowRight') renderSlide(currentSlide + 1)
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
setupCarousel()
setupLightbox()
setupActiveNav()
