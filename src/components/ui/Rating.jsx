import { Star } from 'lucide-react'

export default function Rating({ rating, reviews }) {
  return (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={14}
          className={i < Math.round(rating) ? 'fill-warning text-warning' : 'text-gray-300 dark:text-gray-600'}
        />
      ))}
      {reviews !== undefined && (
        <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">({Array.isArray(reviews) ? reviews.length : reviews})</span>
      )}
    </div>
  )
}
