import { useEffect, useRef } from 'react'
import config from '../site.config.json'

function Links({ t, category, onCategory, onHelp, onLeave }) {
  const count = (c) => config.products.filter((p) => c === 'all' || p.category === c).length
  return (
    <>
      <h2>{t.shop}</h2>
      <ul>
        {['all', ...config.categories].map((c) => (
          <li key={c}>
            <a href="#shop" aria-current={category === c ? 'true' : undefined} onClick={() => { onCategory(c); onLeave?.() }}>
              {t[c]} <small>{count(c)}</small>
            </a>
          </li>
        ))}
      </ul>
      <ul>
        <li><a href="#routine" onClick={onLeave}>{t.routineTitle}</a></li>
        <li><button onClick={() => { onLeave?.(); onHelp() }}>{t.helper}</button></li>
        <li><a href="#contact" onClick={onLeave}>{t.contact}</a></li>
      </ul>
    </>
  )
}

/** Always visible beside the page on a wide screen. */
export function Sidebar(props) {
  return <nav className="sidebar" aria-label={props.t.menu}><Links {...props} /></nav>
}

/** The same links in a panel that slides in on phones and tablets. */
export function Drawer({ open, onClose, ...props }) {
  const dialog = useRef(null)
  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal()
    if (!open && dialog.current.open) dialog.current.close()
  }, [open])
  // Turning a tablet can make room for the sidebar: the panel is then no longer needed.
  useEffect(() => {
    const wide = matchMedia('(min-width: 64rem)')
    const check = () => wide.matches && onClose()
    wide.addEventListener('change', check)
    return () => wide.removeEventListener('change', check)
  }, [onClose])

  return (
    <dialog ref={dialog} className="drawer" aria-label={props.t.menu} onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <nav className="sidebar-links" aria-label={props.t.menu}>
        <button className="round" onClick={onClose} aria-label={props.t.close}>×</button>
        <Links {...props} onLeave={onClose} />
      </nav>
    </dialog>
  )
}
