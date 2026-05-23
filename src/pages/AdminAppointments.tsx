import { useState, useMemo } from 'react'
import { Video, Building2, CalendarPlus, User } from 'lucide-react'
import toast from 'react-hot-toast'

import { Sidebar } from '../components/Sidebar'
import { Topbar } from '../components/Topbar'
import { DateRangePicker, computeRange } from '../components/DateRangePicker'
import { StatusBadge } from '../components/StatusBadge'
import { PatientNoteModal } from '../components/PatientNoteModal'
import { ClinicianNoteModal } from '../components/ClinicianNoteModal'
import { StartSessionModal } from '../components/StartSessionModal'
import { SlotDetailModal } from '../components/SlotDetailModal'
import { useAppointments } from '../hooks/useAppointments'
import type { Appointment, DatePreset } from '../types'

// Mapping of appointment statuses to their corresponding left border colors for visual indication in the appointment list. Each status is associated with a specific color that helps users quickly identify the status of each appointment at a glance.
const STATUS_LEFT_BORDER: Record<string, string> = {
  CONFIRMED: '#10b981',
  PENDING: '#f59e0b',
  WAITING: '#f97316',
  ONGOING: '#8b5cf6',
  COMPLETED: '#0ea5e9',
  CANCELLED: '#f43f5e',
  NO_SHOW: '#64748b',
  IN_PROGRESS: '#8b5cf6',
}

// Utility
function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Utility function to format a date string into a more human-readable format for display in the appointment list. It checks if the date corresponds to today, tomorrow, or yesterday and adds a prefix accordingly. The formatted string includes the day of the week and the date in a concise format (e.g., "Today · Monday, Jan 01, 2024"), making it easier for users to understand the appointment dates at a glance.
function formatDateHeading(dateStr: string) {
  const d = new Date(dateStr)
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1)
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1)
  const target = new Date(d); target.setHours(0, 0, 0, 0)

  const dayName = d.toLocaleDateString('en-US', { weekday: 'long' })
  const formatted = d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })

  let prefix = ''
  if (target.getTime() === today.getTime()) prefix = 'Today · '
  else if (target.getTime() === yesterday.getTime()) prefix = 'Yesterday · '
  else if (target.getTime() === tomorrow.getTime()) prefix = 'Tomorrow · '

  return `${prefix}${dayName}, ${formatted}`
}

// Utility
function toMinutes(t: string) {
  const [time, ampm] = t.split(' ')
  const [h, m] = time.split(':').map(Number)
  return (ampm === 'PM' && h !== 12 ? h + 12 : ampm === 'AM' && h === 12 ? 0 : h) * 60 + m
}

