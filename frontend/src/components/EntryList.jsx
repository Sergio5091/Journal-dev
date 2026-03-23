import { useState, useEffect } from 'react'
import { getEntries, deleteEntry } from '../services/api'
import EntryCard from './EntryCard'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBook, faLightbulb, faBuilding, faBug, faBolt, faList } from '@fortawesome/free-solid-svg-icons'

const TYPES = [
  { value: 'all', label: 'Tous', icon: faList },
  { value: 'learning', label: 'Learning', icon: faBook },
  { value: 'discovery', label: 'Discovery', icon: faLightbulb },
  { value: 'concept', label: 'Concept', icon: faBuilding },
  { value: 'bug', label: 'Bug', icon: faBug },
  { value: 'tip', label: 'Tip', icon: faBolt },
]

export default function EntryList() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const fetchEntries = async () => {
    try {
      const data = await getEntries()
      setEntries(data)
    } catch (error) {
      console.error('Erreur lors de la récupération des entrées:', error)
      toast.error('Erreur lors du chargement des entrées')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEntries()
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette entrée ?')) {
      return
    }

    try {
      await deleteEntry(id)
      toast.success('Entrée supprimée')
      fetchEntries()
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      toast.error('Erreur lors de la suppression de l\'entrée')
    }
  }

  const filteredEntries = filter === 'all' 
    ? entries 
    : entries.filter(entry => entry.type === filter)

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-slate-500 dark:text-slate-400">Chargement des entrées...</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filtres par type */}
      <div className="flex flex-wrap gap-2 mb-6">
        {TYPES.map(type => (
          <button
            key={type.value}
            onClick={() => setFilter(type.value)}
            className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
              filter === type.value
                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <FontAwesomeIcon icon={type.icon} />
            {type.label}
          </button>
        ))}
      </div>

      {/* Liste des entrées ou message si vide */}
      {filteredEntries.length === 0 ? (
        <div className="text-center p-8 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
          <p className="text-slate-500 dark:text-slate-400">
            {filter === 'all' 
              ? 'Aucune entrée pour le moment. Créez votre première entrée !' 
              : 'Aucune entrée de ce type.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEntries.map(entry => (
            <EntryCard 
              key={entry._id} 
              entry={entry} 
              onDelete={handleDelete} 
            />
          ))}
        </div>
      )}
    </div>
  )
}
