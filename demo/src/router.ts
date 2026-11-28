import type { Route } from './types';

export function parseRoute(hash = window.location.hash): Route {
  const raw = hash.replace(/^#\/?/, '');
  const path = raw.split('?')[0];
  const segments = path.split('/').filter(Boolean);
  const name = segments[0] ?? 'inicio';
  const id = segments[1];
  const sub = segments[2];

  if (name === 'eventos' && id === 'nuevo') return { name: 'evento-form', hash };
  if (name === 'eventos' && id && sub === 'editar') return { name: 'evento-form', id, hash };
  if (name === 'eventos' && id) return { name: 'evento-detalle', id, hash };
  if (name === 'publico' && id) return { name: 'publico', id, hash };
  return { name, id, sub, hash };
}

export function navigate(path: string): void {
  const target = path.startsWith('#') ? path : `#/${path.replace(/^\//, '')}`;
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = target;
}

export function routeActive(route: Route, section: string): boolean {
  if (section === route.name) return true;
  if (route.name === 'evento-detalle' || route.name === 'evento-form') return section === 'eventos';
  if (route.name === 'publico') return false;
  return false;
}
