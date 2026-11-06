import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { installSound } from './audio'
import { bootContent } from './cms/boot'

const root = createRoot(document.getElementById('root')!)

if (/^\/admin(\/|$)/.test(window.location.pathname)) {
  // The CMS admin: its own app, with the site's built-in content as the starting point (src/admin).
  void import('./admin/AdminApp').then(({ AdminApp }) =>
    root.render(
      <StrictMode>
        <AdminApp />
      </StrictMode>,
    ),
  )
} else {
  installSound()
  // Published CMS content is applied before the site's modules load, so everything they derive from it is current
  // (cms/boot.ts). If it can't be read, the site starts with its built-in content.
  void bootContent().then(async () => {
    const [{ default: App }, { AuAssistant }, { Preloader }, { PreviewBar }] = await Promise.all([
      import('./App.tsx'),
      import('./components/au/AuAssistant'),
      import('./components/Preloader'),
      import('./cms/PreviewBar'),
    ])
    root.render(
      <StrictMode>
        <App />
        {/* AU, the site assistant: outside the page switch, so it is mounted once and survives page changes. */}
        <AuAssistant />
        {/* Opening sequence: first homepage visit of a session only (see index.html). */}
        <Preloader />
        {/* Shown only while an admin previews a draft. */}
        <PreviewBar />
      </StrictMode>,
    )
  })
}
