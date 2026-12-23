import { useEffect, useLayoutEffect, useState } from 'react'
import config from '../site.config.json'
import { strings } from './i18n.js'
import { changeQty, totals } from './order.js'
import Art from './Art.jsx'
import Product from './Product.jsx'
import Cart from './Cart.jsx'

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
  const shown = config.products.filter((p) => category === 'all' || p.category === category)

  return (
    <>
      <header className="top">
        <a className="brand" href="#"><img src={`${import.meta.env.BASE_URL}${config.logo}`} alt="" width="32" height="32" />{config.name}</a>
        <button className="cart-button" onClick={() => setOpen(true)}>{t.cart} <span>{count}</span></button>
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

      <main>
        <section className="hero">
          <div className="hero-art" aria-hidden="true">
            <Art shape="pump" color="#ffffff" size={170} />
            <Art shape="bottle" color="#e79a94" size={220} />
            <Art shape="tube" color="#fbe3df" size={145} />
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
                <Art shape={p.shape} color={p.color} size={80} />
                <span><small>{t[p.category]}</small>{p.name[lang]}</span>
                <strong>{p.price} {t.dh}</strong>
              </li>
            ))}
          </ol>
          <button className="button" onClick={() => add(...routine.map((p) => [p.id, p.shades ? 0 : null]))}>
            {t.addRoutine}: {routine.reduce((sum, p) => sum + p.price, 0)} {t.dh}
          </button>
        </section>

        <section id="shop">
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

      <footer>
        <h2>{t.contact}</h2>
        <p>{config.address[lang]}</p>
        <p>{t.hours}: {config.hours[lang]}</p>
        <p>{t.phone}: <a href={`tel:${config.phone.replaceAll(' ', '')}`} dir="ltr">{config.phone}</a></p>
      </footer>

      <div className="toast" role="status">{notice ? t.added : ''}</div>
      {count > 0 && !open && (
        <button className="bar" onClick={() => setOpen(true)}>
          <span>{t.viewCart} ({count})</span>
          <span>{totals(cart, config, 'pickup').total} {t.dh}</span>
        </button>
      )}
      <Cart open={open} onClose={() => setOpen(false)} cart={cart} setCart={setCart} lang={lang} t={t} />
    </>
  )
}
