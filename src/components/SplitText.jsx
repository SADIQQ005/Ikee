// Splits text into letters so each one can animate in on its own.
export default function SplitText({ text, className = '', delay = 0, step = 0.05, as: Tag = 'span' }) {
  return (
    <Tag className={`split ${className}`} aria-label={text}>
      {[...text].map((ch, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="ch"
          style={{ animationDelay: `${delay + i * step}s` }}
        >
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </Tag>
  )
}
