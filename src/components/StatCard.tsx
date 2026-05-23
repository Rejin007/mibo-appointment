import type { LucideIcon } from 'lucide-react'

// Component for displaying a statistic card with an icon, label, and value. The card is styled with a gradient background and border that changes on hover. The icon is displayed in a colored circle on the left, while the label and value are shown on the right. This component can be used to display key metrics such as total appointments, upcoming sessions, or patient counts in a visually appealing way.
interface Props {
  label: string
  value: number
  icon: LucideIcon
  color: string
}

// The StatCard component takes in a label, value, icon, and color as props. It renders a card with a gradient background and border that becomes more prominent on hover. The icon is displayed in a circle with a background color derived from the provided color prop, while the label and value are shown to the right of the icon. The value is styled with a larger font size and tabular numbers for better readability, and the label is displayed in a smaller font below it. This component is designed to be reusable for various statistics throughout the application.
export function StatCard({ label, value, icon: Icon, color }: Props) {
  return (
    <div
      className="flex items-center gap-3 rounded-xl p-3.5 border transition-all hover:border-white/10"
      style={{
        background: 'rgba(255,255,255,0.02)',
        borderColor: 'rgba(255,255,255,0.06)',
      }}
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${color}18` }}
      >
        <Icon className="w-4 h-4" style={{ color }} />
      </div>
      <div>
        <p className="text-white text-xl font-bold leading-none tabular-nums">{value}</p>
        <p className="text-slate-500 text-[11px] mt-0.5 font-medium">{label}</p>
      </div>
    </div>
  )
}
