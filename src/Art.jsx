// Product drawings made for this demo. A real client replaces them with photos.
const shapes = {
  bottle: (c) => (<><rect x="21" y="6" width="18" height="24" rx="3" className="cap" /><rect x="10" y="28" width="40" height="86" rx="11" fill={c} /></>),
  pump: (c) => (<><path d="M20 6h24v7H34v9h-8v-9h-6z" className="cap" /><rect x="22" y="20" width="16" height="10" className="cap" /><rect x="11" y="28" width="38" height="86" rx="12" fill={c} /></>),
  jar: (c) => (<><rect x="8" y="56" width="44" height="18" rx="5" className="cap" /><rect x="3" y="72" width="54" height="42" rx="13" fill={c} /></>),
  tube: (c) => (<><path d="M10 14h40l-7 84H17z" fill={c} /><rect x="18" y="96" width="24" height="18" rx="3" className="cap" /></>),
  lipstick: (c) => (<><path d="M20 54V30l20-14v38z" fill={c} /><rect x="18" y="52" width="24" height="18" fill="#e3c08a" /><rect x="14" y="68" width="32" height="46" rx="4" className="cap" /></>),
  mascara: (c) => (<><rect x="20" y="6" width="20" height="44" rx="4" fill="#e3c08a" /><rect x="18" y="48" width="24" height="66" rx="6" fill={c} /></>),
}

export default function Art({ shape, color, size = 120 }) {
  return (
    <svg className="art" viewBox="0 0 60 120" width={size / 2} height={size} aria-hidden="true">
      {shapes[shape](color)}
    </svg>
  )
}
