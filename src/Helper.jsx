import { useEffect, useRef, useState } from 'react'
import config from '../site.config.json'
import Art from './Art.jsx'
import { whatsappUrl } from './order.js'

const find = (id) => config.products.find((p) => p.id === id)

/** What the AI reads back of its own answers: the text and which products it picked. */
const forServer = (m) => ({ role: m.role, content: m.role === 'user' ? m.text : JSON.stringify({ text: m.text, products: m.products.map(({ id }) => ({ id })) }) })

export default function Helper({ open, onClose, lang, t, onAdd, onShow }) {
  const dialog = useRef(null)
  const input = useRef(null)
  const last = useRef(null)
  const request = useRef(null)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [state, setState] = useState('idle') // idle, waiting, busy or unavailable
  const [added, setAdded] = useState('')

  useEffect(() => {
    if (open && !dialog.current.open) {
      dialog.current.showModal()
      // On a phone this would open the keyboard over the suggestions.
      if (matchMedia('(pointer: fine)').matches) input.current.focus()
    }
    if (!open && dialog.current.open) dialog.current.close()
  }, [open])

  useEffect(() => { last.current?.scrollIntoView({ block: 'start' }) }, [messages, state])

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(''), 1600)
    return () => clearTimeout(timer)
  }, [added])

  const ask = async (conversation) => {
    const control = new AbortController()
    request.current = control
    setMessages(conversation)
    setState('waiting')
    const timer = setTimeout(() => control.abort(), 30_000)
    let next = 'unavailable'
    try {
      const response = await fetch('/api/advice', {
        method: 'POST', signal: control.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, messages: conversation.slice(-11).map(forServer) }),
      })
      const answer = response.ok ? await response.json() : null
      if (response.status === 429) next = 'busy'
      if (answer?.medical || answer?.text) {
        if (request.current !== control) return
        setMessages([...conversation, { role: 'assistant', text: answer.medical ? t.helperMedical : answer.text, products: (answer.products ?? []).filter((p) => find(p.id)) }])
        next = 'idle'
      }
    } catch { /* offline, too slow, or not running: the same message for the client */ } finally { clearTimeout(timer) }
    if (request.current === control) setState(next) // not if a new conversation was started meanwhile
  }

  const send = (text) => {
    if (!text.trim() || state === 'waiting') return
    setDraft('')
    // After a failure the unanswered question is replaced, so questions and answers still alternate.
    const answered = messages.at(-1)?.role === 'user' ? messages.slice(0, -1) : messages
    ask([...answered, { role: 'user', text: text.trim() }])
  }
  const restart = () => {
    const previous = request.current
    request.current = null
    previous?.abort()
    setMessages([])
    setState('idle')
    input.current.focus()
  }
  const add = (key, ids) => { onAdd(...ids.map((id) => [id, null])); setAdded(key) }

  // Each new answer is read from its question down.
  const lastQuestion = messages.findLastIndex((m) => m.role === 'user')
  const failed = state === 'busy' || state === 'unavailable'
  return (
    <dialog ref={dialog} className="sheet helper" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()} aria-labelledby="helper-title">
      <div className="sheet-body">
        <header>
          <h2 id="helper-title">{t.helperTitle}</h2>
          <button className="round" onClick={onClose} aria-label={t.close}>×</button>
        </header>
        <p className="notice">{t.helperNotice}</p>

        <div className="chat" role="log" aria-label={t.helperTitle}>
          {messages.map((m, i) => {
            const products = (m.products ?? []).map((p) => ({ ...find(p.id), why: p.why }))
            const simple = products.length > 1 && products.every((p) => !p.shades)
            return (
              <div key={i} className={m.role} ref={i === lastQuestion ? last : null}>
                <p dir="auto"><span className="sr-only">{m.role === 'user' ? t.you : t.helper} : </span>{m.text}</p>
                {products.length > 0 && (
                  <ol>
                    {products.map((p) => (
                      <li key={p.id}>
                        <Art id={p.id} size={56} />
                        <div>
                          <button className="link" onClick={() => { onClose(); onShow(p.id) }}>{p.name[lang]}</button>
                          <small dir="auto">{p.why || p.info[lang]}</small>
                          <strong>{p.price} {t.dh}</strong>
                        </div>
                        {p.shades
                          ? <button className="button small" onClick={() => { onClose(); onShow(p.id) }} aria-label={`${t.chooseShade}: ${p.name[lang]}`}>{t.chooseShade}</button>
                          : <button className="button small" onClick={() => add(`${i}-${p.id}`, [p.id])} aria-label={`${t.add} ${p.name[lang]}`}>{added === `${i}-${p.id}` ? t.added : t.add}</button>}
                      </li>
                    ))}
                  </ol>
                )}
                {simple && (
                  <button className="button" onClick={() => add(`${i}`, products.map((p) => p.id))}>
                    {added === `${i}` ? t.added : `${t.addAll}: ${products.reduce((sum, p) => sum + p.price, 0)} ${t.dh}`}
                  </button>
                )}
              </div>
            )
          })}
          {state === 'waiting' && <p className="waiting">{t.helperWaiting}</p>}
        </div>

        {messages.length === 0 && (
          <div className="suggestions">
            <p>{t.helperStart}</p>
            {t.helperIdeas.map((idea) => <button key={idea} onClick={() => send(idea)}>{idea}</button>)}
          </div>
        )}
        {failed && (
          <div className="failed" role="alert">
            <p>{state === 'busy' ? t.helperBusy : t.helperDown}</p>
            <button className="button small" onClick={() => ask(messages)}>{t.retry}</button>
            <a href={whatsappUrl(config.whatsappNumber, messages.at(-1)?.text ?? t.hello)} target="_blank" rel="noreferrer">{t.askShop}</a>
          </div>
        )}
        <p className="sr-only" role="status">{added ? t.added : ''}</p>

        <form className="ask" onSubmit={(e) => { e.preventDefault(); send(draft) }}>
          <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} aria-label={t.helperAsk} placeholder={t.helperAsk} autoComplete="off" enterKeyHint="send" dir="auto" />
          <button className="button small" aria-disabled={state === 'waiting' || !draft.trim()}>{t.helperSend}</button>
        </form>
        {messages.length > 0 && <button className="link" onClick={restart}>{t.restart}</button>}
      </div>
    </dialog>
  )
}
