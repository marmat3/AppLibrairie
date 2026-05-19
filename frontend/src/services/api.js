// URL de base — définie dans .env (VITE_API_URL) ou fallback localhost
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

/**
 * Envoie une image au serveur pour analyse YOLO + OCR.
 * @param {File} imageFile - Fichier image JPG (déjà converti si HEIC)
 * @returns {Promise<Object>} Résultats : { shelf_id, books, instructions }
 */
export async function analyzeImage(imageFile) {
  const formData = new FormData()
  formData.append('image', imageFile)

  // Ne pas définir Content-Type manuellement : le browser ajoute le boundary multipart
  const response = await fetch(`${API_BASE_URL}/analyze`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || `Erreur serveur (HTTP ${response.status})`)
  }

  return response.json()
}
