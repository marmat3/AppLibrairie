// Mapping statut → libellé + classes Tailwind
const STATUS_CONFIG = {
  correct:   { label: 'Bien placé',  classes: 'bg-green-100  text-green-800  border-green-300'  },
  misplaced: { label: 'Mal placé',   classes: 'bg-orange-100 text-orange-800 border-orange-300' },
  missing:   { label: 'Manquant',    classes: 'bg-red-100    text-red-800    border-red-300'    },
}

/**
 * Badge coloré indiquant le statut d'un livre sur l'étagère.
 * @param {{ status: 'correct' | 'misplaced' | 'missing' }} props
 */
export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.missing

  return (
    <span className={`shrink-0 text-xs font-semibold px-2 py-1 rounded-full border ${config.classes}`}>
      {config.label}
    </span>
  )
}
