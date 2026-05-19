import { useState } from 'react'
import ImageCapture from './components/ImageCapture'
import ResultsDisplay from './components/ResultsDisplay'
import { analyzeImage } from './services/api'

// États possibles du flux principal
const STATUS = {
  IDLE:    'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR:   'error',
}

export default function App() {
  const [status, setStatus]           = useState(STATUS.IDLE)
  const [selectedImage, setSelectedImage] = useState(null)
  const [results, setResults]         = useState(null)
  const [errorMessage, setErrorMessage]   = useState('')

  // --- Appelé par ImageCapture quand le fichier est prêt (HEIC converti si besoin) ---
  function handleImageReady(file) {
    setSelectedImage(file)
    setResults(null)
    setStatus(STATUS.IDLE)
    setErrorMessage('')
  }

  // --- Envoi de l'image vers l'API /analyze ---
  async function handleAnalyze() {
    if (!selectedImage) return

    setStatus(STATUS.LOADING)
    setErrorMessage('')

    try {
      const data = await analyzeImage(selectedImage)
      setResults(data)
      setStatus(STATUS.SUCCESS)
    } catch (err) {
      setErrorMessage(err.message)
      setStatus(STATUS.ERROR)
    }
  }

  // --- Réinitialisation complète ---
  function handleReset() {
    setSelectedImage(null)
    setResults(null)
    setErrorMessage('')
    setStatus(STATUS.IDLE)
  }

  const isLoading = status === STATUS.LOADING
  const isSuccess = status === STATUS.SUCCESS
  const isError   = status === STATUS.ERROR

  return (
    <div className="min-h-screen bg-slate-900 text-white">

      {/* En-tête fixe */}
      <header className="sticky top-0 z-10 bg-slate-800 border-b border-slate-700 px-4 py-4">
        <h1 className="text-base font-bold text-center tracking-wide">
          📚 Détection de Livre en Librairie
        </h1>
      </header>

      {/* Contenu principal — centré et limité en largeur pour tablette/desktop */}
      <main className="max-w-lg mx-auto px-4 py-6 pb-10 flex flex-col gap-6">

        {/* ── Section 1 : Capture ── */}
        <section>
          <h2 className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-3">
            1. Capture de l'étagère
          </h2>
          <ImageCapture onImageReady={handleImageReady} />
        </section>

        {/* ── Bouton d'analyse (visible si image sélectionnée et pas encore de résultat) ── */}
        {selectedImage && !isSuccess && (
          <button
            onClick={handleAnalyze}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition text-lg active:scale-95"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin inline-block">⏳</span>
                Analyse en cours…
              </span>
            ) : (
              '🔍 Analyser l\'étagère'
            )}
          </button>
        )}

        {/* ── Message d'erreur API ── */}
        {isError && (
          <div className="bg-red-900/40 border border-red-700 rounded-xl p-4 text-red-300 text-sm">
            <strong>Erreur :</strong> {errorMessage}
          </div>
        )}

        {/* ── Section 2 : Résultats ── */}
        {isSuccess && (
          <section>
            <h2 className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-3">
              2. Résultats de l'analyse
            </h2>
            <ResultsDisplay results={results} />
          </section>
        )}

        {/* ── Bouton nouvelle analyse ── */}
        {(isSuccess || isError) && (
          <button
            onClick={handleReset}
            className="w-full border border-slate-600 hover:bg-slate-800 active:scale-95 text-slate-300 font-semibold py-3 rounded-xl transition"
          >
            ↩ Nouvelle analyse
          </button>
        )}
      </main>
    </div>
  )
}
