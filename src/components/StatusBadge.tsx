import type { AppointmentStatus } from '../types'

interface Config {
  label: string
  cls: string
  dot: string
}

// Configuration for different appointment statuses, defining the label to display, the CSS classes for styling the badge, and the color for the status dot. Each status has a unique color scheme to visually differentiate them in the UI. The 'dot' property includes an optional animation for statuses that indicate ongoing activity, such as 'WAITING' and 'ONGOING'.
const STATUS_CONFIGS: Record<string, Config> = {
  // 
  CONFIRMED: {
    label: 'Confirmed',
    cls: 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  PENDING: {
    label: 'Pending',
    cls: 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/30',
    dot: 'bg-amber-400',
  },
  WAITING: {
    label: 'Waiting',
    cls: 'bg-orange-500/10 text-orange-400 ring-1 ring-orange-500/30',
    dot: 'bg-orange-400 animate-pulse',
  },
  ONGOING: {
    label: 'Ongoing',
    cls: 'bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/30',
    dot: 'bg-violet-400 animate-pulse',
  },
  COMPLETED: {
    label: 'Completed',
    cls: 'bg-sky-500/10 text-sky-400 ring-1 ring-sky-500/30',
    dot: 'bg-sky-400',
  },
  CANCELLED: {
    label: 'Cancelled',
    cls: 'bg-rose-500/10 text-rose-400 ring-1 ring-rose-500/30',
    dot: 'bg-rose-400',
  },
  NO_SHOW: {
    label: 'No Show',
    cls: 'bg-slate-500/10 text-slate-400 ring-1 ring-slate-500/30',
    dot: 'bg-slate-400',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    cls: 'bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/30',
    dot: 'bg-violet-400 animate-pulse',
  },
}

// Component for displaying a status badge based on the appointment status. It uses the STATUS_CONFIGS to determine the label, styling, and dot color for each status. The badge is designed to be compact and visually distinct, making it easy for users to quickly identify the status of an appointment at a glance.
export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const cfg = STATUS_CONFIGS[status] ?? {
    label: status,
    cls: 'bg-slate-500/10 text-slate-400 ring-1 ring-slate-500/30',
    dot: 'bg-slate-400',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full tracking-wide ${cfg.cls}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}
