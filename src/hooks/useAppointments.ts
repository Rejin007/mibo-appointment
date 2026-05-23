import { useState } from 'react'
import { ALL_APPOINTMENTS } from '../data/appointments'
import type { Appointment, DatePreset } from '../types'
import { computeRange } from '../components/DateRangePicker'

// Custom hook for managing appointments data and related operations. It provides functions to filter appointments by date range, get unique appointment dates, save clinician notes, start sessions, mark appointments as waiting or completed, and calculate statistics for a given date range. The hook uses React's useState to manage the appointments state and updates it based on user interactions.
function parseAppointmentDate(dateStr: string): Date {
  return new Date(dateStr)
}

// Utility function to get the start of the day for a given date, used for comparing appointment dates without time components. This ensures that appointments are correctly filtered based on their date regardless of the time they were scheduled for.
function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

// Utility function to parse an ISO date string (YYYY-MM-DD) into a JavaScript Date object. This is used to convert appointment date strings into Date objects for easier manipulation and comparison when filtering appointments by date range.
function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// The useAppointments hook encapsulates all logic related to managing appointments, including filtering by date range, saving notes, starting sessions, and calculating statistics. It returns the current list of appointments and the various functions for interacting with them, allowing components to easily access and manipulate appointment data without needing to manage state or logic directly.
export function useAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>(ALL_APPOINTMENTS)

  const getForDateRange = (preset: DatePreset, customRange?: { start: string; end: string } | null) => {
    const range = preset === 'custom' && customRange ? customRange : computeRange(preset)
    const rangeStart = startOfDay(parseISO(range.start))
    const rangeEnd = startOfDay(parseISO(range.end))

    return appointments.filter((a) => {
      const d = startOfDay(parseAppointmentDate(a.date))
      return d >= rangeStart && d <= rangeEnd
    })
  }

  // Utility function to get unique appointment dates for a given date range preset. It uses the getForDateRange function to filter appointments based on the specified preset and then extracts the unique dates from those appointments. The resulting list of dates is sorted in ascending order, allowing components to easily display available dates for filtering or selection.
  const getUniqueDates = (preset: DatePreset, customRange?: { start: string; end: string } | null): string[] => {
    const appts = getForDateRange(preset, customRange)
    const dates = [...new Set(appts.map(a => a.date))]
    return dates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
  }

  // Function to save clinician notes for a specific appointment. It takes the appointment ID, the note content, and optional follow-up date and note. The function updates the appointments state by mapping through the existing appointments and updating the one that matches the provided ID with the new note and follow-up information.
  const saveNote = (id: number, note: string, followUpDate?: string, followUpNote?: string) => {
    setAppointments(prev =>
      prev.map(a => a.id === id
        ? { ...a, clinicianNote: note, followUpDate, followUpNote }
        : a
      )
    )
  }

  // Function to start a session for a specific appointment by updating its status to 'ONGOING'. It takes the appointment ID as an argument and updates the appointments state accordingly, allowing the UI to reflect the change in status for that appointment.
  const startSession = (id: number) => {
    setAppointments(prev =>
      prev.map(a => a.id === id ? { ...a, status: 'ONGOING' as const } : a)
    )
  }

  //  Function to mark an appointment as 'WAITING' based on its ID. This updates the status of the specified appointment in the state, allowing the UI to indicate that the patient is waiting for their session to begin.
  const markWaiting = (id: number) => {
    setAppointments(prev =>
      prev.map(a => a.id === id ? { ...a, status: 'WAITING' as const } : a)
    )
  }

  // Function to mark an appointment as 'COMPLETED' based on its ID. This updates the status of the specified appointment in the state, allowing the UI to reflect that the session has been completed.
  const markComplete = (id: number) => {
    setAppointments(prev =>
      prev.map(a => a.id === id ? { ...a, status: 'COMPLETED' as const } : a)
    )
  }

  //  Function to calculate statistics for appointments within a specified date range preset. It returns an object containing the total number of appointments and counts for each status (waiting, ongoing, completed, pending, confirmed, cancelled) based on the filtered appointments for the given preset and optional custom range.
  const stats = (preset: DatePreset, customRange?: { start: string; end: string } | null) => {
    const appts = getForDateRange(preset, customRange)
    return {
      total: appts.length,
      waiting: appts.filter(a => a.status === 'WAITING').length,
      ongoing: appts.filter(a => a.status === 'ONGOING').length,
      completed: appts.filter(a => a.status === 'COMPLETED').length,
      pending: appts.filter(a => a.status === 'PENDING').length,
      confirmed: appts.filter(a => a.status === 'CONFIRMED').length,
      cancelled: appts.filter(a => a.status === 'CANCELLED').length,
    }
  }

  return { appointments, getForDateRange, getUniqueDates, saveNote, startSession, markWaiting, markComplete, stats }
}