export default function AdminAppointments() {
  // Default sidebar closed on mobile, open on desktop
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768)
  // Date range state for filtering appointments, with a preset (e.g., 'today', 'week', 'month') and an optional custom range for more specific filtering. This state is used to determine which appointments to display based on their dates.
  const [datePreset, setDatePreset] = useState<DatePreset>('today')
  // State for managing the currently selected appointment for various modals (patient note, clinician note, start session, and slot details). Each state variable holds the appointment object that is currently being viewed or edited in the corresponding modal, allowing the modals to display the relevant information and handle user interactions effectively.
  const [customRange, setCustomRange] = useState<{ start: string; end: string } | null>(null)

  // State variables for managing the currently selected appointment for different modals (patient note, clinician note, start session, and slot details). Each state variable holds the appointment object that is currently being viewed or edited in the corresponding modal, allowing the modals to display the relevant information and handle user interactions effectively.
  const [patientNoteAppt, setPatientNoteAppt] = useState<Appointment | null>(null)
  // ClinicianNoteModal state to manage the currently selected appointment for adding or editing clinician notes. This state variable holds the appointment object that is being viewed or edited in the ClinicianNoteModal, allowing the modal to display the relevant information and handle user interactions for managing clinician notes effectively.
  const [clinicianNoteAppt, setClinicianNoteAppt] = useState<Appointment | null>(null)
  // State variable for managing the currently selected appointment for starting a session. This state holds the appointment object that is being viewed or edited in the StartSessionModal, allowing the modal to display the relevant information and handle user interactions for initiating sessions effectively.
  const [startSessionAppt, setStartSessionAppt] = useState<Appointment | null>(null)
  // State variable for managing the currently selected appointment for viewing slot details. This state holds the appointment object that is being viewed in the SlotDetailModal, allowing the modal to display the relevant information and handle user interactions for viewing appointment slot details effectively.
  const [detailAppt, setDetailAppt] = useState<Appointment | null>(null)

  // Using the useAppointments hook to manage appointments data and related operations. The hook provides the current list of appointments and various functions for filtering by date range, saving notes, starting sessions, marking appointments as waiting or completed, and calculating statistics. This allows the component to easily access and manipulate appointment data without needing to manage state or logic directly within the component.
  const { appointments, getForDateRange, getUniqueDates, saveNote, startSession, markWaiting, markComplete, stats } = useAppointments()

  // Memoized value for the active date range based on the selected date preset and custom range. This value is used to determine which appointments to display based on their dates, and it updates whenever the date preset or custom range changes, ensuring that the displayed appointments are always relevant to the selected date filter.
  const activeRange = useMemo(() => {
    return datePreset === 'custom' && customRange ? customRange : computeRange(datePreset)
  }, [datePreset, customRange])

  // Handler function for changing the date range filter. It updates the date preset and custom range state based on user selection from the DateRangePicker component. This function allows users to easily switch between different date presets (e.g., today, week, month) or set a custom date range for filtering appointments, ensuring that the displayed appointments are relevant to the user's chosen time frame.
  const handleDateChange = (preset: DatePreset, range: { start: string; end: string }) => {
    setDatePreset(preset)
    if (preset === 'custom') setCustomRange(range)
    else setCustomRange(null)
  }

  // Getting the unique appointment dates for the currently selected date range preset and custom range. This is used to display the available dates for filtering or selection in the UI, allowing users to quickly see which dates have appointments scheduled and easily navigate through them.
  const uniqueDates = getUniqueDates(datePreset, customRange)
  // Calculating statistics for the currently selected date range preset and custom range. This provides an overview of the total number of appointments and counts for each status (waiting, ongoing, completed, etc.) based on the filtered appointments for the given preset and optional custom range, allowing users to quickly assess the appointment distribution and status at a glance.
  const currentStats = stats(datePreset, customRange)

  // Memoized value for grouping appointments by date based on the currently selected date range preset and custom range. This groups the filtered appointments into a record where each key is a date and the value is an array of appointments for that date. The appointments within each date are also sorted by their start time, allowing for organized display of appointments in the UI based on their scheduled dates and times.
  const byDate = useMemo(() => {
    // Filter appointments based on the selected date range
    const filtered = getForDateRange(datePreset, customRange)
    // Group appointments by date
    const map: Record<string, Appointment[]> = {}
    // Iterate through the filtered appointments and group them by their date. For each appointment, it checks if the date key already exists in the map; if not, it initializes an empty array for that date. Then it pushes the appointment into the corresponding date array. After grouping, it sorts the appointments within each date by their start time to ensure they are displayed in chronological order in the UI.
    filtered.forEach(a => {
      if (!map[a.date]) map[a.date] = []
      map[a.date].push(a)
    })
    Object.keys(map).forEach(date => {
      map[date].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime))
    })
    return map
  }, [appointments, datePreset, customRange])

  // Handler function to mark a session as complete. It takes the appointment ID as an argument, updates the appointment status to 'COMPLETED' using the markComplete function from the useAppointments hook, and displays a success toast notification to inform the user that the session has been marked as complete.
  const handleCompleteSession = (id: number) => {
    markComplete(id)
    toast.success('Session marked as complete')
  }

  // Handler function to mark a patient as waiting. It takes the appointment ID as an argument, updates the appointment status to 'WAITING' using the markWaiting function from the useAppointments hook, and displays a success toast notification to inform the user that the patient has been marked as waiting.
  const handleMarkWaiting = (id: number) => {
    markWaiting(id)
    toast.success('Patient marked as waiting')
  }

  // Handler function to save clinician notes for a specific appointment. It takes the appointment ID, the note content, and optional follow-up date and note as arguments. The function updates the appointment with the new note and follow-up information using the saveNote function from the useAppointments hook, and then displays a success toast notification to inform the user that the clinician notes have been saved successfully.
  const isToday = datePreset === 'today'

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: '#080f1a', fontFamily: '"DM Sans", ui-sans-serif, sans-serif' }}
    >
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(o => !o)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar
          breadcrumb="My Appointments"
          onMenuClick={() => setSidebarOpen(o => !o)}
        />

        <main className="flex-1 overflow-y-auto px-3 md:px-6 py-4 md:py-5 space-y-4 md:space-y-5">

          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <h1 className="text-white font-bold text-lg tracking-tight">Appointments</h1>
              <p className="text-slate-500 text-xs mt-0.5">
                Dr. Ria Mary Jojo · {uniqueDates.length > 0
                  ? uniqueDates.length === 1
                    ? formatDateHeading(uniqueDates[0])
                    : `${uniqueDates.length} days`
                  : 'No appointments'}
              </p>
            </div>
            <div className="shrink-0">
              <DateRangePicker
                value={{ preset: datePreset, range: activeRange }}
                onChange={handleDateChange}
              />
            </div>
          </div>

          {/* Stats row - 3 cols on mobile, 6 on lg */}
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 md:gap-3">
            {[
              { label: 'Total', value: currentStats.total, color: '#94a3b8', bg: 'rgba(148,163,184,0.08)' },
              { label: 'Waiting', value: currentStats.waiting, color: '#f97316', bg: 'rgba(249,115,22,0.08)' },
              { label: 'Ongoing', value: currentStats.ongoing, color: '#a78bfa', bg: 'rgba(167,139,250,0.08)' },
              { label: 'Confirmed', value: currentStats.confirmed, color: '#34d399', bg: 'rgba(52,211,153,0.08)' },
              { label: 'Completed', value: currentStats.completed, color: '#38bdf8', bg: 'rgba(56,189,248,0.08)' },
              { label: 'Cancelled', value: currentStats.cancelled, color: '#fb7185', bg: 'rgba(251,113,133,0.08)' },
            ].map(s => (
              <div
                key={s.label}
                className="rounded-xl px-3 md:px-4 py-3 border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                style={{ background: s.bg, borderColor: 'rgba(255,255,255,0.06)' }}
              >
                <span className="text-slate-500 text-[9px] md:text-[11px] font-semibold uppercase tracking-wide leading-tight">
                  {s.label}
                </span>
                <span className="text-base md:text-lg font-bold" style={{ color: s.color }}>
                  {s.value}
                </span>
              </div>
            ))}
          </div>

          {/* Appointment list */}
          {uniqueDates.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-20 rounded-2xl border"
              style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: 'rgba(255,255,255,0.05)' }}
              >
                <CalendarPlus className="w-6 h-6 text-slate-600" />
              </div>
              <p className="text-slate-500 text-sm font-medium">No appointments found</p>
              <p className="text-slate-600 text-xs mt-1">Try selecting a different date range</p>
            </div>
          ) : (
            uniqueDates.map(date => {
              const dayAppts = byDate[date] ?? []
              return (
                <div
                  key={date}
                  className="rounded-2xl border overflow-hidden"
                  style={{ borderColor: 'rgba(255,255,255,0.07)', background: 'rgba(12,20,35,0.6)' }}
                >
                  {/* Date header */}
                  <div
                    className="flex items-center justify-between px-4 md:px-5 py-3 border-b"
                    style={{
                      borderColor: 'rgba(255,255,255,0.06)',
                      background: 'rgba(255,255,255,0.02)',
                    }}
                  >
                    {/* Date */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: isToday && date === uniqueDates[0] ? '#2dd4bf' : '#334155' }}
                      />
                      <span className="text-white text-xs md:text-sm font-semibold truncate">
                        {formatDateHeading(date)}
                      </span>
                    </div>
                    {/* Slot count */}
                    <span className="text-slate-600 text-xs shrink-0 ml-2">
                      {dayAppts.length} slot{dayAppts.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Desktop table header - hidden on mobile */}
                  <div
                    className="hidden md:grid text-[10px] font-semibold uppercase tracking-wider text-slate-600 px-5 py-2 border-b"
                    style={{
                      gridTemplateColumns: '110px 1fr 110px 90px 130px',
                      borderColor: 'rgba(255,255,255,0.04)',
                      background: 'rgba(0,0,0,0.15)',
                    }}
                  >
                    <span>Time</span>
                    <span>Patient</span>
                    <span>MRN</span>
                    <span>Mode</span>
                    <span>Status</span>
                  </div>

                  {/* Rows */}
                  {dayAppts.map((appt, idx) => {
                    const accentColor = STATUS_LEFT_BORDER[appt.status] ?? '#334155'
                    const isBooked = !!appt.patientName

                    return (
                      <button
                        key={appt.id}
                        onClick={() => isBooked ? setDetailAppt(appt) : undefined}
                        className={`w-full border-b text-left transition-all group ${isBooked ? 'hover:bg-white/[0.03] cursor-pointer' : 'cursor-default'}`}
                        style={{
                          borderColor: 'rgba(255,255,255,0.04)',
                          borderLeft: `3px solid ${accentColor}`,
                          background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                        }}
                      >
                        {/* ── Desktop row (md+) ── */}
                        <div
                          className="hidden md:grid items-center px-5 py-3"
                          style={{ gridTemplateColumns: '110px 1fr 110px 90px 130px' }}
                        >
                          {/* Time */}
                          <div className="flex flex-col">
                            <span className="text-slate-300 text-xs font-semibold font-mono">{appt.startTime}</span>
                            <span className="text-slate-600 text-[10px] font-mono">{appt.endTime}</span>
                          </div>
                          {/* Patient */}
                          <div className="flex items-center gap-2.5 min-w-0 pr-4">
                            {isBooked ? (
                              <>
                                <div
                                  className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                                  style={{ background: 'linear-gradient(135deg,#0d9488,#0891b2)' }}
                                >
                                  {appt.patientName.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-slate-200 text-xs font-medium truncate group-hover:text-white transition-colors">
                                    {appt.patientName}
                                  </p>
                                  {appt.followUpDate && (
                                    <p className="text-emerald-400 text-[10px] flex items-center gap-1">
                                      <CalendarPlus className="w-2.5 h-2.5" />
                                      Follow-up {appt.followUpDate}
                                    </p>
                                  )}
                                </div>
                              </>
                            ) : (
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.1)' }}
                                >
                                  <User className="w-3.5 h-3.5 text-slate-700" />
                                </div>
                                <span className="text-slate-700 text-xs italic">-</span>
                              </div>
                            )}
                          </div>
                          {/* MRN */}
                          <span className="text-slate-500 text-[11px] font-mono">{appt.mrn || '-'}</span>
                          {/* Mode */}
                          <div className="flex items-center gap-1.5">
                            {/* Mode indicator */}
                            {isBooked ? (
                              // Display different icons and text based on whether the appointment mode is 'Online' or 'In-Person'. For online appointments, it shows a video icon with "Online" text, and for in-person appointments, it shows a building icon with "In-Person" text. If the appointment is not booked, it displays a dash to indicate that the mode is not applicable.
                              appt.mode === 'Online'
                                ? <><Video className="w-3 h-3 text-sky-400" /><span className="text-slate-400 text-[11px]">Online</span></>
                                : <><Building2 className="w-3 h-3 text-teal-400" /><span className="text-slate-400 text-[11px]">In-Person</span></>
                            ) : <span className="text-slate-700 text-[11px]">-</span>}
                          </div>
                          {/* Status */}
                          <div>
                            {isBooked
                              ? <StatusBadge status={appt.status} />
                              : <span className="text-slate-700 text-[11px]">-</span>}
                          </div>
                        </div>

                        {/* ── Mobile card */}
                        <div className="md:hidden px-4 py-3 flex items-start gap-3">
                          {/* Avatar */}
                          {isBooked ? (
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[10px] font-bold shrink-0 mt-0.5"
                              style={{ background: 'linear-gradient(135deg,#0d9488,#0891b2)' }}
                            >
                              {/* Patient name initials */}
                              {appt.patientName.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()}
                            </div>
                          ) : (
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                              style={{ background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.1)' }}
                            >
                              <User className="w-3.5 h-3.5 text-slate-700" />
                            </div>
                          )}

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            {/* Row 1: name + status */}
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-slate-200 text-sm font-medium truncate group-hover:text-white transition-colors">
                                {isBooked ? appt.patientName : <span className="text-slate-600 italic">Empty slot</span>}
                              </p>
                              {isBooked && <StatusBadge status={appt.status} />}
                            </div>

                            {/* Row 2: time + mode + MRN */}
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              <span className="text-slate-500 text-[11px] font-mono">
                                {appt.startTime} – {appt.endTime}
                              </span>
                              {isBooked && (
                                <>
                                  {/* Mode indicator */}
                                  <span className="text-slate-700 text-[10px]">·</span>
                                  <div className="flex items-center gap-1">
                                    {appt.mode === 'Online'
                                      ? <><Video className="w-3 h-3 text-sky-400" /><span className="text-slate-500 text-[11px]">Online</span></>
                                      : <><Building2 className="w-3 h-3 text-teal-400" /><span className="text-slate-500 text-[11px]">In-Person</span></>
                                    }
                                  </div>
                                  {/* MRN */}
                                  {appt.mrn && (
                                    <>
                                      <span className="text-slate-700 text-[10px]">·</span>
                                      <span className="text-slate-600 text-[11px] font-mono">{appt.mrn}</span>
                                    </>
                                  )}
                                </>
                              )}
                            </div>

                            {/* Follow-up */}
                            {appt.followUpDate && (
                              <p className="text-emerald-400 text-[10px] flex items-center gap-1 mt-1">
                                <CalendarPlus className="w-2.5 h-2.5" />
                                Follow-up {appt.followUpDate}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )
            })
          )}
        </main>
      </div>

      {/* Modals */}
      {patientNoteAppt && (
        <PatientNoteModal
          note={patientNoteAppt.patientNote}
          patientName={patientNoteAppt.patientName}
          onClose={() => setPatientNoteAppt(null)}
        />
      )}

      {/* Clinician Note Modal */}
      {clinicianNoteAppt && (
        <ClinicianNoteModal
          appointment={clinicianNoteAppt}
          onClose={() => setClinicianNoteAppt(null)}
          onSave={(id, note, fuDate, fuNote) => {
            saveNote(id, note, fuDate, fuNote)
            toast.success('Notes saved')
          }}
        />
      )}

      {/* Start Session Modal */}
      {startSessionAppt && (
        <StartSessionModal
          appointment={startSessionAppt}
          onClose={() => setStartSessionAppt(null)}
          onStart={(id) => {
            startSession(id)
            toast.success('Session started')
          }}
        />
      )}

      {/* Slot Detail Modal */}
      {detailAppt && (
        <SlotDetailModal
          appointment={detailAppt}
          onClose={() => setDetailAppt(null)}
          onPatientNote={(a) => { setDetailAppt(null); setPatientNoteAppt(a) }}
          onClinicianNote={(a) => { setDetailAppt(null); setClinicianNoteAppt(a) }}
          onStartSession={(a) => { setDetailAppt(null); setStartSessionAppt(a) }}
          onComplete={(id) => { handleCompleteSession(id); setDetailAppt(null) }}
          onWaiting={(id) => { handleMarkWaiting(id); setDetailAppt(null) }}
        />
      )}
    </div>
  )
}