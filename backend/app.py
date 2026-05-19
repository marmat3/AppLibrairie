import os
import tempfile

from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image

from database import get_expected_books, compare_books

app = Flask(__name__)

# CORS ouvert sur toutes les origines — nécessaire pour l'accès mobile sur réseau local
CORS(app)

# ─────────────────────────────────────────────
#  Route principale : analyse d'une étagère
# ─────────────────────────────────────────────
@app.route("/analyze", methods=["POST"])
def analyze():
    if "image" not in request.files:
        return jsonify({"message": "Aucune image reçue"}), 400

    file = request.files["image"]

    # Sauvegarde temporaire du fichier reçu
    with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
        file.save(tmp.name)
        tmp_path = tmp.name

    try:
        # ── Étape 1 : Détection du marqueur ArUco → ID étagère ──────────────
        # TODO: Remplacer par la vraie détection ArUco (cv2.aruco)
        shelf_id = "A01"

        # ── Étape 2 : Détection des livres avec YOLO ────────────────────────
        # TODO: Décommenter et adapter quand le modèle est prêt
        # from ultralytics import YOLO
        # model = YOLO("best.pt")
        # yolo_results = model(tmp_path)
        # detected_titles = [...]  # Extraire depuis yolo_results + OCR

        # Données mockées pour permettre le développement front-end
        detected_titles = ["Le Petit Prince", "1984", "L'Étranger"]

        # ── Étape 3 : Comparaison avec la base de données ───────────────────
        expected = get_expected_books(shelf_id)

        # Si la DB est vide (dev), on retourne des données de demo
        if not expected:
            books = [
                {"title": "Le Petit Prince", "position": 1, "status": "correct"},
                {"title": "1984",             "position": 2, "status": "misplaced"},
                {"title": "Dune",             "position": 3, "status": "missing"},
            ]
            instructions = [
                "Déplacez '1984' vers la position 4",
                "Le livre 'Dune' est absent de l'étagère",
            ]
        else:
            books, instructions = compare_books(detected_titles, expected)

        return jsonify({
            "shelf_id":    shelf_id,
            "books":       books,
            "instructions": instructions,
        })

    finally:
        os.unlink(tmp_path)


# ─────────────────────────────────────────────
#  Point d'entrée
# ─────────────────────────────────────────────
if __name__ == "__main__":
    # host="0.0.0.0" expose l'API sur le réseau local pour l'accès mobile
    app.run(host="0.0.0.0", port=5000, debug=True)
