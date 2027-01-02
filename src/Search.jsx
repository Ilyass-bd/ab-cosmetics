import { useId, useRef, useState } from 'react'
import config from '../site.config.json'
import { search } from './search.js'
import Art from './Art.jsx'

/** Results appear while typing. Arrows move, Enter opens, Escape closes. */
export default function Search({ lang, t, onPick, onHelp }) {
  const id = useId()
  const input = useRef(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const results = search(config, query, lang)
  const shown = open && query.trim() !== ''
  const current = results[active]

  const clear = () => { setQuery(''); setOpen(false); setActive(-1) }
  const pick = (product) => { clear(); onPick(product.id) }

  const onKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Escape') {
      e.preventDefault()
      if (shown) { setOpen(false); setActive(-1) } else clear()
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.length) {
      e.preventDefault()
      setOpen(true)
      const step = e.key === 'ArrowDown' ? 1 : -1
      const next = active === -1 && step === -1 ? results.length - 1 : (active + step + results.length) % results.length
      setActive(next)
      document.getElementById(`${id}-${results[next].id}`)?.scrollIntoView({ block: 'nearest' })
    }
  }

  return (
    <search className="search" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setOpen(false); setActive(-1) } }}>
      <form onSubmit={(e) => { e.preventDefault(); const p = current ?? results[0]; if (p) pick(p); else setOpen(true) }}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4.5 4.5" /></svg>
        <input
          ref={input} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" spellCheck="false" maxLength={60}
          role="combobox" aria-label={t.search} aria-autocomplete="list" aria-expanded={shown && results.length > 0} aria-controls={`${id}-list`}
          aria-activedescendant={shown && current ? `${id}-${current.id}` : undefined}
          placeholder={t.searchHint} value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(-1) }} onFocus={() => setOpen(true)} onKeyDown={onKeyDown}
        />
        {query && <button type="button" className="clear" aria-label={t.clear} onClick={() => { clear(); input.current.focus() }}>×</button>}
      </form>
      <p className="sr-only" role="status">{shown ? (results.length ? t.results.replace('{n}', results.length) : t.noResults.replace('{q}', query.trim())) : ''}</p>
      <div className="results" hidden={!shown}>
        <ul role="listbox" id={`${id}-list`} aria-label={t.search} hidden={!results.length}>
          {results.map((p, i) => (
            <li key={p.id} id={`${id}-${p.id}`} role="option" aria-selected={i === active} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(p)}>
              <Art id={p.id} size={48} />
              <span>{p.name[lang]}<small>{t[p.category]} · {p.info[lang]}</small></span>
              <strong>{p.price} {t.dh}</strong>
            </li>
          ))}
        </ul>
        {shown && !results.length && (
          <div className="no-results">
            <p><strong>{t.noResults.replace('{q}', query.trim())}</strong></p>
            <p>{t.noResultsTip}</p>
            <div>
              <button className="button small" onClick={() => { clear(); onPick(null) }}>{t.browse}</button>
              <button className="link" onClick={() => { clear(); onHelp() }}>{t.helper}</button>
            </div>
          </div>
        )}
      </div>
    </search>
  )
}
