import { useState, useEffect } from 'react'
import { useLang } from '../../context/LanguageContext'

function getTimeLeft(endDate) {
  const diff = Math.max(0, new Date(endDate) - new Date())
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

export default function CountdownTimer({ endDate }) {
  const [time, setTime] = useState(() => getTimeLeft(endDate))
  const { t } = useLang()

  useEffect(() => {
    const interval = setInterval(() => setTime(getTimeLeft(endDate)), 1000)
    return () => clearInterval(interval)
  }, [endDate])

  const blocks = [
    { label: t('days'), value: time.days },
    { label: t('hrs'), value: time.hours },
    { label: t('min'), value: time.minutes },
    { label: t('sec'), value: time.seconds },
  ]

  return (
    <div className="flex gap-2">
      {blocks.map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center bg-white dark:bg-gray-800 rounded-lg px-2.5 py-1.5 min-w-[48px] shadow-sm">
          <span className="text-lg font-bold text-primary">{String(value).padStart(2, '0')}</span>
          <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase">{label}</span>
        </div>
      ))}
    </div>
  )
}
