import { Bell, Settings, LogOut, ChevronRight, Menu } from 'lucide-react'

interface Props {
  breadcrumb?: string
  onMenuClick?: () => void
}

export function Topbar({ breadcrumb = 'My Appointments', onMenuClick }: Props) {
  return (
    <header
      className="h-14 flex items-center justify-between px-4 md:px-6 shrink-0 border-b gap-3"
      style={{
        background: 'rgba(8,15,26,0.9)',
        borderColor: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        {/* Hamburger - mobile only */}
        <button
          onClick={onMenuClick}
          className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all shrink-0"
          aria-label="Open menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <span className="text-slate-600 text-xs hidden sm:inline">Admin</span>
        <ChevronRight className="w-3 h-3 text-slate-700 hidden sm:inline" />
        <span className="text-slate-300 text-xs font-medium truncate">{breadcrumb}</span>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button className="relative w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full" />
        </button>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all">
          <Settings className="w-4 h-4" />
        </button>

        <div
          className="flex items-center gap-2 pl-3 ml-1 border-l"
          style={{ borderColor: 'rgba(255,255,255,0.07)' }}
        >
          <div className="hidden sm:block text-right">
            <p className="text-white text-xs font-semibold leading-none">Admin</p>
            <p className="text-slate-500 text-[10px] mt-0.5">Administrator</p>
          </div>
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0"
            style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)' }}
          >
            AD
          </div>
          <button className="text-slate-600 hover:text-slate-400 transition-colors" title="Logout">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  )
}