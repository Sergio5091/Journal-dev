import { useState, useEffect } from 'react'
import { generatePlan, getLatestPlan } from '../services/api'
import DayCard from './DayCard'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

export default function WeeklyPlan() {
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchLatestPlan = async () => {
    try {
      const data = await getLatestPlan()
      setPlan(data)
      setError(null)
    } catch (err) {
      console.error('Erreur lors de la récupération du plan:', err)
      // Ne pas afficher d'erreur si aucun plan n'existe
      setPlan(null)
    }
  }

  useEffect(() => {
    fetchLatestPlan()
  }, [])

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    try {
      const newPlan = await generatePlan()
      setPlan(newPlan)
      toast.success('Planning généré avec succès !')
    } catch (err) {
      console.error('Erreur lors de la génération:', err)
      setError('Erreur lors de la génération du planning')
      toast.error('Erreur lors de la génération du planning')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
        <p className="mt-4 text-slate-500 dark:text-slate-400">Génération du planning en cours...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
        <p className="text-red-600 dark:text-red-400">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Bouton générer */}
      <div className="flex justify-end">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-primary hover:bg-primary/90 text-white font-semibold py-2 px-6 rounded-lg transition-all flex items-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-sm">auto_awesome</span>
          Générer planning
        </button>
      </div>

      {/* Grille de 7 DayCard ou message si aucun plan */}
      {plan && plan.days && plan.days.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {plan.days.map((day, index) => (
            <DayCard key={index} entry={day} />
          ))}
        </div>
      ) : (
        <div className="text-center p-8 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
          <p className="text-slate-500 dark:text-slate-400">
            Aucun planning généré. Cliquez sur "Générer planning" pour créer votre hebdomadaire.
          </p>
        </div>
      )}
    </div>
  )
}
