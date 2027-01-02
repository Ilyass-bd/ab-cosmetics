import test from 'node:test'
import assert from 'node:assert/strict'
import config from '../site.config.json' with { type: 'json' }
import { search } from './search.js'

const ids = (query, lang = 'fr') => search(config, query, lang).map((p) => p.id)

test('nothing typed gives nothing, and an unknown word gives nothing', () => {
  assert.deepEqual(ids('  '), [])
  assert.deepEqual(ids('perceuse'), [])
})

test('accents, capitals and hyphens do not matter', () => {
  assert.equal(ids('CREME rose')[0], 'cream')
  assert.equal(ids('serum')[0], 'serum')
  assert.deepEqual(ids('make-up').sort(), ids('makeup', 'en').sort())
  assert.deepEqual(ids('spf50'), ['spf'])
})

test('description, category and shade are searched too', () => {
  assert.deepEqual(ids('hyaluronique'), ['serum'])
  assert.deepEqual(ids('argan'), ['balm'])
  assert.deepEqual(ids('cerise'), ['lip'])
  assert.deepEqual(ids('protéger').sort(), ['balm', 'spf'])
})

test('Arabic spelling variants are found', () => {
  assert.equal(ids('احمر', 'ar')[0], 'lip')
  assert.ok(ids('رغوه', 'ar').includes('foam'))
})

test('a match in the name comes before a match elsewhere', () => {
  assert.equal(ids('rose')[0], 'cream')
})
