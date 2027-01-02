import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import config from '../site.config.json'
import { strings } from './i18n.js'
import { changeQty, totals } from './order.js'
import Art from './Art.jsx'
import Product from './Product.jsx'
import Cart from './Cart.jsx'
import Search from './Search.jsx'
import { Drawer, Sidebar } from './Sidebar.jsx'
import Helper from './Helper.jsx'
import MadeBy from './MadeBy.jsx'

const themeNames = Object.keys(config.themes)
const languages = { fr: 'Français', en: 'English', ar: 'العربية' }

// Some phones block storage (private browsing); the site must still work.
const read = (key) => { try { return JSON.parse(localStorage.getItem(`ab-${key}`)) } catch { return null } }
const write = (key, value) => { try { localStorage.setItem(`ab-${key}`, JSON.stringify(value)) } catch { /* ignore */ } }

/** The saved choice, or the shop's default, or the phone's light/dark setting. */
function firstTheme() {
  const saved = read('theme')
  if (themeNames.includes(saved)) return saved
  if (themeNames.includes(config.defaultTheme)) return config.defaultTheme
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'light'
}

/** Ignore saved lines for products that no longer exist. */
const firstCart = () => (read('cart') ?? []).filter((l) => {
  const p = config.products.find((x) => x.id === l.id)
  return p && (l.shade == null ? !p.shades : p.shades?.[l.shade])
})

export default function App() {
  const [lang, setLang] = useState(() => (strings[read('lang')] ? read('lang') : 'fr'))
  const [theme, setTheme] = useState(firstTheme)
  const [cart, setCart] = useState(firstCart)
  const [category, setCategory] = useState('all')
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [helper, setHelper] = useState(false)
  const [target, setTarget] = useState(null)
  const [notice, setNotice] = useState(0)
  const t = strings[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = config.name
    write('lang', lang)
  }, [lang])

  // Before the first paint, so colours never flash.
  useLayoutEffect(() => {
    for (const [key, value] of Object.entries(config.themes[theme])) document.documentElement.style.setProperty(`--${key}`, value)
    document.querySelector('meta[name=theme-color]').content = config.themes[theme].bg
    document.documentElement.style.colorScheme = theme === 'light' ? 'light' : 'dark'
  }, [theme])

  useEffect(() => write('cart', cart), [cart])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(0), 1600)
    return () => clearTimeout(timer)
  }, [notice])

  // Goes to one product, or to the whole shop when there is no id.
  useEffect(() => {
    if (!target) return
    const element = document.getElementById(target.id ? `product-${target.id}` : 'shop')
    element.focus({ preventScroll: true })
    element.scrollIntoView({ block: target.id ? 'center' : 'start' })
  }, [target])
  const show = (id) => { setCategory('all'); setTarget({ id }) }
  const closeMenu = useCallback(() => setMenu(false), [])

  const add = (...items) => {
    setCart((now) => items.reduce((next, [id, shade]) => changeQty(next, id, shade, 1), now))
    setNotice(Date.now())
  }
  const nextTheme = () => {
    const next = themeNames[(themeNames.indexOf(theme) + 1) % themeNames.length]
    setTheme(next)
    write('theme', next)
  }

  const count = cart.reduce((sum, l) => sum + l.qty, 0)
  const routine = config.routine.map((id) => config.products.find((p) => p.id === id))
  const links = { t, category, onCategory: setCategory, onHelp: () => setHelper(true) }
  const shown = config.products.filter((p) => category === 'all' || p.category === category)

  return (
    <>
      <header className="top">
        <button className="menu-button" onClick={() => setMenu(true)} aria-label={t.menu} aria-haspopup="dialog">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <a className="brand" href="#"><img src={`${import.meta.env.BASE_URL}${config.logo}`} alt="" width="32" height="32" />{config.name}</a>
        <button className="cart-button" onClick={() => setOpen(true)}>{t.cart} <span>{count}</span></button>
        <Search lang={lang} t={t} onPick={show} onHelp={() => setHelper(true)} />
        <div className="settings">
          <div role="group" aria-label={t.language} className="languages">
            {Object.entries(languages).map(([code, label]) => (
              <button key={code} lang={code} aria-pressed={lang === code} onClick={() => setLang(code)}>{label}</button>
            ))}
          </div>
          <button className="theme" onClick={nextTheme} aria-label={`${t.theme} (${t[theme]})`}>
            <i aria-hidden="true" />{t[theme]}
          </button>
        </div>
      </header>

      <div className="page">
      <Sidebar {...links} />
      <main>
        <section className="hero">
          <div className="hero-art" aria-hidden="true">
            <Art id="foam" size={170} />
            <Art id="serum" size={220} />
            <Art id="cream" size={145} />
          </div>
          <div>
            <h1>{t.heroTitle}</h1>
            <p>{t.heroText}</p>
            <a className="button" href="#routine">{t.heroButton}</a>
          </div>
        </section>

        <section id="routine" className="routine">
          <h2>{t.routineTitle}</h2>
          <p>{t.routineText}</p>
          <ol>
            {routine.map((p) => (
              <li key={p.id}>
                <Art id={p.id} size={80} />
                <span><small>{t[p.category]}</small>{p.name[lang]}</span>
                <strong>{p.price} {t.dh}</strong>
              </li>
            ))}
          </ol>
          <button className="button" onClick={() => add(...routine.map((p) => [p.id, p.shades ? 0 : null]))}>
            {t.addRoutine}: {routine.reduce((sum, p) => sum + p.price, 0)} {t.dh}
          </button>
        </section>

        <section id="shop" tabIndex={-1}>
          <h2>{t.shop}</h2>
          <div className="filters" role="group" aria-label={t.shop}>
            {['all', ...config.categories].map((c) => (
              <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>{t[c]}</button>
            ))}
          </div>
          <ul className="products">
            {shown.map((p) => <Product key={p.id} product={p} lang={lang} t={t} onAdd={(id, shade) => add([id, shade])} />)}
          </ul>
        </section>
      </main>
      </div>

      <footer id="contact">
        <h2>{t.contact}</h2>
        <p>{config.address[lang]}</p>
        <p>{t.hours}: {config.hours[lang]}</p>
        <p>{t.phone}: <a href={`tel:${config.phone.replaceAll(' ', '')}`} dir="ltr">{config.phone}</a></p>
      <MadeBy lang={lang} /></footer>

      <div className="toast" role="status">{notice ? t.added : ''}</div>
      <button className={`button helper-button${count > 0 ? ' raised' : ''}`} onClick={() => setHelper(true)} aria-haspopup="dialog">{t.helper}</button>
      {count > 0 && !open && (
        <button className="bar" onClick={() => setOpen(true)}>
          <span>{t.viewCart} ({count})</span>
          <span>{totals(cart, config, 'pickup').total} {t.dh}</span>
        </button>
      )}
      <Drawer open={menu} onClose={closeMenu} {...links} />
      <Helper open={helper} onClose={() => setHelper(false)} lang={lang} t={t} onAdd={add} onShow={show} />
      <Cart open={open} onClose={() => setOpen(false)} cart={cart} setCart={setCart} lang={lang} t={t} />
    </>
  )
}
