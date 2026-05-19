import sqlite3
from contextlib import contextmanager

DB_PATH = "librairie.db"


@contextmanager
def get_db():
    """Gestionnaire de contexte pour les connexions SQLite."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


def get_expected_books(shelf_id: str) -> list[dict]:
    """Retourne les livres attendus sur une étagère, triés par position."""
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT l.titre, l.auteur, p.position
            FROM Livres l
            JOIN Positions p ON l.id = p.livre_id
            WHERE p.etagere_id = ?
            ORDER BY p.position
            """,
            (shelf_id,),
        ).fetchall()
    return [dict(r) for r in rows]


def compare_books(detected: list[str], expected: list[dict]) -> tuple[list[dict], list[str]]:
    """
    Compare les livres détectés avec ceux attendus.
    Retourne (liste enrichie avec statut, instructions de correction).
    """
    expected_titles = {b["position"]: b["titre"] for b in expected}
    detected_set    = set(detected)
    expected_set    = {b["titre"] for b in expected}

    books_result = []
    instructions = []

    for i, title in enumerate(detected, start=1):
        expected_title = expected_titles.get(i)
        if expected_title == title:
            status = "correct"
        else:
            status = "misplaced"
            instructions.append(f"Déplacez '{title}' vers la bonne position ({expected_title} attendu ici).")
        books_result.append({"title": title, "position": i, "status": status})

    # Livres attendus mais absents
    for book in expected:
        if book["titre"] not in detected_set:
            books_result.append({"title": book["titre"], "position": book["position"], "status": "missing"})
            instructions.append(f"Le livre '{book['titre']}' est absent de l'étagère.")

    return books_result, instructions
