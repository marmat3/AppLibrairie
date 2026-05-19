import tkinter as tk

# --- Palette de couleurs ---
BG_COLOR        = "#1e1e2e"
TOPBAR_COLOR    = "#181825"
SIDEBAR_COLOR   = "#313244"
ACCENT_COLOR    = "#89b4fa"
TEXT_COLOR      = "#cdd6f4"
HOVER_COLOR     = "#45475a"

# --- Pages disponibles ---
PAGES = ["Introduction", "Détection", "Base de données"]


# ===========================================================
#  Classe principale de l'application
# ===========================================================
class App:
    def __init__(self, root):
        self.root = root
        self.sidebar_open = False

        self._build_topbar()
        self._build_main()
        self._build_sidebar()

        # Page affichée au démarrage
        self._show_page("Introduction")

    # -------------------------------------------------------
    #  Barre du haut : bouton hamburger + titre principal
    # -------------------------------------------------------
    def _build_topbar(self):
        topbar = tk.Frame(self.root, bg=TOPBAR_COLOR, height=60)
        topbar.pack(fill="x", side="top")
        topbar.pack_propagate(False)

        # Bouton hamburger (≡)
        hamburger = tk.Button(
            topbar,
            text="≡",
            font=("Helvetica", 24, "bold"),
            fg=TEXT_COLOR,
            bg=TOPBAR_COLOR,
            activebackground=HOVER_COLOR,
            activeforeground=TEXT_COLOR,
            bd=0,
            padx=18,
            cursor="hand2",
            command=self._toggle_sidebar,
        )
        hamburger.pack(side="left", pady=8)

        # Titre principal (reste toujours affiché)
        tk.Label(
            topbar,
            text="Détection de Livre en Librairie",
            font=("Helvetica", 20, "bold"),
            fg=TEXT_COLOR,
            bg=TOPBAR_COLOR,
        ).pack(side="left", padx=6)

    # -------------------------------------------------------
    #  Zone de contenu principal : titre de page + contenu
    # -------------------------------------------------------
    def _build_main(self):
        self.main_frame = tk.Frame(self.root, bg=BG_COLOR)
        self.main_frame.pack(fill="both", expand=True)

        # Titre de la page courante
        self.page_title_label = tk.Label(
            self.main_frame,
            text="",
            font=("Helvetica", 24, "bold"),
            fg=ACCENT_COLOR,
            bg=BG_COLOR,
        )
        self.page_title_label.pack(pady=(40, 10))

        # Séparateur horizontal
        tk.Frame(self.main_frame, bg=HOVER_COLOR, height=1).pack(
            fill="x", padx=60, pady=(0, 20)
        )

        # Conteneur du contenu de page (vidé et rechargé à chaque navigation)
        self.content_area = tk.Frame(self.main_frame, bg=BG_COLOR)
        self.content_area.pack(fill="both", expand=True)

    # -------------------------------------------------------
    #  Panneau latéral (sidebar) avec les liens de navigation
    # -------------------------------------------------------
    def _build_sidebar(self):
        # Le sidebar est positionné en overlay via place()
        self.sidebar = tk.Frame(self.root, bg=SIDEBAR_COLOR, width=260)

        # Bouton fermeture en haut à droite du sidebar
        tk.Button(
            self.sidebar,
            text="✕",
            font=("Helvetica", 14),
            fg=TEXT_COLOR,
            bg=SIDEBAR_COLOR,
            activebackground=HOVER_COLOR,
            activeforeground=TEXT_COLOR,
            bd=0,
            padx=12,
            cursor="hand2",
            command=self._toggle_sidebar,
        ).pack(anchor="e", padx=10, pady=(14, 4))

        # Séparateur sous le bouton fermeture
        tk.Frame(self.sidebar, bg=HOVER_COLOR, height=1).pack(
            fill="x", padx=10, pady=(0, 10)
        )

        # Boutons de navigation pour chaque page
        for page in PAGES:
            tk.Button(
                self.sidebar,
                text=f"  {page}",
                font=("Helvetica", 14),
                fg=TEXT_COLOR,
                bg=SIDEBAR_COLOR,
                activebackground=ACCENT_COLOR,
                activeforeground=BG_COLOR,
                bd=0,
                pady=14,
                anchor="w",
                cursor="hand2",
                command=lambda p=page: self._navigate(p),
            ).pack(fill="x", padx=6, pady=2)

    # -------------------------------------------------------
    #  Logique d'ouverture / fermeture du sidebar
    # -------------------------------------------------------
    def _toggle_sidebar(self):
        if self.sidebar_open:
            self.sidebar.place_forget()
            self.sidebar_open = False
        else:
            # Positionné sur toute la hauteur, à gauche, par-dessus le contenu
            self.sidebar.place(x=0, y=0, relheight=1, width=260)
            self.sidebar.lift()
            self.sidebar_open = True

    # -------------------------------------------------------
    #  Navigation : ferme le sidebar et change de page
    # -------------------------------------------------------
    def _navigate(self, page):
        self._toggle_sidebar()
        self._show_page(page)

    # -------------------------------------------------------
    #  Affichage d'une page (vide le contenu puis recharge)
    # -------------------------------------------------------
    def _show_page(self, page):
        self.page_title_label.config(text=page)

        # Suppression des widgets de la page précédente
        for widget in self.content_area.winfo_children():
            widget.destroy()

        # Chargement du contenu selon la page choisie
        if page == "Introduction":
            self._page_introduction()
        elif page == "Détection":
            self._page_detection()
        elif page == "Base de données":
            self._page_database()

    # -------------------------------------------------------
    #  Contenu — Page Introduction
    # -------------------------------------------------------
    def _page_introduction(self):
        tk.Label(
            self.content_area,
            text="Bienvenue dans l'application de détection de livres.",
            font=("Helvetica", 16),
            fg=TEXT_COLOR,
            bg=BG_COLOR,
        ).pack(expand=True)

    # -------------------------------------------------------
    #  Contenu — Page Détection
    # -------------------------------------------------------
    def _page_detection(self):
        tk.Label(
            self.content_area,
            text="Zone de détection YOLO",
            font=("Helvetica", 16),
            fg=TEXT_COLOR,
            bg=BG_COLOR,
        ).pack(expand=True)

    # -------------------------------------------------------
    #  Contenu — Page Base de données
    # -------------------------------------------------------
    def _page_database(self):
        tk.Label(
            self.content_area,
            text="Accès à la base de données",
            font=("Helvetica", 16),
            fg=TEXT_COLOR,
            bg=BG_COLOR,
        ).pack(expand=True)


# ===========================================================
#  Point d'entrée
# ===========================================================
def main():
    # --- Fenêtre principale ---
    root = tk.Tk()
    root.title("Detection de Livre en Librairie")
    root.attributes("-fullscreen", True)
    root.configure(bg=BG_COLOR)

    # Quitter le plein écran avec Échap
    root.bind("<Escape>", lambda _: root.attributes("-fullscreen", False))

    # --- Lancement de l'application ---
    App(root)

    # --- Boucle principale ---
    root.mainloop()


if __name__ == "__main__":
    main()
