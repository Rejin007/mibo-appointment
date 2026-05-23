export type AppointmentStatus = 'CONFIRMED' | 'PENDING' | 'WAITING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW'

export interface Appointment {
  id: number
  patientName: string
  phone: string
  date: string          
  startTime: string     
  endTime: string       
  mode: 'In-Person' | 'Online'
  location: string
  status: AppointmentStatus
  patientNote: string
  clinicianNote: string
  mrn: string
  followUpNote?: string
  followUpDate?: string
}

export interface TimeSlot {
  startTime: string
  endTime: string
  appointment: Appointment | null
  isBreak?: boolean
  breakLabel?: string
}

export type DatePreset =
  | 'today'
  | 'yesterday'
  | 'this_week'
  | 'last_7'
  | 'last_week'
  | 'last_14'
  | 'this_month'
  | 'last_30'
  | 'last_month'
  | 'all_time'
  | 'custom'
