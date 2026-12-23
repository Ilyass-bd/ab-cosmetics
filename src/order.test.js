import test from 'node:test'
import assert from 'node:assert/strict'
import config from '../site.config.json' with { type: 'json' }
import { changeQty, totals, validate, message, whatsappUrl } from './order.js'
import { strings } from './i18n.js'

const add = (cart, id, shade, qty = 1) => changeQty(cart, id, shade, qty)

test('each shade is its own line, and a line at zero disappears', () => {
  let cart = add(add(add([], 'lip', 0), 'lip', 1), 'lip', 0)
  assert.deepEqual(cart.map((l) => [l.key, l.qty]), [['lip:0', 2], ['lip:1', 1]])
  cart = changeQty(cart, 'lip', 1, -1)
  assert.equal(cart.length, 1)
})

test('quantity stops at 20', () => {
  assert.equal(add(add([], 'foam', null, 19), 'foam', null, 5)[0].qty, 20)
})

test('delivery costs 30 DH under 300 DH, free from 300 DH, and pickup is free', () => {
  const small = add([], 'foam')
  assert.deepEqual(totals(small, config, 'delivery'), { subtotal: 75, fee: 30, total: 105 })
  assert.equal(totals(small, config, 'pickup').total, 75)
  assert.equal(totals(add([], 'foam', null, 4), config, 'delivery').fee, 0)
})

test('an address is needed only for delivery', () => {
  const form = { name: 'Sara', address: '', note: '' }
  assert.equal(validate({ ...form, method: 'delivery' }).address, 'errorAddress')
  assert.deepEqual(validate({ ...form, method: 'pickup' }), {})
  assert.equal(validate({ ...form, name: ' ', method: 'pickup' }).name, 'errorName')
})

test('the message lists products, shade, total and address in every language', () => {
  for (const lang of ['fr', 'en', 'ar']) {
    const text = message({ cart: add([], 'lip', 1, 2), config, lang, t: strings[lang], form: { name: 'Sara', method: 'delivery', address: '3 rue Exemple', note: '' } })
    assert.match(text, new RegExp(config.products.find((p) => p.id === 'lip').shades[1].name[lang]))
    assert.match(text, /208/)
    assert.match(text, /3 rue Exemple/)
  }
})

test('the link keeps the message intact', () => {
  assert.equal(whatsappUrl('', 'a & b'), 'https://wa.me/?text=a%20%26%20b')
  assert.ok(whatsappUrl('+212 6 00 00 00 00', 'x').startsWith('https://wa.me/212600000000?'))
})

test('the three languages have the same texts', () => {
  const keys = (l) => Object.keys(strings[l]).sort()
  assert.deepEqual(keys('en'), keys('fr'))
  assert.deepEqual(keys('ar'), keys('fr'))
})

test('every theme keeps text readable (WCAG AA)', () => {
  const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0)
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
  for (const [name, c] of Object.entries(config.themes)) {
    for (const [fg, bg] of [['ink', 'bg'], ['ink', 'card'], ['ink', 'soft'], ['muted', 'bg'], ['muted', 'card'], ['accent', 'bg'], ['accent', 'card'], ['buttonInk', 'button']]) {
      assert.ok(ratio(c[fg], c[bg]) >= 4.5, `${name}: ${fg} on ${bg} is ${ratio(c[fg], c[bg]).toFixed(2)}`)
    }
  }
})
