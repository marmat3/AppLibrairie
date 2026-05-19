import { useState, useRef } from 'react'
import heic2any from 'heic2any'

/**
 * Composant de capture d'image.
 * - Permet de prendre une photo (caméra) ou d'uploader un fichier.
 * - Convertit automatiquement les images HEIC/HEIF (iPhone) en JPG côté client.
 * - Affiche un aperçu avant envoi.
 *
 * @param {{ onImageReady: (file: File) => void }} props
 */
export default function ImageCapture({ onImageReady }) {
  const [preview, setPreview]       = useState(null)
  const [converting, setConverting] = useState(false)
  const [error, setError]           = useState(null)
  const fileInputRef                = useRef(null)

  // --- Conversion HEIC → JPG si nécessaire ---
  async function processFile(file) {
    const name = file.name.toLowerCase()
    const isHeic =
      file.type === 'image/heic' ||
      file.type === 'image/heif' ||
      name.endsWith('.heic') ||
      name.endsWith('.heif')

    if (!isHeic) return file

    setConverting(true)
    try {
      const blob = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.85 })
      // heic2any retourne un tableau si l'image contient plusieurs frames
      const resultBlob = Array.isArray(blob) ? blob[0] : blob
      return new File([resultBlob], file.name.replace(/\.(heic|heif)$/i, '.jpg'), {
        type: 'image/jpeg',
      })
    } finally {
      setConverting(false)
    }
  }

  // --- Traitement du fichier sélectionné ---
  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)
    // Libère l'ancienne URL objet pour éviter les fuites mémoire
    if (preview) URL.revokeObjectURL(preview)

    try {
      const processed = await processFile(file)
      setPreview(URL.createObjectURL(processed))
      onImageReady(processed)
    } catch (err) {
      setError("Erreur lors de la conversion de l'image. Vérifiez le format.")
      console.error(err)
    }

    // Remet l'input à zéro pour permettre de re-sélectionner le même fichier
    e.target.value = ''
  }

  // --- Ouverture de l'input avec ou sans capture caméra ---
  function openCamera() {
    fileInputRef.current.setAttribute('capture', 'environment')
    fileInputRef.current.click()
  }

  function openFilePicker() {
    fileInputRef.current.removeAttribute('capture')
    fileInputRef.current.click()
  }

  return (
    <div className="flex flex-col gap-4">

      {/* Boutons de capture */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={openCamera}
          className="flex flex-col items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-semibold py-5 rounded-xl transition"
        >
          <span className="text-3xl">📷</span>
          <span className="text-sm">Prendre une photo</span>
        </button>

        <button
          onClick={openFilePicker}
          className="flex flex-col items-center justify-center gap-2 bg-slate-600 hover:bg-slate-700 active:scale-95 text-white font-semibold py-5 rounded-xl transition"
        >
          <span className="text-3xl">🖼️</span>
          <span className="text-sm">Choisir un fichier</span>
        </button>
      </div>

      {/* Input fichier masqué — accept HEIC/HEIF explicitement */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Indicateur de conversion HEIC */}
      {converting && (
        <p className="text-center text-sm text-blue-400 animate-pulse">
          Conversion HEIC → JPG en cours…
        </p>
      )}

      {/* Message d'erreur */}
      {error && (
        <p className="text-center text-sm text-red-400 bg-red-900/20 rounded-lg p-3">
          {error}
        </p>
      )}

      {/* Aperçu de l'image sélectionnée */}
      {preview && (
        <div className="relative rounded-xl overflow-hidden border-2 border-slate-600">
          <img
            src={preview}
            alt="Aperçu de l'image"
            className="w-full max-h-72 object-contain bg-black"
          />
          <span className="absolute bottom-2 right-2 text-xs bg-black/70 text-white px-2 py-1 rounded-md">
            Aperçu
          </span>
        </div>
      )}
    </div>
  )
}
