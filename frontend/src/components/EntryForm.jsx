import React, { useState } from 'react'
import { createEntry } from '../services/api'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBook, faLightbulb, faBuilding, faBug, faBolt, faPlus } from '@fortawesome/free-solid-svg-icons'

const typeIcons = {
  learning: faBook,
  discovery: faLightbulb,
  concept: faBuilding,
  bug: faBug,
  tip: faBolt
}

export default function EntryForm({ onCreated } = {}) {
  const [form, setForm] = useState({ type: 'learning', title: '', content: '' })
  const [loading, setLoading] = useState(false)

  const types = [
    { value: 'learning', label: 'Learning', icon: faBook },
    { value: 'discovery', label: 'Discovery', icon: faLightbulb },
    { value: 'concept', label: 'Concept', icon: faBuilding },
    { value: 'bug', label: 'Bug', icon: faBug },
    { value: 'tip', label: 'Tip', icon: faBolt },
  ]

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    if (!form.title || !form.title.trim()) {
      toast.error('Le titre est requis')
      return false
    }
    if (!form.content || !form.content.trim()) {
      toast.error('Le contenu est requis')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const created = await createEntry(form)
      toast.success('Entrée ajoutée')
      setForm({ type: 'learning', title: '', content: '' })
      if (typeof onCreated === 'function') onCreated(created)
    } catch (err) {
      console.error(err)
      toast.error(err?.message || 'Erreur lors de la création')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="md:col-span-2">
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Titre de votre entrée..."
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <div>
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none"
          >
            <option value="">Select type</option>
            {types.map(t => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-4">
        <textarea
          name="content"
          value={form.content}
          onChange={handleChange}
          placeholder="Décris ce que tu as appris..."
          rows={5}
          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="bg-primary hover:bg-primary/90 text-white font-semibold py-2 px-6 rounded-lg transition-all flex items-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Adding...' : (<><FontAwesomeIcon icon={faPlus} className="text-sm" /> Add Entry</>)}
        </button>
      </div>
    </form>
  )
}
