import { useState, useRef, useEffect } from 'react'
import { Calendar, ChevronLeft, ChevronRight, ChevronDown, X } from 'lucide-react' // for Icons
import type { DatePreset } from '../types' // Type import

// Represents selected date range
interface DateRange {
  start: string
  end: string
}

// Component props
interface Props {
  value: { preset: DatePreset; range: DateRange } // Current selected value
  onChange: (preset: DatePreset, range: DateRange) => void // Callback when value changes
}

// ============ PRESET DATE OPTIONS  -==============================
const PRESETS: { key: DatePreset; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'this_week', label: 'This week (Sun - Today)' },
  { key: 'last_7', label: 'Last 7 days' },
  { key: 'last_week', label: 'Last week (Sun - Sat)' },
  { key: 'last_14', label: 'Last 14 days' },
  { key: 'this_month', label: 'This month' },
  { key: 'last_30', label: 'Last 30 days' },
  { key: 'last_month', label: 'Last month' },
  { key: 'all_time', label: 'All time' },
]

// ============ DATE RANGE CALCULATIONS  -==============================

// Convert JS Date => YYYY-MM-DD
function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Convert YYYY-MM-DD => JS Date
function parseISO(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// Get start of week (Sunday)
function startOfWeek(d: Date) {
  const r = new Date(d);
  r.setDate(d.getDate() - d.getDay()); return r
} // Move backwards to Sunday

// Get first day of month
function startOfMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth(), 1) }

// Get last day of month
function endOfMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth() + 1, 0) }

// =============== COMPUTE RANGE BASED ON PRESET ==============
export function computeRange(preset: DatePreset): DateRange {
  const today = new Date(); // Today's date
  today.setHours(0, 0, 0, 0) // Remove time portion
  const yesterday = new Date(today); // Yesterday
  yesterday.setDate(today.getDate() - 1)
  switch (preset) {
    // Today only
    case 'today': return { start: toISO(today), end: toISO(today) }
    // Yesterday only
    case 'yesterday': return { start: toISO(yesterday), end: toISO(yesterday) }
    // This week
    case 'this_week': {
      const sw = startOfWeek(today);
      return { start: toISO(sw), end: toISO(today) }
    }
    // Last 7 days
    case 'last_7': {
      const d = new Date(today); d.setDate(today.getDate() - 6);
      return { start: toISO(d), end: toISO(today) }
    }
    // Last week
    case 'last_week': {
      const sw = startOfWeek(today); sw.setDate(sw.getDate() - 7); // Previous Sunday
      const ew = new Date(sw); ew.setDate(sw.getDate() + 6); // Previous Saturday
      return { start: toISO(sw), end: toISO(ew) }
    }
    // Last 14 days
    case 'last_14': {
      const d = new Date(today);
      d.setDate(today.getDate() - 13);
      return { start: toISO(d), end: toISO(today) }
    }
    // This month
    case 'this_month':
      return {
        start: toISO(startOfMonth(today)),
        end: toISO(today)
      }
    // Last 30 days
    case 'last_30': {
      const d = new Date(today);
      d.setDate(today.getDate() - 29);
      return {
        start: toISO(d),
        end: toISO(today)
      }
    }
    // Last month
    case 'last_month': {
      // First day of previous month
      const lm = new Date(today.getFullYear(),
        today.getMonth() - 1, 1);
      return {
        start: toISO(startOfMonth(lm)),
        end: toISO(endOfMonth(lm))
      }
    }
    // All dates
    case 'all_time':
      return {
        start: '2020-01-01',
        end: '2099-12-31'
      }
    // Fallback
    default:
      return {
        start: toISO(today),
        end: toISO(today)
      }
  }
}

// ========================= FORMAT DISPLAY TEXT   =====================
function formatDisplay(
  range: DateRange,
  preset: DatePreset
): string {
  // Find matching preset label
  const label = PRESETS.find(
    (p) => p.key === preset
  )?.label
  // Use preset label if not custom
  if (label && preset !== 'custom') return label
  // Format custom range
  const fmt = (s: string) =>
    parseISO(s).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  return `${fmt(range.start)} - ${fmt(range.end)}`
}

