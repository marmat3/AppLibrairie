import StatusBadge from './StatusBadge'

/**
 * Affiche les résultats de l'analyse d'une étagère.
 * @param {{ results: { shelf_id: string, books: Array, instructions: string[] } }} props
 */
export default function ResultsDisplay({ results }) {
  if (!results) return null

  const { shelf_id, books = [], instructions = [] } = results

  return (
    <div className="flex flex-col gap-4">

      {/* ID de l'étagère détectée via ArUco */}
      <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
        <p className="text-slate-400 text-xs uppercase tracking-widest">Étagère détectée</p>
        <p className="text-white text-3xl font-bold mt-1">#{shelf_id}</p>
      </div>

      {/* Liste des livres avec badge de statut */}
      <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
        <h3 className="text-slate-300 font-semibold mb-3">
          Livres détectés ({books.length})
        </h3>
        {books.length === 0 ? (
          <p className="text-slate-500 text-sm">Aucun livre détecté.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {books.map((book, i) => (
              <li
                key={i}
                className="flex items-center justify-between gap-3 bg-slate-700/50 rounded-lg px-3 py-3"
              >
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium truncate">{book.title}</p>
                  <p className="text-slate-400 text-xs mt-0.5">Position {book.position}</p>
                </div>
                <StatusBadge status={book.status} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Instructions de rangement (si des corrections sont nécessaires) */}
      {instructions.length > 0 && (
        <div className="bg-slate-800 rounded-xl p-4 border border-amber-700/50">
          <h3 className="text-amber-400 font-semibold mb-3">
            Instructions de rangement
          </h3>
          <ol className="flex flex-col gap-2">
            {instructions.map((instruction, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="text-amber-400 font-bold shrink-0">{i + 1}.</span>
                <span>{instruction}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Résumé visuel si tout est correct */}
      {instructions.length === 0 && books.length > 0 && (
        <div className="bg-green-900/30 border border-green-700/50 rounded-xl p-4 text-center">
          <p className="text-green-400 font-semibold">✅ Étagère en ordre !</p>
          <p className="text-slate-400 text-sm mt-1">Tous les livres sont bien placés.</p>
        </div>
      )}
    </div>
  )
}
