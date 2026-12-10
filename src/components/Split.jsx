// Texte découpé en lettres ou en mots pour des révélations liées au défilement.
// Les lecteurs d'écran reçoivent la phrase entière.
export default function Split({ text, by = 'chars' }) {
  const words = text.split(' ')
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" key={text}>
        {words.map((w, i) => (
          <span key={i}>
            <span className="word">{by === 'chars' ? [...w].map((c, j) => <span key={j} className="piece">{c}</span>) : <span className="piece">{w}</span>}</span>
            {i < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </>
  )
}
