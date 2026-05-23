import { X, FileText } from 'lucide-react'

// Patient Note Modal
interface Props {
  note: string
  patientName: string
  onClose: () => void
}

// The PatientNoteModal component displays a modal with patient notes. It shows the patient's name and the notes provided during booking. If no notes are available, it displays a placeholder message. The modal can be dismissed by clicking outside of it or by clicking the dismiss button. The styling includes a dark backdrop with a blurred effect and a panel with a gradient background and border.
export function PatientNoteModal({ note, patientName, onClose }: Props) {
  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(5,10,18,0.85)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      {/* Panel */}
      <div
        className="w-full max-w-lg rounded-2xl border shadow-2xl animate-slide-up"
        style={{ background: 'linear-gradient(145deg,#141e2f,#0f1a28)', borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(99,179,237,0.15)' }}>
            <FileText className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-white font-semibold text-sm tracking-tight">Patient Notes</h2>
            <p className="text-slate-500 text-[11px] mt-0.5">{patientName} · Notes added during booking</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
          
        <div className="p-6">
          <div
            className="rounded-xl p-4 min-h-[140px] text-slate-300 text-sm leading-relaxed border"
            style={{ background: 'rgba(0,0,0,0.25)', borderColor: 'rgba(255,255,255,0.06)' }}
          >
            {note || <span className="text-slate-600 italic">No patient notes provided.</span>}
          </div>
        </div>
        <div className="px-6 pb-6">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-sm font-medium transition-all border"
            style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  )
}
