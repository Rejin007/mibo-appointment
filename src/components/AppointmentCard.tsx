import { Phone, Calendar, Clock, MapPin, FileText, Play, Video, Building2 } from 'lucide-react'
import { Stethoscope } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import type { Appointment } from '../types'

// Accent gradients for different appointment statuses
const STATUS_ACCENT: Record<string, string> = {
  CONFIRMED: 'linear-gradient(90deg,#059669,transparent)',
  PENDING: 'linear-gradient(90deg,#d97706,transparent)',
  IN_PROGRESS: 'linear-gradient(90deg,#7c3aed,transparent)',
  COMPLETED: 'linear-gradient(90deg,#0284c7,transparent)',
  CANCELLED: 'linear-gradient(90deg,#e11d48,transparent)',
}

// Generate consistent avatar gradients based on patient name
const AVATAR_GRADIENTS = [
  'from-violet-500 to-purple-600',
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-cyan-500 to-teal-600',
  'from-emerald-500 to-green-600',
  'from-blue-500 to-indigo-600',
]

// Utility function to get initials from patient name
function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
}

// Utility function to determine avatar gradient based on patient name
function avatarGradient(name: string) {
  return AVATAR_GRADIENTS[name.charCodeAt(0) % AVATAR_GRADIENTS.length]
}

// Component for displaying an appointment card with patient info, appointment details, and action buttons for notes and starting sessions. The card is styled with a status accent line and uses gradients for avatars based on patient names.
interface Props {
  appt: Appointment
  onPatientNote: (a: Appointment) => void
  onClinicianNote: (a: Appointment) => void
  onStartSession: (a: Appointment) => void
}

// The AppointmentCard component takes in an appointment object and callback functions for handling patient notes, clinician notes, and starting sessions. It displays the patient's initials in a gradient avatar, their name, contact information, appointment details (date, time, mode, location), and action buttons for notes and starting sessions. The card also features a colored accent line that corresponds to the appointment's status for quick visual identification.
export function AppointmentCard({ appt, onPatientNote, onClinicianNote, onStartSession }: Props) {
  const initials = getInitials(appt.patientName)
  const gradient = avatarGradient(appt.patientName)
  const accent = STATUS_ACCENT[appt.status] ?? 'transparent'

  return (
    <div
      className="rounded-2xl border transition-all hover:border-white/10 animate-slide-up"
      style={{
        background: 'linear-gradient(145deg,rgba(20,30,47,0.9),rgba(15,24,40,0.9))',
        borderColor: 'rgba(255,255,255,0.06)',
      }}
    >
      {/* Status accent line */}
      <div className="h-0.5 rounded-t-2xl" style={{ background: accent }} />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-sm font-bold tracking-tight shrink-0 shadow-lg`}
            >
              {initials}
            </div>
            <div>
              <p className="text-white font-semibold text-sm tracking-tight">{appt.patientName}</p>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <Phone className="w-3 h-3 text-slate-500" />
                <span className="text-slate-500 text-[11px]">+{appt.phone}</span>
                <span className="text-slate-700 text-[11px]">·</span>
                <span className="text-slate-500 text-[11px] font-mono">MRN {appt.mrn}</span>
              </div>
            </div>
          </div>
          <StatusBadge status={appt.status} />
        </div>

        {/* Meta grid */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl p-3.5 mb-4"
          style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.04)' }}
        >
          {[
            { label: 'Date', icon: Calendar, value: appt.date, iconCls: 'text-slate-400' },
            { label: 'Time', icon: Clock, value: `${appt.startTime} - ${appt.endTime}`, iconCls: 'text-slate-400' },
            {
              label: 'Mode',
              icon: appt.mode === 'Online' ? Video : Building2,
              value: appt.mode,
              iconCls: appt.mode === 'Online' ? 'text-sky-400' : 'text-teal-400',
            },
            { label: 'Location', icon: MapPin, value: appt.location, iconCls: 'text-slate-400' },
          ].map(({ label, icon: Icon, value, iconCls }) => (
            <div key={label} className="flex flex-col gap-1 min-w-0">
              <span className="text-slate-600 text-[10px] uppercase tracking-wider font-semibold">{label}</span>
              <div className="flex items-center gap-1.5 min-w-0">
                <Icon className={`w-3 h-3 shrink-0 ${iconCls}`} />
                <span className="text-slate-300 text-xs font-medium truncate">{value}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Patient Note Button */}
          <button
            onClick={() => onPatientNote(appt)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sky-400 text-xs font-medium transition-all hover:text-sky-300 hover:bg-sky-500/10 border"
            style={{ borderColor: 'rgba(56,189,248,0.2)', background: 'rgba(56,189,248,0.06)' }}
          >
            <FileText className="w-3.5 h-3.5" />
            Patient Note
            {appt.patientNote && (
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 ml-0.5 shrink-0" />
            )}
          </button>

          {/* Clinician Note Button */}
          <button
            onClick={() => onClinicianNote(appt)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-violet-400 text-xs font-medium transition-all hover:text-violet-300 hover:bg-violet-500/10 border"
            style={{ borderColor: 'rgba(167,139,250,0.2)', background: 'rgba(167,139,250,0.06)' }}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            Clinician Note
            {appt.clinicianNote && (
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 ml-0.5 shrink-0" />
            )}
          </button>

          {appt.status !== 'COMPLETED' && appt.status !== 'CANCELLED' && (
            <button
              onClick={() => onStartSession(appt)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-emerald-400 text-xs font-semibold transition-all hover:text-emerald-300 hover:bg-emerald-500/10 border ml-auto"
              style={{ borderColor: 'rgba(52,211,153,0.25)', background: 'rgba(52,211,153,0.08)' }}
            >
              <Play className="w-3.5 h-3.5" />
              Start Session
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
