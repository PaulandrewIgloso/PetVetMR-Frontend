import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import type { AppointmentReadDto } from "@/services/appointments/appointments.dtos"

interface CalendarModalProps {
  isOpen: boolean
  onClose: () => void
  appointments: AppointmentReadDto[]
}

type FilterType = "All" | "No Show" | "Cancelled" | "Upcoming" | "Completed"

export function CalendarModal({ isOpen, onClose, appointments }: CalendarModalProps) {
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => new Date())
  const [filter, setFilter] = useState<FilterType>("All")

  const formatDateKey = (d: Date) => {
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const day = String(d.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  const todayKey = formatDateKey(new Date())

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      const aDateKey = a.appointmentDateTime.slice(0, 10)
      if (filter === "All") return true
      if (filter === "No Show") return a.status === "NoShow" || (a.status === "Scheduled" && aDateKey < todayKey)
      if (filter === "Cancelled") return a.status === "Cancelled"
      if (filter === "Upcoming") return aDateKey === todayKey // Today's appointments
      if (filter === "Completed") return a.status === "Completed"
      return true
    })
  }, [appointments, filter, todayKey])

  const appointmentsByDate = useMemo(() => {
    const map = new Map<string, AppointmentReadDto[]>()
    filteredAppointments.forEach((a) => {
      const key = a.appointmentDateTime.slice(0, 10)
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(a)
    })
    return map
  }, [filteredAppointments])

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate()
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay()

  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth()
  const daysInMonth = getDaysInMonth(currentYear, currentMonth)
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth)

  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1))
    setSelectedDate(null)
  }
  
  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1))
    setSelectedDate(null)
  }

  const selectedDateKey = selectedDate ? formatDateKey(selectedDate) : null
  const selectedDayAppointments = selectedDateKey ? appointmentsByDate.get(selectedDateKey) || [] : []

  const isGlobalListFilter = filter === "No Show" || filter === "Cancelled" || filter === "Completed"
  const showDayList = !isGlobalListFilter && selectedDate !== null

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl transition-all duration-300">
        
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b px-6 py-4">
          <h2 className="text-xl font-bold !text-black">Appointment Calendar</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto p-6 scrollbar-hide">
          
          {/* Filters */}
          <div className="mb-6 flex flex-wrap gap-2 shrink-0">
            {(["All", "No Show", "Cancelled", "Upcoming", "Completed"] as FilterType[]).map((f) => {
              // Calculate counts
              const count = f === "All" ? appointments.length : 
                            f === "No Show" ? appointments.filter(a => a.status === "NoShow" || (a.status === "Scheduled" && a.appointmentDateTime.slice(0, 10) < todayKey)).length :
                            f === "Cancelled" ? appointments.filter(a => a.status === "Cancelled").length :
                            f === "Upcoming" ? appointments.filter(a => a.appointmentDateTime.slice(0, 10) === todayKey).length :
                            appointments.filter(a => a.status === "Completed").length

              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                    filter === f 
                      ? "border-slate-900 bg-slate-900 text-white" 
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {f !== "All" && (
                    <span className={`h-2 w-2 rounded-full ${
                      f === "No Show" ? "bg-red-500" : 
                      f === "Cancelled" ? "bg-slate-500" :
                      f === "Upcoming" ? "bg-orange-500" : 
                      "bg-emerald-500"
                    }`} />
                  )}
                  {f} ({count})
                </button>
              )
            })}
          </div>

          {/* Month Navigation */}
          <div className="mb-4 flex items-center justify-between shrink-0">
            <button onClick={prevMonth} className="rounded-full p-2 hover:bg-slate-100">
              <ChevronLeft className="h-5 w-5 text-slate-600" />
            </button>
            <h3 className="text-lg font-bold text-slate-900">
              {currentDate.toLocaleString("default", { month: "long", year: "numeric" })}
            </h3>
            <button onClick={nextMonth} className="rounded-full p-2 hover:bg-slate-100">
              <ChevronRight className="h-5 w-5 text-slate-600" />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="mb-6 shrink-0">
            <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold text-slate-500">
              {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="h-14 rounded-lg p-1" />
              ))}
              
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1
                const dateObj = new Date(currentYear, currentMonth, day)
                const dateKey = formatDateKey(dateObj)
                const dayAppts = appointmentsByDate.get(dateKey) || []
                const isSelected = selectedDateKey === dateKey
                const isToday = dateKey === todayKey

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDate(dateObj)}
                    className={`relative flex h-14 flex-col items-center justify-center rounded-lg p-1 text-sm transition-colors ${
                      isSelected ? "border-2 border-indigo-600 bg-indigo-50 text-indigo-700" : "hover:bg-slate-50"
                    }`}
                  >
                    <span className={`font-medium ${isToday ? "flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-white" : ""}`}>
                      {day}
                    </span>
                    <div className="mt-1 flex gap-1">
                      {dayAppts.slice(0, 3).map((a, idx) => (
                        <span key={idx} className={`h-1.5 w-1.5 rounded-full ${
                          a.status === "NoShow" ? "bg-red-500" :
                          a.status === "Cancelled" ? "bg-slate-500" :
                          a.status === "Completed" ? "bg-slate-500" : 
                          a.appointmentDateTime.slice(0, 10) < todayKey ? "bg-orange-500" :
                          a.appointmentDateTime.slice(0, 10) === todayKey ? "bg-orange-500" : "bg-emerald-500"
                        }`} />
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Bottom List Section */}
          {(isGlobalListFilter || showDayList) && (
            <div className="mt-auto shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {isGlobalListFilter 
                  ? `All ${filter} Appointments`
                  : selectedDate?.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
              </h4>
              
              <div className="space-y-2">
                {(isGlobalListFilter ? filteredAppointments : selectedDayAppointments).map((a) => (
                  <div key={a.appointmentID} className="flex items-center justify-between rounded-lg border border-emerald-100 bg-emerald-50/50 p-3">
                    <div>
                      <div className="font-semibold text-slate-900">{a.petName}</div>
                      <div className="text-xs text-slate-600">{a.reason || "General visit"}</div>
                      
                      {/* Show date for global lists */}
                      {isGlobalListFilter && (
                        <div className={`text-[11px] font-medium mt-1 ${
                          a.status === "NoShow" ? "text-red-500" : 
                          a.status === "Cancelled" ? "text-slate-500" : "text-slate-500"
                        }`}>
                          {new Date(a.appointmentDateTime).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-slate-900">
                        {new Date(a.appointmentDateTime).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        a.status === "Scheduled" ? "bg-emerald-200 text-emerald-800" :
                        a.status === "Completed" ? "bg-slate-200 text-slate-700" : 
                        a.status === "Cancelled" ? "bg-slate-200 text-slate-700" : "bg-red-200 text-red-800"
                      }`}>
                        {a.status === "NoShow" ? "No Show" : a.status}
                      </span>
                    </div>
                  </div>
                ))}
                
                {(isGlobalListFilter ? filteredAppointments : selectedDayAppointments).length === 0 && (
                  <div className="py-4 text-center text-sm text-slate-500">
                    No appointments found.
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}