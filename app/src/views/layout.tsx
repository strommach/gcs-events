import type { FC, PropsWithChildren } from 'hono/jsx'
import type { User } from '../types.js'

interface LayoutProps {
  title: string
  user: User | null
  activeNav?: 'home' | 'events' | 'explore' | 'tasks'
}

export const Layout: FC<PropsWithChildren<LayoutProps>> = ({
  title,
  user,
  activeNav,
  children,
}) => {
  const initials = user
    ? user.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : ''

  return (
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{title} · GCS Events</title>
        <link rel="stylesheet" href="/static/css/tokens.css" />
        <link rel="stylesheet" href="/static/css/app.css" />
        <script src="/static/htmx.min.js" defer></script>
        <script src="/static/js/app.js" defer></script>
      </head>
      <body>
        <header class="topbar">
          <div class="topbar-left">
            <a href="/" class="brand">
              <span class="brand-mark">G</span>
              <span>GCS Events</span>
            </a>
            {user && (
              <nav class="topbar-nav" aria-label="Navegación principal">
                <a href="/" class={`topbar-link ${activeNav === 'home' ? 'active' : ''}`}>
                  Inicio
                </a>
                <a href="/events" class={`topbar-link ${activeNav === 'events' ? 'active' : ''}`}>
                  Eventos
                </a>
                <a href="/explore" class={`topbar-link ${activeNav === 'explore' ? 'active' : ''}`}>
                  Explorar
                </a>
                <a href="/tasks" class={`topbar-link ${activeNav === 'tasks' ? 'active' : ''}`}>
                  Tareas
                </a>
              </nav>
            )}
          </div>
          <div class="topbar-right">
            {user ? (
              <>
                <div class="user-pill">
                  <span class="user-avatar" title={user.email}>
                    {initials}
                  </span>
                  <span class="user-name-text">{user.name}</span>
                </div>
                <form method="post" action="/logout" style="margin:0;">
                  <button type="submit" class="btn-topbar">
                    Salir
                  </button>
                </form>
              </>
            ) : (
              <a href="/login" class="btn-topbar">
                Iniciar sesión
              </a>
            )}
          </div>
        </header>
        <main class="app-container">{children}</main>
      </body>
    </html>
  )
}

export const AuthLayout: FC<PropsWithChildren<{ title: string }>> = ({ title, children }) => (
  <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>{title} · GCS Events</title>
      <link rel="stylesheet" href="/static/css/tokens.css" />
      <link rel="stylesheet" href="/static/css/app.css" />
    </head>
    <body>
      <header class="topbar">
        <div class="topbar-left">
          <a href="/" class="brand">
            <span class="brand-mark">G</span>
            <span>GCS Events</span>
          </a>
        </div>
      </header>
      <div class="auth-page">
        <div class="auth-visual">
          <div class="auth-visual-copy">
            <h2>Global Consultancy Services</h2>
            <p>
              Organiza eventos, coordina a tu equipo, asigna tareas y mantén la comunicación en un
              solo lugar.
            </p>
          </div>
        </div>
        <div class="auth-form-panel">
          <div class="auth-card">{children}</div>
        </div>
      </div>
    </body>
  </html>
)
