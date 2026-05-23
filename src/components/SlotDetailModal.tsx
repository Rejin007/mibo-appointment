import { X, Phone, Video, Building2, FileText, Play, Stethoscope, CalendarPlus, Clock } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import type { Appointment } from '../types'

// SlotDetailModal component displays detailed information about a specific appointment slot, including patient details, appointment time, mode, location, and status. It also provides action buttons for adding patient and clinician notes, starting sessions, and marking appointments as waiting or complete. The modal is styled with a dark theme and uses gradients for visual appeal. It can be dismissed by clicking outside of it or by clicking the dismiss button in the header.
interface Props {
  appointment: Appointment
  onClose: () => void
  onPatientNote: (a: Appointment) => void
  onClinicianNote: (a: Appointment) => void
  onStartSession: (a: Appointment) => void
  onComplete: (id: number) => void
  onWaiting: (id: number) => void
}

// The SlotDetailModal component displays detailed information about a specific appointment slot, including patient details, appointment time, mode, location, and status. It also provides action buttons for adding patient and clinician notes, starting sessions, and marking appointments as waiting or complete. The modal is styled with a dark theme and uses gradients for visual appeal. It can be dismissed by clicking outside of it or by clicking the dismiss button in the header.
export function SlotDetailModal({
  appointment,
  onClose,
  onPatientNote,
  onClinicianNote,
  onStartSession,
  onComplete,
  onWaiting,
}: Props) {
  const isActionable = !['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(appointment.status)

  // Render the modal overlay and container, with a header showing the patient's name, MRN, and contact info, along with a close button. The body contains appointment details such as time, mode, location, and status, as well as action buttons for notes and session management. If the appointment has a follow-up date, it also displays that information prominently.
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(5,10,18,0.85)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-md rounded-2xl border shadow-2xl animate-slide-up"
        style={{ background: 'linear-gradient(145deg,#141e2f,#0f1a28)', borderColor: 'rgba(255,255,255,0.08)' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0"
            style={{ background: 'linear-gradient(135deg,#0d9488,#0891b2)' }}
          >
            {appointment.patientName
              ? appointment.patientName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
              : '?'}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-semibold text-sm tracking-tight truncate">
              {appointment.patientName || 'Unnamed Patient'}
            </h2>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              {appointment.mrn && (
                <span className="text-slate-500 text-[11px] font-mono">MRN {appointment.mrn}</span>
              )}
              {appointment.phone && (
                <>
                  <span className="text-slate-700">·</span>
                  <span className="text-slate-500 text-[11px] flex items-center gap-1">
                    <Phone className="w-2.5 h-2.5" />
                    +{appointment.phone}
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge status={appointment.status} />
            <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Info grid */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3 rounded-xl p-3.5" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="flex flex-col gap-1">
              <span className="text-slate-600 text-[10px] uppercase tracking-wider font-semibold">Time</span>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-slate-400" />
                <span className="text-slate-300 text-xs font-medium">{appointment.startTime} - {appointment.endTime}</span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-slate-600 text-[10px] uppercase tracking-wider font-semibold">Mode</span>
              <div className="flex items-center gap-1.5">
                {appointment.mode === 'Online'
                  ? <Video className="w-3 h-3 text-sky-400" />
                  : <Building2 className="w-3 h-3 text-teal-400" />}
                <span className="text-slate-300 text-xs font-medium">{appointment.mode}</span>
              </div>
            </div>
            <div className="flex flex-col gap-1 col-span-2">
              <span className="text-slate-600 text-[10px] uppercase tracking-wider font-semibold">Location</span>
              <span className="text-slate-300 text-xs font-medium">{appointment.location}</span>
            </div>
          </div>

          {/* Follow-up badge if exists */}
          {appointment.followUpDate && (
            <div
              className="flex items-start gap-2.5 rounded-xl px-4 py-3 border"
              style={{ background: 'rgba(134,239,172,0.05)', borderColor: 'rgba(134,239,172,0.2)' }}
            >
              <CalendarPlus className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-emerald-400 text-xs font-semibold">Follow-up: {appointment.followUpDate}</p>
                {appointment.followUpNote && (
                  <p className="text-emerald-300/70 text-[11px] mt-0.5 leading-relaxed">{appointment.followUpNote}</p>
                )}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { onPatientNote(appointment); onClose() }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sky-400 text-xs font-medium transition-all hover:text-sky-300 hover:bg-sky-500/10 border"
              style={{ borderColor: 'rgba(56,189,248,0.2)', background: 'rgba(56,189,248,0.06)' }}
            >
              <FileText className="w-3.5 h-3.5" />
              Patient Note
              {appointment.patientNote && <span className="w-1.5 h-1.5 rounded-full bg-sky-400 ml-0.5" />}
            </button>

            <button
              onClick={() => { onClinicianNote(appointment); onClose() }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-violet-400 text-xs font-medium transition-all hover:text-violet-300 hover:bg-violet-500/10 border"
              style={{ borderColor: 'rgba(167,139,250,0.2)', background: 'rgba(167,139,250,0.06)' }}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              Clinician Note
              {appointment.clinicianNote && <span className="w-1.5 h-1.5 rounded-full bg-violet-400 ml-0.5" />}
            </button>
          </div>

          {/* Status action buttons */}
          {isActionable && (
            <div className="flex flex-wrap gap-2 pt-1 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              {appointment.status === 'CONFIRMED' || appointment.status === 'PENDING' ? (
              //  Only show "Mark as Waiting" for CONFIRMED or PENDING appointments, not for those already WAITING or in other states.
               <button
                  onClick={() => { onWaiting(appointment.id); onClose() }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-orange-400 text-xs font-medium transition-all hover:text-orange-300 hover:bg-orange-500/10 border"
                  style={{ borderColor: 'rgba(251,146,60,0.2)', background: 'rgba(251,146,60,0.06)' }}
                >
                  Mark as Waiting
                </button>
              ) : null}

              {/* Start Session button */}
              {['CONFIRMED', 'PENDING', 'WAITING'].includes(appointment.status) && (
                <button
                  onClick={() => { onStartSession(appointment); onClose() }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-emerald-400 text-xs font-semibold transition-all hover:text-emerald-300 hover:bg-emerald-500/10 border"
                  style={{ borderColor: 'rgba(52,211,153,0.25)', background: 'rgba(52,211,153,0.08)' }}
                >
                  <Play className="w-3.5 h-3.5" />
                  Start Session
                </button>
              )}

              {/* Mark Complete button */}
              {appointment.status === 'ONGOING' && (
                <button
                  onClick={() => { onComplete(appointment.id); onClose() }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sky-400 text-xs font-semibold transition-all hover:text-sky-300 hover:bg-sky-500/10 border"
                  style={{ borderColor: 'rgba(56,189,248,0.25)', background: 'rgba(56,189,248,0.08)' }}
                >
                  Mark Complete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
