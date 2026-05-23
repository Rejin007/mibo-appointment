import { useState } from 'react'
import { X, Save, RotateCcw, ChevronDown, ChevronUp, FileText, Play, Info, PhoneForwarded } from 'lucide-react'
import { Stethoscope } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import type { Appointment } from '../types'

// Backdrop 
function Backdrop({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(5,10,18,0.85)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      {children}
    </div>
  )
}

//  Panel wrapper 
function Panel({ children, maxW = 'max-w-xl' }: { children: React.ReactNode; maxW?: string }) {
  return (
    <div
      className={`w-full ${maxW} rounded-2xl border shadow-2xl animate-slide-up`}
      style={{ background: 'linear-gradient(145deg,#141e2f,#0f1a28)', borderColor: 'rgba(255,255,255,0.08)' }}
    >
      {children}
    </div>
  )
}

//  Patient Note Modal 
export function PatientNoteModal({ appointment, onClose }: { appointment: Appointment; onClose: () => void }) {
  return (
    <Backdrop onClose={onClose}>
      <Panel maxW="max-w-lg">
        <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(99,179,237,0.15)' }}>
            <FileText className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-white font-semibold text-sm tracking-tight">Patient Notes</h2>
            <p className="text-slate-500 text-[11px] mt-0.5">{appointment.patientName} · Notes from booking</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">
          <div
            className="rounded-xl p-4 min-h-[120px] text-slate-300 text-sm leading-relaxed border"
            style={{ background: 'rgba(0,0,0,0.25)', borderColor: 'rgba(255,255,255,0.06)' }}
          >
            {appointment.patientNote || <span className="text-slate-600 italic">No patient notes provided.</span>}
          </div>
        </div>
        <div className="px-6 pb-6">
          <button onClick={onClose} className="w-full py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-sm font-medium transition-all border" style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
            Dismiss
          </button>
        </div>
      </Panel>
    </Backdrop>
  )
}

//  Clinician Note Modal 
export function ClinicianNoteModal({ appointment, onClose, onSave }: {
  appointment: Appointment; onClose: () => void; onSave: (id: number, note: string) => void
}) {
  const [note, setNote] = useState(appointment.clinicianNote)
  const [showPrev, setShowPrev] = useState(false)

  return (
    <Backdrop onClose={onClose}>
      <Panel>
        <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(167,139,250,0.15)' }}>
            <Stethoscope className="w-4 h-4 text-violet-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-semibold text-sm tracking-tight">Clinician Notes</h2>
            <p className="text-slate-500 text-[11px] mt-0.5 truncate">{appointment.patientName} · {appointment.date}</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-2">Session Notes</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add clinical observations, treatment notes, patient progress..."
              rows={6}
              className="w-full rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-600 resize-none focus:outline-none transition-all border"
              style={{ background: 'rgba(0,0,0,0.25)', borderColor: note ? 'rgba(167,139,250,0.4)' : 'rgba(255,255,255,0.06)' }}
            />
            <p className="text-slate-600 text-[11px] mt-1.5 font-mono">{note.length} characters</p>
          </div>
          <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
            <button
              onClick={() => setShowPrev(!showPrev)}
              className="w-full flex items-center gap-2 px-4 py-3 text-slate-400 hover:text-slate-300 hover:bg-white/3 transition-all text-xs font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Previous Session Notes
              <span className="ml-auto">{showPrev ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}</span>
            </button>
            {showPrev && (
              <div className="px-4 pb-4 pt-2" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <p className="text-slate-600 text-xs italic">No previous session notes found.</p>
              </div>
            )}
          </div>
        </div>
        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-sm font-medium transition-all border" style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
            Cancel
          </button>
          <button
            onClick={() => { onSave(appointment.id, note); onClose() }}
            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}
          >
            <Save className="w-3.5 h-3.5" />
            Save Notes
          </button>
        </div>
      </Panel>
    </Backdrop>
  )
}