// ======================== MINI CALENDAR COMPONENT  =====================
// Weekday names
const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
// Month names
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// Mini calendar for selecting custom date range
interface CalendarProps {
  // Current calendar view (year and month)
  viewYear: number;
  viewMonth: number;
  // Callbacks for navigating months
  onPrev: () => void;
  // Callback for navigating to next month
  onNext: () => void
  //  Whether user is currently selecting start or end date
  selecting: 'start' | 'end'
  // Currently selected date
  range: DateRange
  // Callback when a day is clicked - returns date in YYYY-MM-DD format
  onDayClick: (iso: string) => void
  // Currently hovered date (for range preview)
  hoverDate: string | null
  // Callback when hovering over a date - used for showing range preview on hover
  onHover: (iso: string | null) => void
}
// Renders a mini calendar for a given month and year, allowing the user to select a date range. Highlights the selected range and the hovered date for better UX.
function MiniCalendar({ viewYear, viewMonth, onPrev, onNext, selecting, range, onDayClick, hoverDate, onHover }: CalendarProps) {
  // Calculate the first day of the month and number of days to render the calendar grid
  const firstDay = new Date(viewYear, viewMonth, 1).getDay()
  // Calculate how many days are in the month to render the correct number of day cells
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  // Create an array of day numbers, padding the start with nulls for the first week offset
  const cells: (number | null)[] = Array(firstDay).fill(null)
  // Fill the rest of the cells with day numbers
  for (let i = 1; i <= daysInMonth; i++) cells.push(i)

  // Helper to convert day number to ISO string for the current calendar view
  const toMonthISO = (day: number) =>
    // Construct a date string in YYYY-MM-DD format for the given day in the current calendar month and year
    `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  // Helper to determine if a given date (in ISO format) is within the currently selected range, taking into account the date being hovered for range preview
  const isInRange = (iso: string) => {
    // Determine the active end date, considering the hovered date if applicable
    const activeEnd = hoverDate && selecting === 'end' ? hoverDate : range.end
    // Compare the given date with the start and active end to determine if it falls within the range. This allows for dynamic range preview when hovering over potential end dates.
    const s = range.start || iso, e = activeEnd || iso
    // Ensure s is the earlier date and e is the later date for correct range comparison
    const [lo, hi] = s <= e ? [s, e] : [e, s]
    // Return true if the given date falls within the range defined by lo and hi, inclusive
    return iso >= lo && iso <= hi
  }

  // Get today's date in ISO format to highlight it on the calendar
  const today = toISO(new Date())

  // Render the calendar grid with appropriate styling for selected range, hovered date, and today. Each day cell is a button that allows the user to select a date, and hovering over a cell will show a preview of the range if selecting the end date.
  return (
    // Container for the mini calendar, with a header for month navigation and a grid for the days of the month. The header includes buttons to navigate to the previous and next month, and displays the current month and year. The day grid displays the days of the week as headers, followed by buttons for each day of the month, styled according to whether they are part of the selected range, being hovered over, or are today's date.
    <div className="w-full">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        {/* Previous Month Button */}
        <button onClick={onPrev} className="w-7 h-7 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-white/10 transition-all">
          <ChevronLeft className="w-4 h-4" />
        </button>
        {/* Current Month and Year */}
        <span className="text-slate-200 text-sm font-semibold">{MONTHS[viewMonth]} {viewYear}</span>
        {/* Next Month Button */}
        <button onClick={onNext} className="w-7 h-7 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-white/10 transition-all">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {/* Day Names */}
        {DAYS.map((d, i) => (
          // Render the day of the week header (S, M, T, W, T, F, S) with styling for better readability. These headers help users understand the layout of the calendar and identify which column corresponds to which day of the week.
          <div key={i} className="text-center text-[11px] text-slate-600 font-semibold py-1">{d}</div>
        ))}
      </div>
      {/* Day Cells */}
      <div className="grid grid-cols-7 gap-0.5">
        {/* Day Buttons */}
        {cells.map((day, i) => {
          // If the cell is null, render an empty placeholder to maintain the grid structure. This accounts for the offset of the first day of the month in the calendar grid.
          if (!day) return <div key={i} />
          // Convert the day number to an ISO string for comparison and event handling
          const iso = toMonthISO(day)
          // Determine if the current day is the start or end of the selected range, if it falls within the range, and if it is today's date. This information is used to apply different styles to the day button, such as highlighting the selected range, showing a preview of the range when hovering, and emphasizing today's date for better user experience.
          const isStart = iso === range.start
          const isEnd = iso === range.end
          const inRange = isInRange(iso)
          const isToday = iso === today
          // Render a button for each day of the month, applying styles based on whether it is the start or end of the selected range, falls within the selected range, or is today's date. The button allows users to select a date, and hovering over it will show a preview of the range if they are currently selecting the end date. This interactive calendar component provides a user-friendly way to select custom date ranges.
          return (
            <button
              // Handle day selection when the button is clicked, passing the corresponding date in ISO format to the parent component through the onDayClick callback. This allows the parent component to update the selected date range based on user interaction with the calendar.
              key={i}
              // Handle mouse enter and leave events to show a preview of the date range when the user is selecting the end date. This enhances the user experience by providing visual feedback on how the selected range will look as they hover over potential end dates.
              onClick={() => onDayClick(iso)}
              // When the user hovers over a day, call the onHover callback with the corresponding date in ISO format to allow the parent component to update the hover state and show a preview of the range. When the mouse leaves the button, call onHover with null to clear the hover state. This dynamic interaction helps users understand how their selections will affect the date range.
              onMouseEnter={() => onHover(iso)}
              // Clear hover state when the mouse leaves the button to remove the range preview. This ensures that the UI accurately reflects the user's current interactions with the calendar.
              onMouseLeave={() => onHover(null)}
              // Apply conditional styling to the day button based on whether it is the start or end of the selected range, falls within the selected range, or is today's date. This visual differentiation helps users easily identify their selections and navigate the calendar effectively.
              className="h-9 text-[12px] rounded transition-all flex items-center justify-center"
              style={{
                background: isStart || isEnd ? 'linear-gradient(135deg,#0d9488,#0891b2)' : inRange ? 'rgba(13,148,136,0.15)' : 'transparent',
                color: isStart || isEnd ? '#fff' : isToday ? '#2dd4bf' : inRange ? '#99f6e4' : '#94a3b8',
                fontWeight: isStart || isEnd || isToday ? '700' : '400',
              }}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ======================== MAIN COMPONENT  ===================== 
export function DateRangePicker({ value, onChange }: Props) {
  // Component state for managing the open/closed state of the picker, current tab (presets or custom), calendar view, selecting state, temporary range for custom selection, and hover state for range preview. Also includes a ref for detecting outside clicks to close the picker.
  const [open, setOpen] = useState(false)
  // Current active tab - either 'presets' for preset options or 'custom' for the calendar view
  const [tab, setTab] = useState<'presets' | 'custom'>('presets')
  // Current year being viewed in the calendar, initialized to the current year
  const [viewYear, setViewYear] = useState(new Date().getFullYear())
  // Current month being viewed in the calendar, initialized to the current month (0-11)
  const [viewMonth, setViewMonth] = useState(new Date().getMonth())
  // State to track whether the user is currently selecting the start date or end date in the custom calendar view. This helps determine how to update the temporary range and provide appropriate feedback during the selection process.
  const [selecting, setSelecting] = useState<'start' | 'end'>('start')
  // Temporary range used when the user is selecting a custom date range in the calendar view. This allows the component to show intermediate selections and provide a better user experience before finalizing the selection and calling onChange.
  const [tempRange, setTempRange] = useState<DateRange>(value.range)
  // State to track the currently hovered date in the calendar for showing a preview of the range when selecting the end date. This enhances the user experience by providing visual feedback on how the selected range will look as they hover over potential end dates.
  const [hoverDate, setHoverDate] = useState<string | null>(null)
  //  Ref for the main container to detect outside clicks and close the picker when clicking outside of it. This is important for usability, especially on desktop where the picker appears as a dropdown.
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click - desktop only (mobile uses the x button / backdrop)
  useEffect(() => {
    // Handler to detect clicks outside the component and close the picker if it's open. This adds an event listener to the document for 'mousedown' events, checks if the click target is outside the component's ref, and if so, sets open to false. The cleanup function removes the event listener when the component unmounts or when the effect re-runs.
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    // Add event listener for detecting outside clicks to close the picker. This is essential for providing a good user experience on desktop, where the picker appears as a dropdown that should close when the user clicks elsewhere on the page.
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Lock body scroll when sheet is open on mobile
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Handle selecting a preset option by computing the corresponding date range, updating the temporary range for immediate feedback, calling the onChange callback with the new preset and range, and closing the picker. This allows users to quickly select common date ranges without having to use the calendar.
  const handlePreset = (preset: DatePreset) => {
    const range = computeRange(preset)
    setTempRange(range)
    onChange(preset, range)
    setOpen(false)
  }

  // Handle clicking a day in the calendar when selecting a custom range. If currently selecting the start date, update the temporary range to set both start and end to the clicked date and switch to selecting the end date. If currently selecting the end date, determine the correct order of start and end based on the clicked date, update the temporary range, call onChange with 'custom' preset and the new range, switch back to selecting the start date, and close the picker. This logic allows users to select a custom date range in an intuitive way using the calendar interface.
  const handleDayClick = (iso: string) => {
    if (selecting === 'start') {
      setTempRange({ start: iso, end: iso })
      setSelecting('end')
    } else {
      const [s, e] = iso >= tempRange.start ? [tempRange.start, iso] : [iso, tempRange.start]
      const range = { start: s, end: e }
      setTempRange(range)
      setSelecting('start')
      onChange('custom', range)
      setOpen(false)
    }
  }

  // Handle navigating to the previous month in the calendar view. If currently viewing January (month 0), wrap around to December (month 11) and decrement the year. Otherwise, simply decrement the month. This allows users to navigate through months in the calendar when selecting a custom date range.
  const prevMonth = () => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1) } else setViewMonth(m => m - 1) }
  // Handle navigating to the next month in the calendar view. If currently viewing December (month 11), wrap around to January (month 0) and increment the year. Otherwise, simply increment the month. This allows users to navigate through months in the calendar when selecting a custom date range.
  const nextMonth = () => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1) } else setViewMonth(m => m + 1) }

  // Handle closing the picker, which is used for both the backdrop click on mobile and the close button. This function sets open to false and resets the selecting state to 'start' to ensure that the next time the user opens the calendar, it starts with selecting the start date. This provides a consistent experience when opening the calendar after closing it.
  const close = () => { setOpen(false); setSelecting('start') }

  //  Shared inner content for both mobile and desktop views, including the preset list and calendar panel. This allows for code reuse and ensures that both views have the same functionality and options available to the user, while the outer structure can differ to provide an optimized experience for each device type.
  // Preset list - reused in both mobile and desktop
  const PresetList = () => (
    <>
      {/* Preset options */}
      {PRESETS.map((p) => (
        // Render a button for each preset option, allowing users to quickly select common date ranges. The button's styling changes based on whether it is the currently selected preset, providing visual feedback to the user. When a button is clicked, it calls the handlePreset function with the corresponding preset key to update the selected date range and close the picker.
        <button
          key={p.key}
          onClick={() => handlePreset(p.key)}
          className="w-full text-left px-4 py-2.5 text-sm md:text-xs transition-all hover:bg-white/5 flex items-center justify-between"
          style={{
            color: value.preset === p.key ? '#2dd4bf' : '#94a3b8',
            fontWeight: value.preset === p.key ? '600' : '400',
            background: value.preset === p.key ? 'rgba(13,148,136,0.08)' : 'transparent',
          }}
        >
          {/* Preset label */}
          {p.label}
          {value.preset === p.key && <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0" />}
        </button>
      ))}
    </>
  )

  // Calendar panel - reused in both mobile and desktop
  const CalendarPanel = () => (
    <div className="flex flex-col gap-3">
      {/* Date range display */}
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <p className="text-[10px] text-slate-600 font-semibold uppercase tracking-wider mb-1">Start date</p>
          <div
            className="px-2.5 py-1.5 rounded-lg text-xs border font-mono"
            style={{
              background: 'rgba(0,0,0,0.2)',
              borderColor: selecting === 'start' ? 'rgba(13,148,136,0.5)' : 'rgba(255,255,255,0.08)',
              color: tempRange.start ? '#e2e8f0' : '#475569',
            }}
          >
            {tempRange.start
              ? parseISO(tempRange.start).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' })
              : 'Select…'}
          </div>
        </div>
        <span className="text-slate-600 text-xs mt-5">-</span>
        <div className="flex-1">
          <p className="text-[10px] text-slate-600 font-semibold uppercase tracking-wider mb-1">End date</p>
          <div
            className="px-2.5 py-1.5 rounded-lg text-xs border font-mono"
            style={{
              background: 'rgba(0,0,0,0.2)',
              borderColor: selecting === 'end' ? 'rgba(13,148,136,0.5)' : 'rgba(255,255,255,0.08)',
              color: tempRange.end ? '#e2e8f0' : '#475569',
            }}
          >
            {tempRange.end
              ? parseISO(tempRange.end).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' })
              : 'Select…'}
          </div>
        </div>
      </div>
      {/* Mini calendar */}
      <MiniCalendar
      // Pass necessary props to the MiniCalendar component, including the current calendar view (year and month), callbacks for navigating between months, the current selecting state (whether the user is selecting the start or end date), the temporary range for showing the current selection, a callback for handling day clicks to update the selection, and hover state for showing a preview of the range when hovering over potential end dates. This allows the MiniCalendar to function correctly within the context of selecting a custom date range.
        viewYear={viewYear} viewMonth={viewMonth}
        onPrev={prevMonth} onNext={nextMonth}
        selecting={selecting} range={tempRange}
        onDayClick={handleDayClick}
        hoverDate={hoverDate} onHover={setHoverDate}
      />

      {selecting === 'end' && (
        <p className="text-[11px] text-teal-400 text-center animate-pulse">
          Now tap an end date
        </p>
      )}
    </div>
  )

  // Render the main component, including the trigger button that shows the currently selected date range and opens the picker when clicked. When open, render either a bottom sheet for mobile or a dropdown for desktop, both containing the preset list and calendar panel. The component handles user interactions for selecting presets or custom date ranges, and provides visual feedback throughout the process.
  return (
    <div className="relative" ref={ref}>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all border"
        style={{
          background: open ? 'rgba(13,148,136,0.12)' : 'rgba(255,255,255,0.04)',
          borderColor: open ? 'rgba(13,148,136,0.4)' : 'rgba(255,255,255,0.08)',
          color: open ? '#2dd4bf' : '#94a3b8',
        }}
      >
        <Calendar className="w-3.5 h-3.5 shrink-0" />
        <span className="max-w-[140px] truncate">{formatDisplay(value.range, value.preset)}</span>
        <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          {/* ── MOBILE: bottom sheet ── */}
          <div className="md:hidden">
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={close}
            />

            {/* Sheet */}
            <div
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border-t border-x animate-slide-up overflow-hidden flex flex-col"
              style={{
                background: 'linear-gradient(160deg,#141e2f,#0f1a28)',
                borderColor: 'rgba(255,255,255,0.08)',
                maxHeight: '85dvh',
              }}
            >
              {/* Sheet handle + header */}
              <div
                className="flex items-center justify-between px-5 py-4 border-b shrink-0"
                style={{ borderColor: 'rgba(255,255,255,0.07)' }}
              >
                <div className="flex items-center gap-3">
                  {/* Drag handle */}
                  <div className="w-8 h-1 rounded-full bg-slate-700 absolute left-1/2 -translate-x-1/2 top-2.5" />
                  <span className="text-white text-sm font-semibold mt-1">Date Range</span>
                </div>
                <button onClick={close} className="text-slate-500 hover:text-slate-300 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tabs */}
              <div
                className="flex border-b shrink-0"
                style={{ borderColor: 'rgba(255,255,255,0.06)' }}
              >
                {(['presets', 'custom'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className="flex-1 py-3 text-sm font-medium capitalize transition-all"
                    style={{
                      color: tab === t ? '#2dd4bf' : '#64748b',
                      borderBottom: tab === t ? '2px solid #2dd4bf' : '2px solid transparent',
                    }}
                  >
                    {t === 'presets' ? 'Quick Select' : 'Custom Range'}
                  </button>
                ))}
              </div>

              {/* Tab content - scrollable */}
              <div className="overflow-y-auto flex-1 pb-6">
                {tab === 'presets' ? (
                  <div className="py-2">
                    <PresetList />
                  </div>
                ) : (
                  <div className="px-4 pt-4">
                    <CalendarPanel />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── DESKTOP: dropdown popup ── */}
          <div
            className="hidden md:block absolute top-full right-0 mt-2 z-50 rounded-2xl border shadow-2xl animate-fade-in overflow-hidden"
            style={{
              background: 'linear-gradient(145deg,#141e2f,#0f1a28)',
              borderColor: 'rgba(255,255,255,0.08)',
              minWidth: 460,
            }}
          >
            <div className="flex">
              {/* Preset list */}
              <div className="border-r py-3" style={{ borderColor: 'rgba(255,255,255,0.06)', minWidth: 180 }}>
                <PresetList />
              </div>

              {/* Calendar */}
              <div className="p-4 flex flex-col gap-3" style={{ minWidth: 280 }}>
                <CalendarPanel />
                <button
                  onClick={close}
                  className="w-full py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-300 transition-all border"
                  style={{ borderColor: 'rgba(255,255,255,0.07)' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}