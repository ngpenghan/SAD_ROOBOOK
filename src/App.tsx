import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const paths: Record<string, ReactNode> = {
  home: <><path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
  user: <><circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2M17 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v1"/></>,
  door: <><path d="M3 21h18M6 21V4l11-2v19M17 5h2v16M13 12h.01"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  back: <path d="M20 12H5m6-6-6 6 6 6"/>,
  chevron: <path d="m8 10 4 4 4-4"/>,
  pin: <><path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  monitor: <><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-4 0h8"/></>,
  board: <><rect x="3" y="3" width="18" height="13" rx="1"/><path d="m8 21 4-5 4 5M8 8h8m-8 4h4"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/></>,
  alert: <><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  filter: <><path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="white"/><circle cx="16" cy="17" r="2" fill="white"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  shield: <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/></>,
  building: <><path d="m3 8 9-5 9 5H3Zm0 12h18M6 10v7m4-7v7m4-7v7m4-7v7"/></>,
}
function Icon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" className={`shrink-0 ${className ?? ''}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name] ?? paths.door}</svg>
}

type Room = { id: number; name: string; code?: string; type: string; location: string; capacity: number | null; equipment: string[]; state: string; photo: string; description: string }
// capacity: number = officially published seat count. null = not officially
// published; the UI shows "Capacity not officially confirmed" and booking group
// size is left open for the administrator to confirm.
type Status = 'Pending' | 'Approved' | 'Rejected'
type Booking = { id: number; room: number; person: string; date: string; start: string; end: string; purpose: string; size: number; equipment: string[]; status: Status }
type Issue = { id: number; room: number; description: string; date: string; status: 'Pending' | 'In Progress' | 'Resolved' }
type Notice = { id: number; title: string; copy: string; date: string; read: boolean; icon: string }
type Wait = { id: number; room: number; date: string; start: string; end: string }
type Page = 'home' | 'browse' | 'room' | 'request' | 'bookings' | 'booking' | 'wait' | 'notifications' | 'issues' | 'signin' | 'admin' | 'adminBookings' | 'adminRooms' | 'adminIssues' | 'editRoom'
const categories = [
  { name: 'Computer Laboratory', plural: 'Computer Laboratories', icon: 'monitor', photo: 'fsktm-mm1', copy: 'Windows PC labs for practical sessions and programming classes.' },
  { name: 'Lecture Hall', plural: 'Lecture Halls', icon: 'users', photo: 'fsktm-DK1', copy: 'Large teaching halls in Block B for lectures and examinations.' },
  { name: 'Lecture Room', plural: 'Lecture Rooms', icon: 'board', photo: 'fsktm-bk2', copy: 'Block A teaching rooms for tutorials and active learning.' },
  { name: 'Tutorial Room', plural: 'Tutorial Rooms', icon: 'grid', photo: 'study', copy: 'Block B tutorial rooms fitted with teaching aids.' },
  { name: 'Network Laboratory', plural: 'Network Laboratories', icon: 'layers', photo: 'fsktm-ccna', copy: 'Cisco networking lab for practical network training.' },
  { name: 'Multimedia Laboratory', plural: 'Multimedia Laboratories', icon: 'monitor', photo: 'lab', copy: 'Multimedia labs for design and app development modules.' },
]
// Room data sourced from official UM FSKTM pages: fsktm.um.edu.my/facilities-a,
// /facilities-b and /development (Development Unit seat counts). Photos of MM1,
// MM2, MM3, MM4, MM6, CCNA, BK2, DK1 and DK2 are official FSKTM images
// (fsktm.um.edu.my/fsktm/images/DEV/). Capacities flagged 'unconfirmed' in the
// description differ between official sources and need faculty confirmation.
const initialRooms: Room[] = [
  { id: 1, name: 'Micro Lab 1', code: 'MM1', type: 'Computer Laboratory', location: 'FSKTM Block A', capacity: 52, equipment: ['47 Windows 10 PCs', 'Active Directory', 'Internet', 'Projector'], state: 'Available', photo: 'fsktm-mm1', description: 'Official FSKTM teaching lab (Development Unit: 52 seats) with 47 Windows 10 PCs joined to Active Directory with Internet access, open to all FSKTM undergraduates. Hybrid teaching capable.' },
  { id: 2, name: 'Micro Lab 2', code: 'MM2', type: 'Computer Laboratory', location: 'FSKTM Block A', capacity: 30, equipment: ['37 Windows 10 PCs', 'Active Directory', 'Internet', 'Projector'], state: 'Available', photo: 'fsktm-mm2', description: 'Official FSKTM open-space/VDI teaching lab (Development Unit: 30 seats) with 37 Windows 10 PCs joined to Active Directory with Internet access, open to all FSKTM undergraduates.' },
  { id: 3, name: 'CCNA Lab', type: 'Network Laboratory', location: 'FSKTM Block A', capacity: 41, equipment: ['41 Windows 10 workstations', '25 Cisco 1700 routers', '4 Cisco 1760 routers', '12 Cisco 2950 Catalyst switches'], state: 'Available', photo: 'fsktm-ccna', description: 'Official FSKTM network laboratory (Development Unit: 41 seats) with 41 Windows 10 workstations and Cisco networking equipment: 25 Cisco 1700 routers, 4 Cisco 1760 routers and 12 Cisco 2950 Catalyst switches. Open to all FSKTM students.' },
  { id: 4, name: 'Lecture Room 1', code: 'BK1', type: 'Lecture Room', location: 'FSKTM Block A', capacity: 30, equipment: ['Teaching aids', 'Whiteboard'], state: 'Available', photo: 'study', description: 'Official FSKTM lecture room in Block A (Development Unit: 30 seats) fitted with teaching aids. Placeholder image — no official photo of BK1 is published on the faculty website.' },
  { id: 5, name: 'Lecture Room 2', code: 'BK2', type: 'Lecture Room', location: 'FSKTM Block A', capacity: 30, equipment: ['6 group island tables', 'Drones', '3D printers', 'Laser cutters', 'PCB-making equipment', 'Raspberry Pi', 'Arduino', 'Sensors'], state: 'Available', photo: 'fsktm-bk2', description: 'Official FSKTM Technology-Enhanced Learning Space (Development Unit: 30 seats) with a six-island discussion setup. Equipment includes drones, 3D printers, laser cutters, PCB-making equipment, Raspberry Pi, Arduino and sensors, funded by an EU Erasmus+ grant. Suitable for design thinking and active learning.' },
  { id: 6, name: 'Lecture Hall 1', code: 'DK1', type: 'Lecture Hall', location: 'FSKTM Block B', capacity: 300, equipment: ['Teaching aids', 'Projector', 'Sound system'], state: 'Available', photo: 'fsktm-DK1', description: 'Official FSKTM lecture hall in Block B seating up to 300 people, fitted with teaching aids (both official sources — the Block B facilities page and the Development Unit page — report 300 seats).' },
  { id: 7, name: 'Lecture Hall 2', code: 'DK2', type: 'Lecture Hall', location: 'FSKTM Block B', capacity: 300, equipment: ['Teaching aids', 'Projector', 'Sound system'], state: 'Available', photo: 'fsktm-DK2', description: 'Official FSKTM lecture hall in Block B. Capacity is NOT officially confirmed: official sources conflict — the Block B facilities page reports 300 seats while the Development Unit page reports 400 seats. A provisional booking capacity of 300 is used for demonstration only and must not be treated as an official figure; the actual capacity requires confirmation with the faculty.' },
  { id: 8, name: 'Tutorial Room 1', type: 'Tutorial Room', location: 'FSKTM Block B', capacity: null, equipment: ['Teaching aids', 'Whiteboard'], state: 'Available', photo: 'study', description: 'Official FSKTM tutorial room in Block B fitted with teaching aids. Official capacity not published; booking group size is not restricted until the faculty confirms the room capacity. Placeholder image.' },
  { id: 9, name: 'Tutorial Room 2', type: 'Tutorial Room', location: 'FSKTM Block B', capacity: null, equipment: ['Teaching aids', 'Whiteboard'], state: 'Available', photo: 'study', description: 'Official FSKTM tutorial room in Block B fitted with teaching aids. Official capacity not published; booking group size is not restricted until the faculty confirms the room capacity. Placeholder image.' },
  { id: 10, name: 'Tutorial Room 3', type: 'Tutorial Room', location: 'FSKTM Block B', capacity: null, equipment: ['Teaching aids', 'Whiteboard'], state: 'Available', photo: 'study', description: 'Official FSKTM tutorial room in Block B fitted with teaching aids. Official capacity not published; booking group size is not restricted until the faculty confirms the room capacity. Placeholder image.' },
  { id: 11, name: 'Tutorial Room 4', type: 'Tutorial Room', location: 'FSKTM Block B', capacity: null, equipment: ['Teaching aids', 'Whiteboard'], state: 'Available', photo: 'study', description: 'Official FSKTM tutorial room in Block B fitted with teaching aids. Official capacity not published; booking group size is not restricted until the faculty confirms the room capacity. Placeholder image.' },
  { id: 12, name: 'Tutorial Room 5', type: 'Tutorial Room', location: 'FSKTM Block B', capacity: null, equipment: ['Teaching aids', 'Whiteboard'], state: 'Available', photo: 'study', description: 'Official FSKTM tutorial room in Block B fitted with teaching aids. Official capacity not published; booking group size is not restricted until the faculty confirms the room capacity. Placeholder image.' },
  { id: 13, name: 'Tutorial Room 6', type: 'Tutorial Room', location: 'FSKTM Block B', capacity: null, equipment: ['Teaching aids', 'Whiteboard'], state: 'Available', photo: 'study', description: 'Official FSKTM tutorial room in Block B fitted with teaching aids. Official capacity not published; booking group size is not restricted until the faculty confirms the room capacity. Placeholder image.' },
  { id: 14, name: 'Micro Lab 3', code: 'MM3', type: 'Computer Laboratory', location: 'FSKTM Block B', capacity: 60, equipment: ['61 computers', 'Active Directory', 'Internet', 'Projector'], state: 'Available', photo: 'fsktm-mm3', description: 'Official FSKTM teaching lab (Development Unit: 60 seats) with 61 computers joined to Windows Active Directory with Internet access, open to FSKTM undergraduates and postgraduates.' },
  { id: 15, name: 'Micro Lab 4', code: 'MM4', type: 'Computer Laboratory', location: 'FSKTM Block B', capacity: 60, equipment: ['61 computers', 'Active Directory', 'Internet', 'Projector'], state: 'Available', photo: 'fsktm-mm4', description: 'Official FSKTM teaching lab (Development Unit: 60 seats) with 61 computers joined to Windows Active Directory with Internet access, open to FSKTM undergraduates and postgraduates.' },
  { id: 16, name: 'Micro Lab 6', code: 'MM6', type: 'Computer Laboratory', location: 'FSKTM Block B', capacity: 45, equipment: ['45 Windows 10 PCs', 'Internet'], state: 'Available', photo: 'fsktm-mm6', description: 'Official FSKTM teaching lab (Development Unit: 45 seats) with 45 Windows 10 PCs and Internet access. Open to all FSKTM students, with priority given to multimedia courses.' },
  { id: 17, name: 'iOS Lab', type: 'Multimedia Laboratory', location: 'FSKTM Block B', capacity: null, equipment: ['15 iMac 21.5" computers', '5 Dell OptiPlex 3050 computers', 'macOS and Windows'], state: 'Available', photo: 'lab', description: 'Official FSKTM iOS Application Development Lab with 15 Apple iMac 21.5" computers (Core i5, 1TB HDD, 8GB RAM) and 5 Dell OptiPlex 3050 computers running macOS and Windows. Restricted to Multimedia students. Official seating capacity not published; booking group size is not restricted until the faculty confirms the room capacity. The 15 iMacs and 5 Dell OptiPlex computers are workstations, not seating capacity. Placeholder image.' },
]
const localDate = (offset = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
const prettyDate = (date: string) => date ? new Date(`${date}T12:00:00`).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Any date'
const times = Array.from({ length: 21 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)
const initialBookings: Booking[] = [
  { id: 101, room: 1, person: 'Nur Aina Rahman', date: localDate(2), start: '10:00', end: '11:00', purpose: 'Database systems lab exercise', size: 6, equipment: ['Projector'], status: 'Approved' },
  { id: 102, room: 6, person: 'Nur Aina Rahman', date: localDate(4), start: '14:00', end: '15:00', purpose: 'Final-year project presentation rehearsal', size: 12, equipment: ['Projector'], status: 'Pending' },
  { id: 103, room: 8, person: 'Nur Aina Rahman', date: localDate(-2), start: '11:00', end: '12:00', purpose: 'Algorithms tutorial preparation', size: 5, equipment: [], status: 'Rejected' },
]
const panel = 'rounded-2xl border border-[#dde6ef] bg-white shadow-[0_4px_16px_#173b7009]'
// Demo data persisted in localStorage; versioned so data-shape changes invalidate old copies.
const STORE_VERSION = 'v2'
const STORE_PREFIX = `roobook.${STORE_VERSION}`
function loadStored<T>(key: string, fallback: T, isValid: (value: unknown) => boolean): T {
  try {
    const raw = localStorage.getItem(`${STORE_PREFIX}.${key}`)
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    return isValid(parsed) ? (parsed as T) : fallback
  } catch {
    return fallback
  }
}
function usePersistentState<T>(key: string, initial: T, isValid: (value: unknown) => boolean) {
  const [value, setValue] = useState<T>(() => loadStored(key, initial, isValid))
  useEffect(() => {
    try { localStorage.setItem(`${STORE_PREFIX}.${key}`, JSON.stringify(value)) } catch { /* storage full or unavailable */ }
  }, [key, value])
  return [value, setValue] as const
}
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-display font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60'
const primary = `${button} bg-primary text-white hover:bg-navy`
const secondary = `${button} border border-[#ccdcef] bg-white text-primary hover:bg-[#edf5ff]`
const textButton = `${button} text-primary hover:bg-[#edf5ff]`
const control = 'block min-h-11 w-full min-w-0 rounded-lg border border-[#ccd8e5] bg-white px-3 py-2 text-sm text-ink'
const wrap = 'mx-auto w-full max-w-[1440px] px-5 sm:px-9 lg:px-16 xl:px-20'
const persona = 'Nur Aina Rahman'
const isRecordArray = (value: unknown) => Array.isArray(value) && value.every(item => typeof item === 'object' && item !== null)
const dateRange = (start: string, end: string) => `${start}–${end}`
// Rooms changed shape in v2 (room codes, FSKTM room list). Carrying a v1 rooms
// array forward would show retired rooms, so saved v1 room data is dropped in
// favour of the new sample rooms; v1 bookings/issues/notices/waits are kept by
// remapping them onto the new room ids where possible (1→1 MM1, 6→6 DK1, 8→8
// Tutorial Room 1; other old ids map to MM1). Notifications referencing old
// room names may show a generic name via roomName()'s fallback.
function migrateV1Keys() {
  try {
    const legacyRooms = localStorage.getItem('roobook.v1.rooms')
    if (legacyRooms === null) return
    for (const key of ['bookings', 'issues', 'notices', 'waits']) {
      const raw = localStorage.getItem(`roobook.v1.${key}`)
      if (raw !== null && localStorage.getItem(`${STORE_PREFIX}.${key}`) === null) {
        localStorage.setItem(`${STORE_PREFIX}.${key}`, raw)
      }
    }
    localStorage.removeItem('roobook.v1.rooms')
    localStorage.removeItem('roobook.v1.bookings')
    localStorage.removeItem('roobook.v1.issues')
    localStorage.removeItem('roobook.v1.notices')
    localStorage.removeItem('roobook.v1.waits')
  } catch { /* ignore migration failures */ }
}
migrateV1Keys()

function Brand({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="flex min-h-11 shrink-0 items-center gap-3 text-left"><span className="grid size-10 place-items-center rounded-[11px] bg-navy text-white"><Icon name="door" size={23}/></span><span className="leading-none"><span className="block font-display text-[23px] font-black tracking-[.025em] text-navy">ROO<span className="text-primary">BOOK</span></span><span className="mt-1.5 block font-sans text-xs font-semibold text-muted">FCSIT · Universiti Malaya</span></span></button>
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid min-w-0 gap-1.5 font-semibold text-ink">{label}{children}</label>
}
function TimeSelect({ value, set, label, end }: { value: string; set: (val: string) => void; label?: string; end?: boolean }) {
  return <select aria-label={label} className={control} value={value} onChange={e => set(e.target.value)}>{times.slice(end ? 1 : 0, end ? undefined : -1).map(t => <option key={t}>{t}</option>)}</select>
}
function Badge({ value }: { value: string }) {
  const color = ['Available', 'Approved', 'Resolved'].includes(value) ? 'bg-[#e7f7ee] text-[#176343]' : ['Fully booked', 'Rejected', 'Maintenance'].includes(value) ? 'bg-[#fff0ee] text-[#963b30]' : value === 'Pending' ? 'bg-[#fff2d7] text-[#785013]' : 'bg-[#e8f2ff] text-[#194d86]'
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${color}`}><span className="size-1.5 rounded-full bg-current"/>{value}</span>
}
function Photo({ photo, name, className }: { photo: string; name: string; className: string }) {
  const [failed, setFailed] = useState(false)
  return <div className={`relative grid overflow-hidden bg-[#dceaf5] text-navy ${className}`}>{failed ? <span className="m-auto flex items-center gap-2"><Icon name="building"/> Room photo unavailable</span> : <img className="absolute inset-0 size-full object-cover" src={`/rooms/${photo}.webp`} alt={name} onError={() => setFailed(true)}/>}</div>
}
function RoomCard({ room, state, open }: { room: Room; state: string; open: () => void }) {
  return <article className={`${panel} min-w-0 overflow-hidden`}>
    <div className="relative"><Photo key={room.photo} photo={room.photo} name={room.name} className="h-44 sm:h-[174px]"/><div className="absolute right-3.5 top-3.5"><Badge value={state}/></div></div>
    <div className="p-5">
      <div className="text-xs font-bold uppercase tracking-[.12em] text-primary">{room.type}</div>
      <h3 className="mt-1 text-[22px] font-black text-navy">{room.code ? `${room.name} (${room.code})` : room.name}</h3>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-muted"><span className="flex items-center gap-1.5"><Icon name="pin" size={16}/>{room.location}</span><span className="flex items-center gap-1.5"><Icon name="users" size={16}/>{room.capacity === null ? "Capacity not officially confirmed" : `${room.capacity} people`}</span></div>
      <div className="my-4 flex flex-wrap gap-1.5">{room.equipment.map(item => <span key={item} className="rounded-md bg-surface px-2 py-1 text-xs font-semibold text-muted">{item}</span>)}</div>
      <button className={`${secondary} w-full justify-between`} onClick={open}>View Details <Icon name="arrow" size={17}/></button>
    </div>
  </article>
}
function PageIntro({ title, copy, eyebrow }: { title: string; copy: string; eyebrow?: string }) {
  return <div className="mb-7">{eyebrow && <p className="mb-2 font-bold uppercase tracking-[.14em] text-primary">{eyebrow}</p>}<h1 className="text-3xl font-black tracking-tight text-navy sm:text-4xl">{title}</h1><p className="mt-2 max-w-2xl leading-relaxed text-muted">{copy}</p></div>
}
function Empty({ title, copy }: { title: string; copy: string }) {
  return <div className={`${panel} grid justify-items-center gap-2 px-6 py-10 text-center`}><Icon name="calendar" size={27} className="text-primary"/><h3 className="text-xl font-bold text-navy">{title}</h3><p className="text-muted">{copy}</p></div>
}

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [rooms, setRooms] = usePersistentState<Room[]>('rooms', initialRooms, isRecordArray)
  const [bookings, setBookings] = usePersistentState<Booking[]>('bookings', initialBookings, isRecordArray)
  const [issues, setIssues] = usePersistentState<Issue[]>('issues', [{ id: 301, room: 1, description: 'The projector intermittently loses its HDMI connection.', date: localDate(-1), status: 'In Progress' }], isRecordArray)
  const [notices, setNotices] = usePersistentState<Notice[]>('notices', [
    { id: 201, title: 'Booking approved', copy: `Computer Lab 1 is confirmed for ${prettyDate(localDate(2))}, 10:00–11:00.`, date: localDate(), read: false, icon: 'check' },
    { id: 202, title: 'Upcoming booking reminder', copy: `Your Computer Lab 1 session is coming up on ${prettyDate(localDate(2))}.`, date: localDate(), read: false, icon: 'clock' },
    { id: 203, title: 'Booking not approved', copy: 'Your previous request for Discussion Room B was rejected.', date: localDate(-2), read: true, icon: 'alert' },
  ], isRecordArray)
  const [waits, setWaits] = usePersistentState<Wait[]>('waits', [], isRecordArray)
  const [menu, setMenu] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const [roomId, setRoomId] = useState(1)
  const [bookingId, setBookingId] = useState(101)
  const [editId, setEditId] = useState<number | null>(null)
  const [type, setType] = useState('')
  const [date, setDate] = useState(localDate)
  const [start, setStart] = useState('09:00')
  const [end, setEnd] = useState('10:00')
  const [people, setPeople] = useState(1)
  const [availability, setAvailability] = useState('')
  const [bookingFilter, setBookingFilter] = useState('All statuses')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const focus = useRef<HTMLElement>(null)
  useEffect(() => { if (page !== 'home') focus.current?.focus({ preventScroll: true }) }, [page])
  const go = (next: Page, feedback = '') => { setPage(next); setMenu(false); setMessage(feedback); setError(''); window.scrollTo(0, 0) }
  const room = rooms.find(r => r.id === roomId) ?? rooms[0]
  const booking = bookings.find(b => b.id === bookingId)
  const roomName = (id: number) => rooms.find(r => r.id === id)?.name ?? 'Room'
  const roomLabel = (id: number) => { const r = rooms.find(x => x.id === id); return r ? (r.code ? `${r.name} (${r.code})` : r.name) : 'Room' }
  const isAdmin = ['admin', 'adminBookings', 'adminRooms', 'adminIssues', 'editRoom'].includes(page)
  const unread = notices.filter(n => !n.read).length
  const conflicts = (id: number, day: string, from: string, to: string, except?: number) => bookings.some(b => b.id !== except && b.room === id && b.date === day && b.status === 'Approved' && b.start < to && b.end > from)
  const roomState = (r: Room, day = date, from = start, to = end) => r.state !== 'Available' ? r.state : conflicts(r.id, day, from, to) ? 'Fully booked' : 'Available'
  const results = rooms.filter(r => (!type || r.type === type) && (r.capacity === null || r.capacity >= people) && (!availability || roomState(r) === availability))
  const blockedRooms = rooms.filter(r => roomState(r) === 'Fully booked')
  const addNotice = (title: string, copy: string, icon = 'bell') => setNotices(prev => [{ id: Date.now(), title, copy, icon, date: localDate(), read: false }, ...prev])
  const resetDemoData = () => {
    if (!window.confirm('Reset demo data? This clears all bookings, rooms, issues, notifications and waiting list changes made in this browser and restores the original sample data.')) return
    for (const key of ['rooms', 'bookings', 'issues', 'notices', 'waits']) {
      try { localStorage.removeItem(`${STORE_PREFIX}.${key}`) } catch { /* ignore */ }
    }
    setRooms(initialRooms)
    setBookings(initialBookings)
    setIssues([{ id: 301, room: 1, description: 'The projector intermittently loses its HDMI connection.', date: localDate(-1), status: 'In Progress' }])
    setNotices([
      { id: 201, title: 'Booking approved', copy: `Computer Lab 1 is confirmed for ${prettyDate(localDate(2))}, 10:00–11:00.`, date: localDate(), read: false, icon: 'check' },
      { id: 202, title: 'Upcoming booking reminder', copy: `Your Computer Lab 1 session is coming up on ${prettyDate(localDate(2))}.`, date: localDate(), read: false, icon: 'clock' },
      { id: 203, title: 'Booking not approved', copy: 'Your previous request for Discussion Room B was rejected.', date: localDate(-2), read: true, icon: 'alert' },
    ])
    setWaits([])
    go(isAdmin ? 'admin' : 'home', 'Demo data reset to the original sample data.')
  }
  const openRoom = (id: number) => { setRoomId(id); go('room') }
  const resetFilters = () => { setType(''); setPeople(1); setAvailability(''); setDate(localDate()); setStart('09:00'); setEnd('10:00'); setError('') }
  const browse = (roomType = '') => { resetFilters(); setType(roomType); go('browse') }
  const search = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (start >= end) return setError('End time must be later than start time.')
    setAvailability(''); go('browse')
  }
  const submitBooking = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const purpose = String(data.get('purpose')).trim()
    if (!purpose) return setError('Enter the purpose of your booking.')
    if (start >= end) return setError('End time must be later than start time.')
    if (roomState(room) !== 'Available') return setError('That slot is unavailable. Try a different time or visit the waiting list.')
    const id = Date.now()
    setBookings(prev => [{ id, room: room.id, person: persona, date, start, end, purpose, size: Number(data.get('size')), equipment: data.getAll('equipment').map(String), status: 'Pending' }, ...prev])
    addNotice('Booking request received', `${roomLabel(room.id)} on ${prettyDate(date)}, ${dateRange(start, end)} is pending review.`, 'calendar')
    setBookingFilter('All statuses')
    go('bookings', 'Booking request submitted. Your booking is pending administrator review.')
  }
  const joinWait = (r: Room) => {
    if (start >= end) return setError('Choose an end time later than the start time from Browse Rooms.')
    if (waits.some(w => w.room === r.id && w.date === date && w.start === start && w.end === end)) return
    setWaits(prev => [{ id: Date.now(), room: r.id, date, start, end }, ...prev])
    addNotice('Waiting list joined', `You joined the waiting list for ${r.name} on ${prettyDate(date)}.`, 'clock')
    go('wait', `You joined the waiting list for ${r.name}.`)
  }
  const changeStatus = (b: Booking, status: Status) => {
    if (status === 'Approved' && (rooms.find(r => r.id === b.room)?.state !== 'Available' || conflicts(b.room, b.date, b.start, b.end, b.id))) {
      setMessage(''); return setError('This request overlaps an approved booking or the room is unavailable.')
    }
    setBookings(prev => prev.map(item => item.id === b.id ? { ...item, status } : item))
    addNotice(`Booking ${status.toLowerCase()}`, `${roomLabel(b.room)} · ${prettyDate(b.date)} · ${dateRange(b.start, b.end)}.`, status === 'Approved' ? 'check' : 'alert')
    go('adminBookings', `Booking ${status.toLowerCase()}. A notification was added to the student view.`)
  }
  const nav: { page: Page; label: string; icon: string }[] = [{ page: 'home', label: 'Home', icon: 'home' }, { page: 'browse', label: 'Browse Rooms', icon: 'grid' }, { page: 'bookings', label: 'My Bookings', icon: 'calendar' }, { page: 'notifications', label: 'Notifications', icon: 'bell' }]
  const adminNav: { page: Page; label: string; icon: string }[] = [{ page: 'admin', label: 'Overview', icon: 'grid' }, { page: 'adminBookings', label: 'Booking Requests', icon: 'calendar' }, { page: 'adminRooms', label: 'Manage Rooms', icon: 'door' }, { page: 'adminIssues', label: 'Room Issues', icon: 'alert' }]
  const activeNav = (p: Page) => page === p || (p === 'browse' && ['room', 'request'].includes(page)) || (p === 'bookings' && page === 'booking') || (p === 'adminRooms' && page === 'editRoom')
  const navGo = (p: Page) => p === 'browse' ? browse() : go(p)
  const roomTypeOptions = <><option value="">All room types</option>{categories.map(c => <option key={c.name}>{c.name}</option>)}</>
  const back = (label: string, next: Page) => <button className={`${textButton} mb-4 -ml-4`} onClick={() => go(next)}><Icon name="back" size={17}/>{label}</button>
  const dateField = <Field label="Booking date"><input className={control} required type="date" min={localDate()} value={date} onChange={e => e.target.value && setDate(e.target.value)}/></Field>
  const timeFields = <>
    {dateField}
    <Field label="Start time"><TimeSelect value={start} set={setStart}/></Field>
    <Field label="End time"><TimeSelect value={end} set={setEnd} end/></Field>
  </>
  const alerts = <>{message && <div role="status" className="mb-5 flex items-start gap-2 rounded-xl border border-[#aadbc4] bg-[#e7f7ee] p-4 font-semibold text-[#176343]"><Icon name="check"/>{message}</div>}{error && <div role="alert" className="mb-5 rounded-xl border border-[#f0c7c1] bg-[#fff0ee] p-4 font-semibold text-[#963b30]">{error}</div>}</>

  return <div className="flex min-h-screen flex-col">
    <header className="sticky top-0 z-20 border-b border-[#e2eaf3] bg-white">
      <div className={`${wrap} flex h-[76px] items-center justify-between gap-4`}>
        <Brand onClick={() => go('home')}/>
        {!isAdmin && <nav aria-label="Main navigation" className="hidden h-full items-center gap-2 lg:flex xl:gap-5">
          {nav.map(n => <button key={n.page} onClick={() => navGo(n.page)} aria-current={activeNav(n.page) ? 'page' : undefined} className={`relative flex h-full items-center gap-2 whitespace-nowrap border-b-2 px-3 font-bold ${activeNav(n.page) ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-primary'}`}><Icon name={n.icon} size={17}/>{n.label}{n.page === 'notifications' && !!unread && <span aria-label={`${unread} unread`} className="size-1.5 rounded-full bg-[#07849a]"/>}</button>)}
        </nav>}
        {isAdmin ? <button className={secondary} onClick={() => go('home')}><Icon name="back" size={17}/> <span className="hidden sm:inline">Student view</span><span className="sm:hidden">Exit admin</span></button> : <div className="flex items-center gap-2">
          <button className={`${secondary} hidden lg:inline-flex`} onClick={() => go('signin')}><Icon name="user" size={17}/>{signedIn ? 'Demo Account' : 'Sign In'}</button>
          <button className={`${secondary} size-11 px-0 lg:hidden`} onClick={() => setMenu(!menu)} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="mobile-nav"><Icon name={menu ? 'close' : 'menu'}/></button>
        </div>}
      </div>
      {!isAdmin && menu && <nav id="mobile-nav" aria-label="Mobile navigation" className={`${wrap} grid gap-1 border-t border-[#e2eaf3] py-3 lg:hidden`}>{[...nav, { page: 'wait' as Page, label: 'Waiting List', icon: 'clock' }, { page: 'issues' as Page, label: 'Report Room Issues', icon: 'alert' }, { page: 'signin' as Page, label: signedIn ? 'Demo Account' : 'Sign In', icon: 'user' }].map(n => <button key={n.page} aria-current={activeNav(n.page) ? 'page' : undefined} className={`${textButton} justify-start ${activeNav(n.page) ? 'bg-[#edf5ff]' : ''}`} onClick={() => navGo(n.page)}><Icon name={n.icon} size={17}/>{n.label}</button>)}</nav>}
    </header>
    <main ref={focus} tabIndex={-1} className="flex-1 outline-none">
      {page === 'home' && <>
        <section className="relative isolate overflow-hidden bg-navy text-white">
          <div aria-hidden="true" className="absolute inset-0 -z-10"><Photo photo="hero" name="" className="h-full w-full [&_img]:object-[center_43%]"/><div className="absolute inset-0 bg-[linear-gradient(90deg,#12315f_0%,#153b6bf5_31%,#174b7bab_57%,#11637924_100%)] max-sm:bg-[linear-gradient(90deg,#12315ffb,#173b70bf)]"/><div className="absolute inset-0 bg-[linear-gradient(0deg,#142f5b99,transparent_48%)]"/></div>
          <div className={`${wrap} pb-9 pt-11 sm:pb-11 sm:pt-[54px]`}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#88e0ed66] bg-[#113c66b8] px-3.5 py-2 text-xs font-bold uppercase tracking-[.13em] text-[#a6f0fa]"><Icon name="building" size={15}/> FCSIT · UNIVERSITI MALAYA</span>
            <h1 className="mt-4 max-w-[730px] text-[clamp(2.45rem,5.35vw,4.55rem)] leading-[1.02] font-black tracking-[-.035em]">Find Your Perfect<br/><span className="text-cyan">Study Space</span></h1>
            <p className="mt-[15px] max-w-[540px] text-base leading-[1.65] text-[#f1f7ff]">Book computer labs, seminar rooms and collaborative spaces at the Faculty of Computer Science &amp; Information Technology.</p>
            <div className="mt-7 flex max-w-full flex-wrap gap-1.5">
              <button aria-current="page" className={`${button} rounded-b-none bg-white px-5 text-navy`} onClick={() => document.getElementById('search-type')?.focus()}><Icon name="search" size={17}/> Find a Room</button>
              <button className={`${button} rounded-b-none bg-[#183e68e8] text-white hover:bg-navy`} onClick={() => go('bookings')}><Icon name="calendar" size={17}/> My Bookings</button>
              <button className={`${button} rounded-b-none bg-[#183e68e8] text-white hover:bg-navy`} onClick={() => go('wait')}><Icon name="clock" size={17}/> Waiting List</button>
            </div>
            <form onSubmit={search} className="rounded-2xl rounded-tl-none bg-white p-3.5 text-ink shadow-[0_14px_35px_#10264e40] sm:p-4">
              <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-[1.25fr_1.22fr_1fr_1fr_1.05fr_auto]">
                {([
                  { label: 'Room type', icon: 'door', content: <select id="search-type" value={type} onChange={e => setType(e.target.value)}>{roomTypeOptions}</select> },
                  { label: 'Booking date', icon: 'calendar', content: <input type="date" required min={localDate()} value={date} onChange={e => e.target.value && setDate(e.target.value)}/> },
                  { label: 'Start time', icon: 'clock', content: <TimeSelect value={start} set={setStart}/> },
                  { label: 'End time', icon: 'clock', content: <TimeSelect value={end} set={setEnd} end/> },
                  { label: 'Number of people', icon: 'users', content: <input type="number" min="1" required value={people} onChange={e => setPeople(e.target.valueAsNumber || 1)}/> },
                ]).map(f => <label key={f.label} className="relative flex min-w-0 flex-col justify-center rounded-lg border border-[#e0e8f1] bg-[#f7f9fc] px-2.5 pb-1 pt-2.5 sm:px-3"><span className="pointer-events-none flex items-center gap-1.5 text-xs font-bold text-muted"><Icon name={f.icon} size={15} className="text-primary"/>{f.label}</span><span className="block min-w-0 [&_input]:block [&_input]:min-h-11 [&_input]:w-full [&_input]:min-w-0 [&_input]:border-0 [&_input]:bg-transparent [&_input]:text-sm [&_input]:font-semibold [&_select]:block [&_select]:min-h-11 [&_select]:w-full [&_select]:min-w-0 [&_select]:border-0 [&_select]:bg-transparent [&_select]:p-0 [&_select]:text-sm [&_select]:font-semibold">{f.content}</span></label>)}
                <button type="submit" className={`${primary} h-full min-h-[60px] whitespace-nowrap sm:px-5`}><Icon name="search" size={19}/>Search Rooms</button>
              </div>
              {error && <p role="alert" className="mt-3 font-semibold text-[#963b30]">{error}</p>}
            </form>
          </div>
        </section>
        <div className={`${wrap} py-10 sm:py-12`}>
          <section aria-labelledby="featured" className="mb-12">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
              <div><div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-primary"><span className="h-0.5 w-5 bg-turquoise"/> Explore our spaces</div><h2 id="featured" className="text-[34px] leading-tight font-black tracking-tight text-navy">Featured Rooms</h2><p className="mt-2 text-muted">Discover popular bookable spaces across the faculty.</p></div>
              <button className={`${secondary} px-4`} onClick={() => browse()}>View All Rooms <Icon name="arrow" size={17}/></button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rooms.slice(0, 3).map(r => <RoomCard key={r.id} room={r} state={roomState(r, localDate(), '09:00', '10:00')} open={() => { resetFilters(); openRoom(r.id) }}/>)}</div>
          </section>
          <section aria-labelledby="categories"><h2 id="categories" className="text-3xl font-black text-navy">Browse by category</h2><p className="mt-2 mb-5 text-muted">Find a space that fits the way you work.</p><div className="grid gap-4 md:grid-cols-3">{categories.map(c => <button key={c.name} onClick={() => browse(c.name)} className={`${panel} flex items-center gap-3 p-4 text-left hover:border-primary`}><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#e8f4fd] text-primary"><Icon name={c.icon}/></span><span><span className="block text-lg font-bold text-navy">{c.plural}</span><span className="font-sans text-sm text-muted">{c.copy}</span></span><Icon name="arrow" size={17} className="ml-auto text-primary"/></button>)}</div></section>
        </div>
      </>}

      {!isAdmin && page !== 'home' && <div className={`${wrap} py-8 sm:py-11`}>
        {alerts}
        {page === 'browse' && <>
          <PageIntro title="Browse Rooms" eyebrow="FCSIT room directory" copy="Find a room by type, group size and availability for your preferred time."/>
          <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
            <aside className={`${panel} grid gap-3 p-4`}>
              <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-lg font-black text-navy"><Icon name="filter"/> Filters</h2><button className={textButton} onClick={resetFilters}>Reset</button></div>
              <Field label="Room type"><select className={control} value={type} onChange={e => setType(e.target.value)}>{roomTypeOptions}</select></Field>
              <Field label="Minimum capacity"><input className={control} type="number" min="1" value={people} onChange={e => setPeople(Math.max(1, e.target.valueAsNumber || 1))}/></Field>
              <Field label="Availability"><select className={control} value={availability} onChange={e => setAvailability(e.target.value)}><option value="">Any status</option><option>Available</option><option>Fully booked</option><option>Maintenance</option></select></Field>
              {timeFields}
              {start >= end && <p role="alert" className="text-[#963b30]">End time must be later than start time.</p>}
            </aside>
            <section aria-label="Room results"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><p role="status" className="font-semibold text-muted">{start < end ? `${results.length} ${results.length === 1 ? 'room' : 'rooms'} · ${prettyDate(date)} · ${dateRange(start, end)}` : 'Invalid time range'}</p><button className={textButton} onClick={() => go('wait')}>View Waiting List <Icon name="arrow" size={17}/></button></div>
              {start < end && results.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{results.map(r => <RoomCard key={r.id} room={r} state={roomState(r)} open={() => openRoom(r.id)}/>)}</div> : <Empty title="No matching rooms" copy="Adjust the filters or choose another time to see more spaces."/>}
            </section>
          </div>
        </>}
        {page === 'room' && <>
          {back('Back to Browse Rooms', 'browse')}
          <PageIntro title={room.code ? `${room.name} (${room.code})` : room.name} eyebrow={room.type} copy={room.description}/>
          <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div className={`${panel} overflow-hidden`}><Photo key={room.photo} photo={room.photo} name={room.name} className="h-60 sm:h-[340px]"/><div className="p-5"><div className="flex flex-wrap gap-4 text-muted"><span className="flex items-center gap-2"><Icon name="pin"/>{room.location}</span><span className="flex items-center gap-2"><Icon name="users"/>{room.capacity === null ? "Capacity not officially confirmed" : `${room.capacity} people`}</span><Badge value={roomState(room)}/></div><h2 className="mt-5 mb-3 text-xl font-black text-navy">Room equipment</h2><div className="flex flex-wrap gap-2">{room.equipment.length ? room.equipment.map(x => <span key={x} className="rounded-lg bg-surface px-3 py-2">{x}</span>) : <p className="text-muted">No equipment listed.</p>}</div></div></div>
            <div className={`${panel} p-5`}>
              <h2 className="mb-4 text-xl font-black text-navy">Availability timetable</h2>
              {dateField}
              <p className="mt-3 mb-2 text-muted">Select an available one-hour slot, or adjust your time on the booking form.</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">{times.filter((_, i) => i % 2 === 0).slice(0, -1).map((from, i) => { const to = times[i * 2 + 2]; const free = roomState(room, date, from, to) === 'Available'; return <button key={from} disabled={!free} aria-pressed={start === from && end === to && free} className={`${free && start === from && end === to ? primary : secondary} flex-col gap-0 px-1 py-2`} onClick={() => { setStart(from); setEnd(to) }}>{dateRange(from, to)}<small className="text-xs">{free ? 'Available' : 'Unavailable'}</small></button> })}</div>
              {roomState(room) === 'Available' ? <button className={`${primary} mt-5 w-full`} onClick={() => go('request')}><Icon name="calendar"/> Book This Room</button> : roomState(room) === 'Fully booked' ? <button className={`${primary} mt-5 w-full`} onClick={() => joinWait(room)} disabled={waits.some(w => w.room === room.id && w.date === date && w.start === start && w.end === end)}><Icon name="clock"/>{waits.some(w => w.room === room.id && w.date === date && w.start === start && w.end === end) ? 'Already on Waiting List' : 'Join Waiting List'}</button> : <p className="mt-5 text-muted">This room is currently under maintenance.</p>}
            </div>
          </div>
        </>}
        {page === 'request' && <>
          {back('Back to Room Details', 'room')}
          <PageIntro title="Booking Request" copy="Confirm your session details. An administrator will review your request."/>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]"><form className={`${panel} grid gap-4 p-5 sm:p-6`} onSubmit={submitBooking}><div className="grid gap-3 sm:grid-cols-3">{timeFields}</div>
            <Field label={room.capacity === null ? `Group size (capacity not officially confirmed)` : `Group size (maximum ${room.capacity})`}><input name="size" type="number" className={control} min="1" max={room.capacity ?? 500} defaultValue={room.capacity === null ? Math.max(1, people) : Math.min(people, room.capacity)} required/></Field>
            <Field label="Purpose"><textarea name="purpose" className={control} rows={4} placeholder="E.g. Group study for the algorithms module" required maxLength={500}/></Field>
            <fieldset><legend className="mb-1 font-bold">Optional equipment reservation</legend>{room.equipment.length ? room.equipment.map(eq => <label key={eq} className="flex min-h-11 items-center gap-2"><input className="size-4 accent-primary" type="checkbox" name="equipment" value={eq}/>{eq}</label>) : <p className="text-muted">No reservable equipment listed.</p>}</fieldset>
            <button type="submit" className={`${primary} justify-self-start`}>Submit Booking Request <Icon name="arrow" size={17}/></button>
          </form><aside className={`${panel} overflow-hidden`}><Photo key={room.photo} photo={room.photo} name={room.name} className="h-36"/><div className="grid gap-2 p-5"><h2 className="text-xl font-black text-navy">{room.name}</h2><p className="text-muted">{room.location} · {room.capacity === null ? "Capacity not officially confirmed" : `${room.capacity} people`}</p><p>{prettyDate(date)} · {dateRange(start, end)}</p><div><Badge value={roomState(room)}/></div></div></aside></div>
        </>}
        {page === 'bookings' && <>
          <PageIntro title="My Bookings" copy="Follow the progress of your room requests and review your upcoming bookings."/>
          <div className="mb-4 flex flex-wrap gap-2">{['All statuses', 'Pending', 'Approved', 'Rejected'].map(st => <button key={st} aria-pressed={bookingFilter === st} className={bookingFilter === st ? primary : secondary} onClick={() => setBookingFilter(st)}>{st}</button>)}</div>
          <div className="grid gap-3">{bookings.filter(b => bookingFilter === 'All statuses' || b.status === bookingFilter).map(b => <article key={b.id} className={`${panel} flex flex-wrap items-center gap-x-6 gap-y-3 p-5`}><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#e8f4fd] text-primary"><Icon name="calendar"/></span><div className="min-w-[180px] flex-1"><h2 className="text-xl font-black text-navy">{roomLabel(b.room)}</h2><p className="mt-1 text-muted">{prettyDate(b.date)} · {dateRange(b.start, b.end)}</p></div><Badge value={b.status}/><button className={secondary} onClick={() => { setBookingId(b.id); go('booking') }}>View Details <Icon name="arrow" size={16}/></button></article>)}</div>
          {!bookings.some(b => bookingFilter === 'All statuses' || b.status === bookingFilter) && <Empty title="No bookings in this view" copy="Try another status or browse rooms to make a new request."/>}
          <button className={`${textButton} mt-4`} onClick={() => go('wait')}><Icon name="clock" size={17}/> View Waiting List <Icon name="arrow" size={17}/></button>
        </>}
        {page === 'booking' && booking && <>
          {back('Back to My Bookings', 'bookings')}<PageIntro title={roomName(booking.room)} eyebrow={`Booking #${String(booking.id).slice(-6)}`} copy="Review the details and current status of your room request."/>
          <div className={`${panel} max-w-2xl p-6`}><Badge value={booking.status}/><dl className="mt-4 grid gap-4 break-words sm:grid-cols-2">{Object.entries({ Date: prettyDate(booking.date), Time: dateRange(booking.start, booking.end), Purpose: booking.purpose, 'Group size': booking.size, Equipment: booking.equipment.join(', ') || 'None requested', 'Requested by': booking.person }).map(([k, v]) => <div key={k} className="min-w-0"><dt className="font-bold text-navy">{k}</dt><dd className="mt-0.5 text-muted">{v}</dd></div>)}</dl></div>
        </>}
        {page === 'wait' && <>
          <PageIntro title="Waiting List" copy="Join the waiting list for a fully booked room and keep track of your requested time slots."/>
          <div className="grid gap-6 lg:grid-cols-2"><section><h2 className="mb-3 text-xl font-black text-navy">Fully booked rooms</h2><p className="mb-3 text-muted">{prettyDate(date)} · {dateRange(start, end)} <button className={textButton} onClick={() => go('browse')}>Change time</button></p>
            <div className="grid gap-3">{blockedRooms.map(r => { const joined = waits.some(w => w.room === r.id && w.date === date && w.start === start && w.end === end); return <article key={r.id} className={`${panel} flex flex-wrap items-center justify-between gap-3 p-4`}><div><h3 className="text-xl font-black text-navy">{r.name}</h3><p className="text-muted">{r.location} · {r.capacity === null ? "Capacity not officially confirmed" : `${r.capacity} people`}</p></div><button disabled={joined} className={secondary} onClick={() => joinWait(r)}>{joined ? 'Joined' : 'Join Waiting List'}</button></article> })}</div>
            {!blockedRooms.length && <Empty title="No fully booked rooms" copy="The current time slot has no rooms on the waiting list."/>}
          </section><section><h2 className="mb-3 text-xl font-black text-navy">Your waiting list entries</h2>
            {!waits.length ? <Empty title="You haven’t joined a waiting list" copy="Join a room’s waiting list to see your request here."/> : <div className="grid gap-3">{waits.map(w => <article key={w.id} className={`${panel} p-4`}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xl font-black text-navy">{roomLabel(w.room)}</h3><Badge value={roomState(rooms.find(r => r.id === w.room)!, w.date, w.start, w.end) === 'Available' ? 'Available' : 'Waiting'}/></div><p className="mt-1 text-muted">{prettyDate(w.date)} · {dateRange(w.start, w.end)}</p><button className={`${textButton} -ml-4 mt-2`} onClick={() => { setWaits(prev => prev.filter(x => x.id !== w.id)); go('wait', 'Waiting list entry removed.') }}>Leave list</button></article>)}</div>}
          </section></div>
        </>}
        {page === 'notifications' && <>
          <PageIntro title="Notifications" copy="Stay up to date with booking confirmations, decisions and reminders."/>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><p className="font-bold text-muted">{unread} unread</p><button disabled={!unread} className={secondary} onClick={() => setNotices(prev => prev.map(n => ({ ...n, read: true })))}>Mark all as read</button></div>
          <div className="grid gap-3">{notices.map(n => <article key={n.id} className={`${panel} flex flex-wrap items-center gap-3 p-4 ${n.read ? '' : 'border-l-4 border-l-primary'}`}><span className="grid size-11 place-items-center rounded-lg bg-[#e8f4fd] text-primary"><Icon name={n.icon}/></span><div className="min-w-[175px] flex-1"><h2 className="text-lg font-black text-navy">{n.title}</h2><p className="mt-1 text-muted">{n.copy}</p><p className="mt-1 text-muted">{prettyDate(n.date)}</p></div>{!n.read && <button className={textButton} onClick={() => setNotices(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))}>Mark as read</button>}</article>)}</div>
        </>}
        {page === 'issues' && <>
          <PageIntro title="Report Room Issues" copy="Let the faculty team know if a room or its equipment needs attention."/>
          <div className="grid items-start gap-6 lg:grid-cols-2"><form className={`${panel} grid gap-4 p-5`} onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); const description = String(data.get('description')).trim(); if (!description) return setError('Describe the issue before submitting.'); setIssues(prev => [{ id: Date.now(), room: Number(data.get('room')), description, date: localDate(), status: 'Pending' }, ...prev]); e.currentTarget.reset(); go('issues', 'Issue report submitted. You can track its status below.') }}>
            <Field label="Room"><select className={control} name="room" required defaultValue=""><option value="" disabled>Select a room</option>{rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
            <Field label="Issue description"><textarea className={control} name="description" rows={5} placeholder="Tell us what happened and which equipment is affected." required maxLength={600}/></Field>
            <button className={`${primary} justify-self-start`}>Submit Report <Icon name="arrow" size={16}/></button>
          </form><section><h2 className="mb-3 text-xl font-black text-navy">Your previous reports</h2><div className="grid gap-3">{issues.map(i => <article key={i.id} className={`${panel} p-4`}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-black text-navy">{roomLabel(i.room)}</h3><Badge value={i.status}/></div><p className="my-2 break-words text-muted">{i.description}</p><p className="text-muted">{prettyDate(i.date)}</p></article>)}</div></section></div>
        </>}
        {page === 'signin' && <div className="mx-auto max-w-xl">
          <PageIntro title={signedIn ? 'Demo Account' : 'Sign In to ROOBOOK'} copy="Choose a demo view to explore ROOBOOK. This prototype does not authenticate accounts or save changes after a refresh."/>
          <div className={`${panel} grid gap-4 p-5 sm:p-6`}><div><h2 className="text-xl font-black text-navy">Student / Staff</h2><p className="mt-1 text-muted">Explore the booking experience as {persona}.</p></div>
            <button className={`${primary} justify-self-start`} onClick={() => { setSignedIn(!signedIn); go('home') }}><Icon name="user" size={17}/>{signedIn ? 'Sign out of demo' : 'Continue as Student / Staff'}</button>
            <div className="border-t border-[#dde6ef] pt-4"><h2 className="mb-2 text-xl font-black text-navy">Administrator</h2><button className={secondary} onClick={() => go('admin')}><Icon name="shield" size={17}/> Open Admin Dashboard</button></div>
          </div>
        </div>}
      </div>}

      {isAdmin && <div className={`${wrap} grid items-start gap-5 py-8 lg:grid-cols-[230px_minmax(0,1fr)]`}>
        <aside className={`${panel} p-3`}><div className="flex items-center gap-2 px-3 py-2 font-bold text-navy"><Icon name="shield"/> Administration</div><nav aria-label="Administrator navigation" className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">{adminNav.map(n => <button key={n.page} className={`${textButton} justify-start ${activeNav(n.page) ? 'bg-[#e8f2ff] text-navy' : ''}`} aria-current={activeNav(n.page) ? 'page' : undefined} onClick={() => go(n.page)}><Icon name={n.icon} size={17}/>{n.label}</button>)}</nav></aside>
        <div className="min-w-0">
          {alerts}
          {page === 'admin' && <>
            <PageIntro title="Admin Dashboard" eyebrow="FCSIT Administration" copy="Monitor the faculty’s spaces, review booking requests and follow up on reported issues."/>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[
              { label: 'Total Rooms', count: rooms.length, icon: 'door', to: 'adminRooms' as Page }, { label: 'Pending Bookings', count: bookings.filter(b => b.status === 'Pending').length, icon: 'clock', to: 'adminBookings' as Page }, { label: 'Approved Bookings', count: bookings.filter(b => b.status === 'Approved').length, icon: 'check', to: 'adminBookings' as Page }, { label: 'Open Room Issues', count: issues.filter(i => i.status !== 'Resolved').length, icon: 'alert', to: 'adminIssues' as Page },
            ].map(m => <button key={m.label} onClick={() => go(m.to)} className={`${panel} grid gap-2 p-4 text-left hover:border-primary`}><span className="grid size-10 place-items-center rounded-lg bg-[#e8f4fd] text-primary"><Icon name={m.icon}/></span><span className="text-3xl font-black text-navy">{m.count}</span><span className="font-bold text-muted">{m.label}</span></button>)}</div>
            <section className={`${panel} mt-6 p-5`}><h2 className="mb-3 text-xl font-black text-navy">Recent requests</h2>{bookings.slice(0, 3).map(b => <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5ebf2] py-3"><span><strong className="text-navy">{roomLabel(b.room)}</strong><span className="ml-2 text-muted">{prettyDate(b.date)}</span></span><Badge value={b.status}/></div>)}<button className={`${textButton} -ml-4 mt-2`} onClick={() => go('adminBookings')}>Manage requests <Icon name="arrow" size={17}/></button></section>
          </>}
          {page === 'adminBookings' && <>
            <PageIntro title="Manage Booking Requests" copy="Review the requested room, time and purpose before approving or rejecting a booking."/>
            <div className={`${panel} overflow-hidden`}>
              <div className="hidden md:block lg:hidden xl:block"><table className="w-full table-fixed text-left"><caption className="sr-only">Faculty booking requests</caption><thead className="bg-[#edf4fc] text-navy"><tr>{['Student / Staff', 'Room', 'Date & Time', 'Purpose', 'Status / Actions'].map((h, i) => <th key={h} className={`p-3 ${i === 4 ? 'w-[22%]' : ''}`}>{h}</th>)}</tr></thead><tbody>{bookings.map(b => <tr key={b.id} className="border-t border-[#e4ebf3] align-top"><td className="p-3 break-words font-bold">{b.person}</td><td className="p-3 break-words">{roomLabel(b.room)}</td><td className="p-3">{prettyDate(b.date)}<br/>{dateRange(b.start, b.end)}</td><td className="p-3 break-words">{b.purpose}</td><td className="p-3"><Badge value={b.status}/>{b.status === 'Pending' && <div className="mt-2 flex flex-wrap gap-1"><button className={`${primary} px-2`} onClick={() => changeStatus(b, 'Approved')}>Approve</button><button className={`${secondary} px-2`} onClick={() => changeStatus(b, 'Rejected')}>Reject</button></div>}</td></tr>)}</tbody></table></div>
              <div className="divide-y divide-[#e4ebf3] md:hidden lg:block xl:hidden">{bookings.map(b => <article key={b.id} className="grid gap-2 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-black text-navy">{roomLabel(b.room)}</h2><Badge value={b.status}/></div><p className="font-semibold">{b.person} · {prettyDate(b.date)} · {dateRange(b.start, b.end)}</p><p className="break-words text-muted">{b.purpose}</p>{b.status === 'Pending' && <div className="flex flex-wrap gap-2"><button className={primary} onClick={() => changeStatus(b, 'Approved')}>Approve</button><button className={secondary} onClick={() => changeStatus(b, 'Rejected')}>Reject</button></div>}</article>)}</div>
            </div>
          </>}
          {page === 'adminRooms' && <>
            <PageIntro title="Manage Rooms" copy="Keep room information, capacity, equipment and availability up to date."/>
            <button className={`${primary} mb-4`} onClick={() => { setEditId(null); go('editRoom') }}><Icon name="plus"/> Add Room</button>
            <div className="grid gap-3">{rooms.map(r => <article key={r.id} className={`${panel} flex flex-wrap items-center gap-3 p-4`}><div className="min-w-[155px] flex-1"><h2 className="text-xl font-black text-navy">{r.name}</h2><p className="my-1 text-muted">{r.type} · {r.location} · {r.capacity === null ? "Capacity not officially confirmed" : `${r.capacity} people`}</p><p className="text-muted">{r.equipment.join(' · ') || 'No equipment listed'}</p></div><Badge value={r.state}/><button className={secondary} onClick={() => { setEditId(r.id); go('editRoom') }}>Edit Room</button></article>)}</div>
          </>}
          {page === 'editRoom' && (() => { const r = rooms.find(x => x.id === editId); return <>
            {back('Back to Manage Rooms', 'adminRooms')}<PageIntro title={r ? 'Edit Room' : 'Add Room'} copy="Enter the details shown in the faculty’s room directory."/>
            <form key={editId ?? 'new'} className={`${panel} grid max-w-3xl gap-4 p-5 sm:grid-cols-2`} onSubmit={e => {
              e.preventDefault(); const d = new FormData(e.currentTarget); const get = (key: string) => String(d.get(key) ?? '').trim(); const type = get('type')
              if (!get('name') || !get('location') || !get('description')) return setError('Provide the room name, location and description.')
              const nextRoom: Room = { id: r?.id ?? Date.now(), name: get('name'), type, location: get('location'), capacity: get('capacity') ? Number(get('capacity')) : null, equipment: [...new Set(get('equipment').split(',').map(x => x.trim()).filter(Boolean))], state: get('status'), description: get('description'), photo: categories.find(c => c.name === type)?.photo ?? 'study' }
              setRooms(prev => r ? prev.map(x => x.id === r.id ? nextRoom : x) : [...prev, nextRoom]); go('adminRooms', r ? 'Room information updated.' : 'Room added to the directory.')
            }}>
              <Field label="Room name"><input className={control} name="name" defaultValue={r?.name} required maxLength={80}/></Field>
              <Field label="Room type"><select className={control} name="type" defaultValue={r?.type}>{categories.map(c => <option key={c.name}>{c.name}</option>)}</select></Field>
              <Field label="Location"><input className={control} name="location" defaultValue={r?.location} required maxLength={80}/></Field>
              <Field label="Capacity (leave blank if not officially confirmed)"><input className={control} name="capacity" type="number" min="1" max="500" defaultValue={r?.capacity ?? ''}/></Field>
              <Field label="Room status"><select className={control} name="status" defaultValue={r?.state}><option>Available</option><option>Fully booked</option><option>Maintenance</option></select></Field>
              <Field label="Equipment (comma-separated)"><input className={control} name="equipment" defaultValue={r?.equipment.join(', ')} maxLength={250}/></Field>
              <div className="sm:col-span-2"><Field label="Description"><textarea className={control} name="description" rows={4} defaultValue={r?.description} required maxLength={500}/></Field></div>
              <button className={`${primary} justify-self-start`}>{r ? 'Save Changes' : 'Add Room'}</button>
            </form>
          </> })()}
          {page === 'adminIssues' && <>
            <PageIntro title="Manage Room Issues" copy="Review reported problems and update their progress for the person who reported them."/>
            <div className="grid gap-3">{issues.map(i => <article key={i.id} className={`${panel} grid items-start gap-4 p-5 sm:grid-cols-[1fr_170px]`}><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-black text-navy">{roomLabel(i.room)}</h2><Badge value={i.status}/></div><p className="my-2 break-words text-muted">{i.description}</p><p className="text-muted">{prettyDate(i.date)}</p></div><Field label="Issue status"><select className={control} value={i.status} onChange={e => { const status = e.target.value as Issue['status']; setIssues(prev => prev.map(x => x.id === i.id ? { ...x, status } : x)); go('adminIssues', 'Issue status updated.') }}><option>Pending</option><option>In Progress</option><option>Resolved</option></select></Field></article>)}</div>
          </>}
        </div>
      </div>}
    </main>
    <footer className="mt-auto border-t border-[#dce6ef] bg-white">
      <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-6`}>
        <div><Brand onClick={() => go('home')}/><p className="mt-2 text-muted">Room booking prototype · Demo data is saved in this browser and persists on refresh.</p></div>
        <nav aria-label="Support links" className="flex flex-wrap gap-1"><button className={textButton} onClick={() => go('wait')}><Icon name="clock" size={17}/> Waiting List</button><button className={textButton} onClick={() => go('issues')}><Icon name="alert" size={17}/> Report Room Issues</button><button className={textButton} onClick={() => go(isAdmin ? 'home' : 'admin')}><Icon name="shield" size={17}/> {isAdmin ? 'Student View' : 'Admin Dashboard'}</button><button className={textButton} onClick={resetDemoData}><Icon name="close" size={17}/> Reset Demo Data</button></nav>
      </div>
    </footer>
  </div>
}
