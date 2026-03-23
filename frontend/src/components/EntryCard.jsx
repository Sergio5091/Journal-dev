const typeIcons = {
  learning: '📚',
  discovery: '🔍',
  concept: '💡',
  bug: '🐛',
  tip: '⭐'
};

const typeLabels = {
  learning: '📚 Learning',
  discovery: '💡 Discovery',
  concept: '🏗️ Concept',
  bug: '🐛 Bug',
  tip: '⚡ Tip'
};

function EntryCard({ entry, onDelete }) {
  const icon = typeIcons[entry.type] || '📝';
  const category = typeLabels[entry.type] || 'Select Category';
  const formattedDate = new Date(entry.date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const handleDelete = () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette entrée ?')) {
      onDelete(entry._id);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <div className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white">
            <h3 className="font-semibold flex items-center gap-2">
              <span>{icon}</span>
              <span>{entry.title}</span>
            </h3>
          </div>
        </div>
        <div>
          <div className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white">
            {category}
          </div>
        </div>
      </div>

      <div className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white min-h-[120px] whitespace-pre-wrap">
        {entry.content}
      </div>

      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors" title="Bold" type="button">
            <span className="material-symbols-outlined text-xl">format_bold</span>
          </button>
          <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors" title="Italic" type="button">
            <span className="material-symbols-outlined text-xl">format_italic</span>
          </button>
          <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors" title="Link" type="button">
            <span className="material-symbols-outlined text-xl">link</span>
          </button>
          <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors" title="Code snippet" type="button">
            <span className="material-symbols-outlined text-xl">code</span>
          </button>
          <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors" title="Bullet list" type="button">
            <span className="material-symbols-outlined text-xl">format_list_bulleted</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{formattedDate}</span>
          <button
            onClick={handleDelete}
            className="bg-primary hover:bg-primary/90 text-white font-semibold py-2 px-6 rounded-lg transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
            title="Supprimer cette entrée"
            type="button"
          >
            <span className="material-symbols-outlined text-sm">delete</span>
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

export default EntryCard;
