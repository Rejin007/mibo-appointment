import { useState } from 'react'
import { X, Save, RotateCcw, ChevronDown, ChevronUp, CalendarPlus, Stethoscope } from 'lucide-react'
import type { Appointment } from '../types'

// TODO: Add ability to view previous notes for the patient, either in this modal or a separate one. This would require storing notes history in the data model, and maybe showing a timeline of notes with dates and clinician names. For now we can just show a placeholder message if there are no previous notes.
interface Props {
  appointment: Appointment
  onClose: () => void
  onSave: (id: number, note: string, followUpDate?: string, followUpNote?: string) => void
}

// The ClinicianNoteModal component allows clinicians to add or edit notes for a specific appointment. It includes a textarea for entering session notes, an optional section for scheduling follow-up appointments with a date picker and note field, and an accordion to view previous session notes. The modal is styled with a dark theme and uses gradients for visual appeal. It also includes save and cancel buttons, and handles user interactions for managing notes effectively.
export function ClinicianNoteModal({ appointment, onClose, onSave }: Props) {
  const [note, setNote] = useState(appointment.clinicianNote)
  const [showPrev, setShowPrev] = useState(false)
  const [showFollowUp, setShowFollowUp] = useState(!!appointment.followUpDate)
  const [followUpDate, setFollowUpDate] = useState(appointment.followUpDate ?? '')
  const [followUpNote, setFollowUpNote] = useState(appointment.followUpNote ?? '')

  const handleSave = () => {
    onSave(appointment.id, note, followUpDate || undefined, followUpNote || undefined)
    onClose()
  }

  // Render the modal overlay and container, with a header showing the appointment details and a close button. The body contains a textarea for session notes, a section for scheduling follow-ups, and an accordion for previous notes. The footer has cancel and save buttons to manage the clinician's input.
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(5,10,18,0.85)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-xl rounded-2xl border shadow-2xl animate-slide-up"
        style={{ background: 'linear-gradient(145deg,#141e2f,#0f1a28)', borderColor: 'rgba(255,255,255,0.08)' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(167,139,250,0.15)' }}>
            <Stethoscope className="w-4 h-4 text-violet-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-semibold text-sm tracking-tight">Clinician Notes</h2>
            <p className="text-slate-500 text-[11px] mt-0.5 truncate">
              {appointment.patientName} · {appointment.date} · {appointment.startTime}–{appointment.endTime}
            </p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Session notes */}
          <div>
            <label className="block text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-2">
              Session Notes
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add your clinical observations, treatment notes, patient progress…"
              rows={6}
              className="w-full rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-600 resize-none focus:outline-none transition-all border"
              style={{
                background: 'rgba(0,0,0,0.25)',
                borderColor: note ? 'rgba(167,139,250,0.4)' : 'rgba(255,255,255,0.06)',
              }}
            />
            <p className="text-slate-600 text-[11px] mt-1 font-mono">{note.length} characters</p>
          </div>

          {/* Follow-up section */}
          <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
            <button
              onClick={() => setShowFollowUp(f => !f)}
              className="w-full flex items-center gap-2 px-4 py-3 text-xs font-medium transition-all hover:bg-white/3"
              style={{ color: showFollowUp ? '#86efac' : '#94a3b8' }}
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Schedule Follow-Up
              {appointment.followUpDate && (
                <span className="ml-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                  {appointment.followUpDate}
                </span>
              )}
              <span className="ml-auto">
                {showFollowUp ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </span>
            </button>
            {showFollowUp && (
              <div className="px-4 pb-4 pt-1 space-y-3" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <div>
                  <label className="block text-slate-500 text-[10px] uppercase tracking-wider font-semibold mb-1.5">
                    Follow-up Date
                  </label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full rounded-lg px-3 py-2 text-slate-200 text-xs border focus:outline-none transition-all"
                    style={{
                      background: 'rgba(0,0,0,0.3)',
                      borderColor: followUpDate ? 'rgba(134,239,172,0.4)' : 'rgba(255,255,255,0.08)',
                      colorScheme: 'dark',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-slate-500 text-[10px] uppercase tracking-wider font-semibold mb-1.5">
                    Follow-up Note
                  </label>
                  <textarea
                    value={followUpNote}
                    onChange={(e) => setFollowUpNote(e.target.value)}
                    placeholder="What to address in the follow-up session…"
                    rows={3}
                    className="w-full rounded-lg px-3 py-2 text-slate-200 text-xs placeholder-slate-600 resize-none border focus:outline-none transition-all"
                    style={{
                      background: 'rgba(0,0,0,0.3)',
                      borderColor: followUpNote ? 'rgba(134,239,172,0.4)' : 'rgba(255,255,255,0.08)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Previous notes accordion */}
          <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
            <button
              onClick={() => setShowPrev(p => !p)}
              className="w-full flex items-center gap-2 px-4 py-3 text-slate-400 hover:text-slate-300 hover:bg-white/3 transition-all text-xs font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Previous Session Notes
              <span className="ml-auto">
                {showPrev ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </span>
            </button>
            {showPrev && (
              <div className="px-4 pb-4 pt-2" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <p className="text-slate-600 text-xs italic">No previous session notes found.</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3 border-t pt-4" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-sm font-medium transition-all border"
            style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}
          >
            <Save className="w-3.5 h-3.5" />
            Save Notes
          </button>
        </div>
      </div>
    </div>
  )
}
