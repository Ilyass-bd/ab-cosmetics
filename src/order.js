// Cart and WhatsApp message rules. No React here, so they are easy to test.

/** A cart line is identified by the product and its shade (if it has one). */
export const lineKey = (id, shade) => (shade == null ? id : `${id}:${shade}`)

export function changeQty(cart, id, shade, step) {
  const key = lineKey(id, shade)
  const found = cart.find((l) => l.key === key)
  if (!found) return step > 0 ? [...cart, { key, id, shade, qty: Math.min(step, 20) }] : cart
  const qty = Math.min(found.qty + step, 20)
  return qty <= 0 ? cart.filter((l) => l !== found) : cart.map((l) => (l === found ? { ...l, qty } : l))
}

/** Delivery is free from a set amount; pickup is always free. */
export function totals(cart, config, method) {
  const subtotal = cart.reduce((sum, l) => sum + config.products.find((p) => p.id === l.id).price * l.qty, 0)
  const fee = method === 'delivery' && subtotal > 0 && subtotal < config.delivery.freeFrom ? config.delivery.fee : 0
  return { subtotal, fee, total: subtotal + fee }
}

export function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'errorName'
  if (form.method === 'delivery' && form.address.trim().length < 8) errors.address = 'errorAddress'
  return errors
}

export function message({ cart, config, form, lang, t }) {
  const { fee, total } = totals(cart, config, form.method)
  const lines = cart.map((l) => {
    const p = config.products.find((x) => x.id === l.id)
    const shade = l.shade == null ? '' : ` (${p.shades[l.shade].name[lang]})`
    return `• ${l.qty} × ${p.name[lang]}${shade}: ${p.price * l.qty} ${t.dh}`
  })
  return [
    `${t.hello} ${config.name},`,
    ...lines,
    form.method === 'delivery' ? `${t.delivery}: ${fee ? `${fee} ${t.dh}` : t.free}` : t.pickup,
    `${t.total}: ${total} ${t.dh}`,
    `${t.name}: ${form.name.trim()}`,
    form.method === 'delivery' ? `${t.address}: ${form.address.trim()}` : null,
    form.note.trim() ? `${t.note}: ${form.note.trim()}` : null,
  ].filter(Boolean).join('\n')
}

/** With no number (demo), WhatsApp lets you choose who receives the message. */
export const whatsappUrl = (number, text) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
