import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react'

interface Props {
  open: boolean
  onToggle: () => void
}

export function Sidebar({ open, onToggle }: Props) {
  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={`
          fixed md:sticky top-0 left-0 z-30
          flex flex-col h-screen shrink-0
          transition-all duration-300 overflow-hidden
          ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
        style={{
          width: open ? '220px' : '64px',
          background: 'linear-gradient(180deg,#0d1625 0%,#0a1220 100%)',
          borderRight: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-4 py-5 border-b shrink-0"
          style={{ borderColor: 'rgba(255,255,255,0.05)', minHeight: 72 }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-black text-sm shrink-0 shadow-lg"
            style={{ background: 'linear-gradient(135deg,#0d9488,#0891b2)' }}
          >
            M
          </div>
          <div
            className="overflow-hidden transition-all duration-300 whitespace-nowrap flex-1"
            style={{ opacity: open ? 1 : 0, width: open ? 'auto' : 0 }}
          >
            <p className="text-white text-sm font-bold tracking-tight leading-none">Mibo Care</p>
            <p className="text-slate-500 text-[10px] mt-0.5">Admin Panel</p>
          </div>
          {/* Close button - mobile only */}
          {open && (
            <button
              onClick={onToggle}
              className="md:hidden text-slate-500 hover:text-slate-300 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Doctor chip */}
        <div
          className="flex items-center gap-2.5 mx-3 my-3 px-3 py-2.5 rounded-xl border shrink-0 overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.05)' }}
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
            RJ
          </div>
          <div
            className="min-w-0 overflow-hidden transition-all duration-300 whitespace-nowrap"
            style={{ opacity: open ? 1 : 0, width: open ? 'auto' : 0 }}
          >
            <p className="text-white text-xs font-semibold leading-tight truncate">Dr. Ria Mary Jojo</p>
            <span className="text-[10px] text-teal-400 font-medium">Clinician</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="px-3 flex-1 overflow-y-auto overflow-x-hidden space-y-0.5">
          <div
            className="overflow-hidden transition-all duration-300 whitespace-nowrap"
            style={{ opacity: open ? 1 : 0, height: open ? '2rem' : 0 }}
          >
            <p className="text-slate-600 text-[10px] uppercase tracking-widest px-2 py-2 font-semibold">
              Menu
            </p>
          </div>

          <button
            title={!open ? 'My Appointments' : undefined}
            className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-xs font-medium transition-all"
            style={{
              background: 'rgba(13,148,136,0.12)',
              color: '#2dd4bf',
              justifyContent: open ? 'flex-start' : 'center',
            }}
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span
              className="overflow-hidden transition-all duration-300 whitespace-nowrap"
              style={{ opacity: open ? 1 : 0, width: open ? 'auto' : 0, display: open ? 'block' : 'none' }}
            >
              My Appointments
            </span>
          </button>
        </nav>

        {/* Collapse toggle - desktop only */}
        <button
          onClick={onToggle}
          className="hidden md:flex items-center gap-2 px-4 py-4 text-slate-600 hover:text-slate-400 transition-colors text-xs border-t shrink-0"
          style={{
            borderColor: 'rgba(255,255,255,0.04)',
            justifyContent: open ? 'flex-start' : 'center',
          }}
        >
          {open ? (
            <>
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">Collapse</span>
            </>
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
      </aside>
    </>
  )
}