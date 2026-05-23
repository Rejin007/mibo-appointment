import { X, Play, Info } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import type { Appointment } from '../types'

interface Props {
  appointment: Appointment
  onClose: () => void
  onStart: (id: number) => void
}

export function StartSessionModal({ appointment, onClose, onStart }: Props) {
  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(5,10,18,0.85)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      {/* Panel */}
      <div
        className="w-full max-w-md rounded-2xl border shadow-2xl animate-slide-up"
        style={{ background: 'linear-gradient(145deg,#141e2f,#0f1a28)', borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(52,211,153,0.15)' }}>
            <Play className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-semibold text-sm tracking-tight">Start Session</h2>
            <p className="text-slate-500 text-[11px] mt-0.5 truncate">
              {appointment.patientName} · MRN {appointment.mrn}
            </p>
          </div>
          {/* Close button */}
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Appointment Details */}
        <div className="p-6 space-y-4">
          <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
            {[
              { label: 'Scheduled Time', value: `${appointment.startTime} - ${appointment.endTime}` },
              { label: 'Mode', value: appointment.mode },
              { label: 'Location', value: appointment.location },
              { label: 'Status', isStatus: true },
            ].map((row, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-4 py-3 border-b last:border-0"
                style={{
                  borderColor: 'rgba(255,255,255,0.05)',
                  background: i % 2 === 0 ? 'rgba(0,0,0,0.15)' : 'transparent',
                }}
              >
                <span className="text-slate-500 text-xs">{row.label}</span>
                {'isStatus' in row
                  ? <StatusBadge status={appointment.status} />
                  : <span className="text-slate-200 text-xs font-medium">{row.value}</span>}
              </div>
            ))}
          </div>

          {/* Info Message */}
          <div
            className="flex items-start gap-3 rounded-xl p-3.5 border"
            style={{ background: 'rgba(52,211,153,0.05)', borderColor: 'rgba(52,211,153,0.2)' }}
          >
            <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-emerald-300/80 text-xs leading-relaxed">
              Starting this session will mark the appointment as Ongoing and log the session start time.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-6 pb-6 flex gap-3">
          {/* Cancel Button */}
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-sm font-medium transition-all border"
            style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}
          >
            Cancel
          </button>
          {/* Begin Session Button */}
          <button
            onClick={() => { onStart(appointment.id); onClose() }}
            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#059669,#047857)' }}
          >
            <Play className="w-3.5 h-3.5" />
            Begin Session
          </button>
        </div>
      </div>
    </div>
  )
}