//  Start Session Modal 
export function StartSessionModal({ appointment, onClose, onStart }: {
  appointment: Appointment; onClose: () => void; onStart: (id: number) => void
}) {
  return (
    <Backdrop onClose={onClose}>
      <Panel maxW="max-w-md">
        <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(52,211,153,0.15)' }}>
            <Play className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-semibold text-sm tracking-tight">Start Session</h2>
            <p className="text-slate-500 text-[11px] mt-0.5 truncate">{appointment.patientName} · MRN {appointment.mrn}</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          {/* Appointment Details */}
          <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
            {[
              { label: 'Scheduled Time', value: `${appointment.startTime} - ${appointment.endTime}` },
              { label: 'Mode', value: appointment.mode },
              { label: 'Location', value: appointment.location },
              { label: 'Status', isStatus: true },
              // Could also add more details here like clinician name, appointment type, etc. if available in the data model
            ].map((row, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-3 border-b last:border-0" style={{ borderColor: 'rgba(255,255,255,0.05)', background: i % 2 === 0 ? 'rgba(0,0,0,0.15)' : 'transparent' }}>
                <span className="text-slate-500 text-xs">{row.label}</span>
                {'isStatus' in row
                  ? <StatusBadge status={appointment.status} />
                  : <span className="text-slate-200 text-xs font-medium">{row.value}</span>}
              </div>
            ))}
          </div>
          <div className="flex items-start gap-3 rounded-xl p-3.5 border" style={{ background: 'rgba(52,211,153,0.05)', borderColor: 'rgba(52,211,153,0.2)' }}>
            <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-emerald-300/80 text-xs leading-relaxed">Starting this session will mark the appointment as Ongoing and log the session start time.</p>
          </div>
        </div>
        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-sm font-medium transition-all border" style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>Cancel</button>
          <button onClick={() => { onStart(appointment.id); onClose() }} className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 hover:opacity-90" style={{ background: 'linear-gradient(135deg,#059669,#047857)' }}>
            <Play className="w-3.5 h-3.5" />
            Begin Session
          </button>
        </div>
      </Panel>
    </Backdrop>
  )
}

//  Follow-Up Modal 
export function FollowUpModal({ appointment, onClose, onSave }: {
  appointment: Appointment; onClose: () => void; onSave: (id: number, note: string) => void
}) {
  const [note, setNote] = useState(appointment.followUpNote ?? '')

  return (
    <Backdrop onClose={onClose}>
      <Panel maxW="max-w-lg">
        <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(251,146,60,0.15)' }}>
            <PhoneForwarded className="w-4 h-4 text-orange-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-semibold text-sm tracking-tight">Follow-Up Note</h2>
            <p className="text-slate-500 text-[11px] mt-0.5 truncate">{appointment.patientName} · {appointment.date}</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3 rounded-xl p-3.5 border" style={{ background: 'rgba(251,146,60,0.05)', borderColor: 'rgba(251,146,60,0.2)' }}>
            <Info className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
            <p className="text-orange-300/80 text-xs leading-relaxed">A follow-up note will be saved and the appointment status updated to Follow-Up for tracking.</p>
          </div>
          <div>
            <label className="block text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-2">Follow-Up Instructions</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Schedule in 2 weeks, continue CBT exercises, monitor sleep diary..."
              rows={5}
              className="w-full rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-600 resize-none focus:outline-none transition-all border"
              style={{ background: 'rgba(0,0,0,0.25)', borderColor: note ? 'rgba(251,146,60,0.4)' : 'rgba(255,255,255,0.06)' }}
            />
          </div>
        </div>
        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-sm font-medium transition-all border" style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>Cancel</button>
          <button
            onClick={() => { onSave(appointment.id, note); onClose() }}
            disabled={!note.trim()}
            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg,#ea580c,#c2410c)' }}
          >
            <PhoneForwarded className="w-3.5 h-3.5" />
            Save Follow-Up
          </button>
        </div>
      </Panel>
    </Backdrop>
  )
}
