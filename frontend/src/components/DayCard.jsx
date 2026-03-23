import React from 'react'

export default function DayCard({ entry }) {
  if (!entry) return null

  const { day, title, type, angle, description } = entry

  const typeMap = {
    learning: 'bg-green-100 text-green-700',
    bug: 'bg-red-100 text-red-700',
    discovery: 'bg-purple-100 text-purple-700',
    concept: 'bg-blue-100 text-blue-700',
    tip: 'bg-amber-100 text-amber-700',
  }

  const badgeClass = typeMap[type] || 'bg-slate-100 text-slate-700'

  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-slate-500 dark:text-slate-400">{day}</div>
          <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
          {angle && <div className="mt-1 text-sm italic text-slate-600 dark:text-slate-300">{angle}</div>}
        </div>
        <div className="flex items-start flex-col justify-between">
          <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${badgeClass}`}>
            {type ? type.charAt(0).toUpperCase() + type.slice(1) : 'Entry'}
          </span>
        </div>
      </div>

      {description && (
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{description}</p>
      )}
    </article>
  )
}
