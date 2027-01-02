// Product search rules. No React here, so they are easy to test.
import { strings } from './i18n.js'

/** Lower case, without accents, hyphens or Arabic spelling variants, so "creme" finds "Crème". */
export const simplify = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652\u0640]/g, '')
  .replace(/œ/g, 'oe').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
  .replace(/[-_]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

const names = (text) => Object.values(text).join(' ')

/**
 * Products where every typed word appears in the name, the description, the category or a shade.
 * All languages are searched, because clients mix them. Matches in the name come first.
 */
export function search(config, query, lang) {
  const words = simplify(query).split(' ').filter(Boolean)
  if (!words.length) return []
  // One letter alone would match almost everything, so it must start a word.
  const has = (text, word) => (word.length > 1 ? text.includes(word) : ` ${text}`.includes(` ${word}`))
  const found = config.products.map((product) => {
    const name = simplify(product.name[lang])
    const all = simplify([names(product.name), names(product.info), ...Object.values(strings).map((t) => t[product.category]), ...(product.shades ?? []).map((s) => names(s.name))].join(' '))
    const hit = words.every((w) => has(all, w)) || (words.join('').length > 3 && all.replaceAll(' ', '').includes(words.join('')))
    return hit && { product, rank: name.startsWith(words[0]) ? 0 : words.every((w) => has(name, w)) ? 1 : 2 }
  })
  return found.filter(Boolean).sort((a, b) => a.rank - b.rank).map((f) => f.product)
}
