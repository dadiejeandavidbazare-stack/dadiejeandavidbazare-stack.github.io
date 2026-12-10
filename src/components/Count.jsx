// Chiffre animé au défilement (data-count). La valeur finale est toujours lue par les lecteurs d'écran.
export default function Count({ to, prefix = '', suffix = '' }) {
  return (
    <>
      <span className="sr-only">{prefix}{to}{suffix}</span>
      <span aria-hidden="true">{prefix}<span data-count={to}>{to}</span>{suffix}</span>
    </>
  )
}

export function Stats({ items, ...rest }) {
  return (
    <ul className="stats" {...rest}>
      {items.map((s) => <li key={s.label}><b><Count to={s.to} prefix={s.prefix} suffix={s.suffix} /></b><span>{s.label}</span></li>)}
    </ul>
  )
}
