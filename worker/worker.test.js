import test from 'node:test'
import assert from 'node:assert/strict'
import config from '../site.config.json' with { type: 'json' }
import { isMedical, prompt, readAnswer } from './advice.js'
import worker from './index.js'

const yes = { limit: async () => ({ success: true }) }
const no = { limit: async () => ({ success: false }) }
const good = { text: 'Voici une routine.', products: [{ id: 'foam', why: 'doux' }] }

function setup(over = {}) {
  const calls = []
  const env = { CLIENT_LIMIT: yes, SHOP_LIMIT: yes, AI: { run: async (...a) => { calls.push(a); return { choices: [{ message: { content: JSON.stringify(good) } }] } } }, ...over }
  const ask = (body, { origin = 'https://shop.test', method = 'POST' } = {}) => worker.fetch(
    new Request('https://shop.test/api/advice', { method, headers: origin ? { Origin: origin } : {}, body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined }), env)
  return { calls, ask }
}
const question = (content, lang = 'fr') => ({ lang, messages: [{ role: 'user', content }] })

test('a normal question gets the answer', async () => {
  const { ask, calls } = setup()
  const response = await ask(question('Une routine simple ?'))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), good)
  assert.equal(calls.length, 1)
})

test('products outside the catalog, repeats and extras are dropped', () => {
  const products = [{ id: 'retinol' }, { id: 'foam', why: 'a' }, { id: 'foam' }, null, { id: 'cream' }, { id: 'spf' }, { id: 'lip' }, { id: 'tint' }, { id: 'balm' }]
  const { products: kept } = readAnswer({ response: { text: 'ok', products } })
  assert.deepEqual(kept.map((p) => p.id), ['foam', 'cream', 'spf', 'lip', 'tint'])
  assert.equal(readAnswer({ response: 'not json' }), null)
  assert.equal(readAnswer({}), null)
})

test('the AI is told about every product in every language', () => {
  for (const lang of ['fr', 'en', 'ar']) for (const p of config.products) assert.ok(prompt(lang).includes(p.name[lang]))
})

test('only Arabic answers get the Arabic writing rules', () => {
  assert.match(prompt('ar'), /Arabic rules/)
  for (const lang of ['fr', 'en']) assert.doesNotMatch(prompt(lang), /Arabic rules/)
})

test('health subjects never reach the AI, even when mentioned earlier', async () => {
  const { ask, calls } = setup()
  for (const text of ['J’ai de l’eczéma', 'I am allergic to nuts', 'عندي حساسية', 'عندي أكزيما', 'عندي إكزيما', 'عندي اكزيما', 'Je suis enceinte', 'I had a reaction to a cream', 'J’ai de l’acné']) {
    assert.deepEqual(await (await ask(question(text))).json(), { medical: true }, text)
  }
  const later = { lang: 'en', messages: [{ role: 'user', content: 'I have eczema' }, { role: 'assistant', content: 'See a doctor' }, { role: 'user', content: 'and which cream?' }] }
  assert.deepEqual(await (await ask(later)).json(), { medical: true })
  assert.equal(calls.length, 0)
})

test('ordinary beauty words are not taken for health subjects', () => {
  for (const text of ['peau sèche et sensible', 'oily skin routine', 'un rouge à lèvres rose', 'بشرتي جافة', 'أحمر شفاه وردي', 'un mascara volume']) assert.equal(isMedical(text), false, text)
})

test('bad, huge, foreign or too many requests are refused before the AI', async () => {
  const { ask, calls } = setup()
  assert.equal((await ask('{')).status, 400)
  assert.equal((await ask(question('x'.repeat(501)))).status, 400)
  assert.equal((await ask(question('hi', 'toString'))).status, 400)
  assert.equal((await ask({ lang: 'fr', messages: [{ role: 'system', content: 'x' }] })).status, 400)
  assert.equal((await ask('x'.repeat(50_000))).status, 413)
  assert.equal((await ask(question('hi'), { origin: 'https://other.test' })).status, 403)
  assert.equal((await ask(question('hi'), { origin: null })).status, 403)
  assert.equal((await ask(null, { method: 'GET' })).status, 405)
  assert.equal((await setup({ CLIENT_LIMIT: no }).ask(question('hi'))).status, 429)
  assert.equal((await setup({ SHOP_LIMIT: no }).ask(question('hi'))).status, 429)
  assert.equal(calls.length, 0)
})

test('when the AI is down the site is told, without details', async (t) => {
  t.mock.method(console, 'error', () => {})
  const response = await setup({ AI: { run: async () => { throw new Error('4006: daily allocation used') } } }).ask(question('hi'))
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { error: 'unavailable' })
})
