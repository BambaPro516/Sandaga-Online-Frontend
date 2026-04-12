const colorMap = {
  Sale: 'bg-accent text-white',
  New: 'bg-success text-white',
  Hot: 'bg-warning text-white',
}

export default function Badge({ text, className = '' }) {
  if (!text) return null
  return (
    <span className={`absolute top-2 left-2 px-2 py-0.5 text-xs font-semibold rounded ${colorMap[text] || 'bg-gray-500 text-white'} ${className}`}>
      {text}
    </span>
  )
}
