import { useState } from 'react'
import Art from './Art.jsx'

export default function Product({ product, lang, t, onAdd }) {
  const [shade, setShade] = useState(product.shades ? 0 : null)
  const color = product.shades ? product.shades[shade].color : product.color
  return (
    <li className="product" id={`product-${product.id}`} tabIndex={-1}>
      <div className="photo"><Art id={product.id} size={176} /></div>
      <h3>{product.name[lang]}</h3>
      <p>{product.info[lang]}</p>
      {product.shades && (
        <fieldset className="shades">
          <legend>{t.shade} : {product.shades[shade].name[lang]}</legend>
          {product.shades.map((s, i) => (
            <label key={s.color} style={{ '--shade': s.color }}>
              <input type="radio" name={`shade-${product.id}`} checked={i === shade} onChange={() => setShade(i)} />
              <span className="sr-only">{s.name[lang]}</span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="buy">
        <strong>{product.price} {t.dh}</strong>
        <button className="button small" onClick={() => onAdd(product.id, shade)} aria-label={`${t.add} ${product.name[lang]}`}>{t.add}</button>
      </div>
    </li>
  )
}
