import { useState } from 'react';
import Header from './components/Header.jsx';
import EntryForm from './components/EntryForm.jsx';
import EntryList from './components/EntryList.jsx';
import WeeklyPlan from './components/WeeklyPlan.jsx';
import './App.css'
import 'react-toastify/dist/ReactToastify.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faBook, faCalendar } from '@fortawesome/free-solid-svg-icons';

function App() {
  const [refreshKey, setRefreshKey] = useState(0)

  const refreshEntries = () => {
    setRefreshKey(prev => prev + 1)
  }

  const handleDelete = async (id: string) => {
    // Force EntryList to refresh
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />

      <main className="max-w-4xl mx-auto p-4 py-8 space-y-8">
        {/* Section: Nouvelle Entrée */}
        <section>
          <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faPlus} />
            Nouvelle Entrée
          </h2>
          <EntryForm onCreated={refreshEntries} />
        </section>

        {/* Section: Liste des Entrées */}
        <section>
          <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faBook} />
            Tes Entrées
          </h2>
          <EntryList key={refreshKey} />
        </section>

        {/* Section: Planning Hebdomadaire */}
        <section>
          <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faCalendar} />
            Planning Hebdomadaire
          </h2>
          <WeeklyPlan />
        </section>
      </main>
    </div>
  )
}

export default App
