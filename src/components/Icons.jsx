import {
  BookOpen,
  Coffee,
  HeartPulse,
  Home,
  Laptop,
  Receipt,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'

// Glossy 3D-inspired SVG icons & soft-tinted category icon badges for Dayflow.

export function DayflowBrandLogo() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="DayflowGold" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="100%" stopColor="#F5B82E" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="15" fill="url(#DayflowGold)" />
      <path
        d="M10.5 16.5L14.2 20.2L21.8 12"
        stroke="#27272A"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IconCube3D({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="cubeTop" x1="12" y1="2" x2="12" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id="cubeLeft" x1="3" y1="8" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
        <linearGradient id="cubeRight" x1="21" y1="8" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <path d="M12 2.5L20.5 7.2L12 12L3.5 7.2L12 2.5Z" fill="url(#cubeTop)" />
      <path d="M3.5 7.2L12 12V21.5L3.5 16.8V7.2Z" fill="url(#cubeLeft)" />
      <path d="M20.5 7.2L12 12V21.5L20.5 16.8V7.2Z" fill="url(#cubeRight)" />
    </svg>
  )
}

export function IconBolt3D({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="boltGrad" x1="6" y1="2" x2="18" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="50%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <path
        d="M13.6 2.3L5.2 13.1C4.8 13.6 5.2 14.3 5.8 14.3H11.2L9.7 21.4C9.5 22.1 10.4 22.5 10.9 21.9L19.1 11.1C19.5 10.6 19.1 9.9 18.5 9.9H13.1L14.7 2.8C14.9 2.1 14 1.7 13.6 2.3Z"
        fill="url(#boltGrad)"
      />
    </svg>
  )
}

export function IconBriefcase3D({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="briefBody" x1="3" y1="7" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id="briefTop" x1="3" y1="7" x2="21" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      <path
        d="M8.5 6.5V5C8.5 4.17 9.17 3.5 10 3.5H14C14.83 3.5 15.5 4.17 15.5 5V6.5"
        stroke="#78350F"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="2.5" y="6.5" width="19" height="14" rx="3.2" fill="url(#briefBody)" />
      <path d="M2.5 9.7C2.5 7.93 3.93 6.5 5.7 6.5H18.3C20.07 6.5 21.5 7.93 21.5 9.7V11.2C21.5 12.2 20.75 13 19.75 13H4.25C3.25 13 2.5 12.2 2.5 11.2V9.7Z" fill="url(#briefTop)" />
      <rect x="10.2" y="11.5" width="3.6" height="2.6" rx="0.9" fill="#FDE68A" />
    </svg>
  )
}

export function IconCalendar3D({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="17" rx="3.5" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1" />
      <path d="M3 8C3 6.07 4.57 4.5 6.5 4.5H17.5C19.43 4.5 21 6.07 21 8V9.8H3V8Z" fill="#EF4444" />
      <rect x="7" y="2.5" width="2.2" height="3.8" rx="1.1" fill="#64748B" />
      <rect x="14.8" y="2.5" width="2.2" height="3.8" rx="1.1" fill="#64748B" />
      <circle cx="8" cy="13.5" r="1.2" fill="#94A3B8" />
      <circle cx="12" cy="13.5" r="1.2" fill="#94A3B8" />
      <circle cx="16" cy="13.5" r="1.2" fill="#EF4444" />
      <circle cx="8" cy="17.2" r="1.2" fill="#94A3B8" />
      <circle cx="12" cy="17.2" r="1.2" fill="#94A3B8" />
      <circle cx="16" cy="17.2" r="1.2" fill="#94A3B8" />
    </svg>
  )
}

export function IconFolder3D({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="folderBack" x1="2" y1="4" x2="22" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="folderFront" x1="2" y1="8" x2="22" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <path
        d="M2.5 6.8C2.5 5.53 3.53 4.5 4.8 4.5H9.2C9.9 4.5 10.56 4.82 11 5.36L12.1 6.7H19.2C20.47 6.7 21.5 7.73 21.5 9V17.5C21.5 18.77 20.47 19.8 19.2 19.8H4.8C3.53 19.8 2.5 18.77 2.5 17.5V6.8Z"
        fill="url(#folderBack)"
      />
      <rect x="2.5" y="8.2" width="19" height="11.6" rx="2.5" fill="url(#folderFront)" />
    </svg>
  )
}

export function IconUmbrella3D({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3V17.8C12 19.4 13.2 20.5 14.6 20.5C15.9 20.5 16.8 19.6 16.8 18.4" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M3 12.5C3.5 7.2 7.3 4 12 4C16.7 4 20.5 7.2 21 12.5H3Z" fill="#EC4899" />
      <path d="M7.2 12.5C7.6 7.5 9.6 4 12 4C14.4 4 16.4 7.5 16.8 12.5H7.2Z" fill="#38BDF8" />
      <path d="M10.2 12.5C10.5 7.8 11.2 4 12 4C12.8 4 13.5 7.8 13.8 12.5H10.2Z" fill="#FACC15" />
    </svg>
  )
}

export function IconGear3D({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="gearGrad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>
      <path
        d="M10.3 2.7C10.5 2.1 11.2 1.8 11.8 1.9L12.2 1.9C12.8 1.8 13.5 2.1 13.7 2.7L14.2 4.3C14.8 4.5 15.3 4.8 15.8 5.2L17.4 4.6C18 4.4 18.7 4.7 19 5.3L19.9 6.8C20.2 7.4 20 8.1 19.5 8.5L18.2 9.6C18.3 10.2 18.3 10.8 18.2 11.4L19.5 12.5C20 12.9 20.2 13.6 19.9 14.2L19 15.7C18.7 16.3 18 16.6 17.4 16.4L15.8 15.8C15.3 16.2 14.8 16.5 14.2 16.7L13.7 18.3C13.5 18.9 12.8 19.2 12.2 19.1H11.8C11.2 19.2 10.5 18.9 10.3 18.3L9.8 16.7C9.2 16.5 8.7 16.2 8.2 15.8L6.6 16.4C6 16.6 5.3 16.3 5 15.7L4.1 14.2C3.8 13.6 4 12.9 4.5 12.5L5.8 11.4C5.7 10.8 5.7 10.2 5.8 9.6L4.5 8.5C4 8.1 3.8 7.4 4.1 6.8L5 5.3C5.3 4.7 6 4.4 6.6 4.6L8.2 5.2C8.7 4.8 9.2 4.5 9.8 4.3L10.3 2.7Z"
        transform="translate(0 1.5)"
        fill="url(#gearGrad)"
      />
      <circle cx="12" cy="12" r="3.4" fill="#FFF1F2" />
    </svg>
  )
}

export function StatCheck3D({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="check3d" x1="4" y1="6" x2="24" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <path
        d="M5.2 14.8L10.8 20.4C11.5 21.1 12.7 21.1 13.4 20.4L23.5 9.6C24.2 8.9 24.2 7.7 23.5 7C22.8 6.3 21.6 6.3 20.9 7L12.1 16.4L7.8 12.1C7.1 11.4 5.9 11.4 5.2 12.1C4.5 12.8 4.5 14.1 5.2 14.8Z"
        fill="url(#check3d)"
      />
    </svg>
  )
}

export function StatClock3D({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="clockRing" x1="4" y1="5" x2="24" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <circle cx="8" cy="6.5" r="2.8" fill="#F59E0B" />
      <circle cx="20" cy="6.5" r="2.8" fill="#F59E0B" />
      <circle cx="14" cy="15" r="9.5" fill="url(#clockRing)" />
      <circle cx="14" cy="15" r="7" fill="#FFF7ED" />
      <path d="M14 10.5V15L17.2 16.8" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function StatFlame3D({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="flameOuter" x1="14" y1="3" x2="14" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="60%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <path
        d="M14.7 3.2C14.7 3.2 21.8 8.7 21.8 16.1C21.8 20.6 18.3 24.5 14 24.5C9.7 24.5 6.2 20.8 6.2 16.2C6.2 13.1 7.9 10.2 9.4 8.5C9.4 10.4 10.7 11.4 11.4 11.6C10.9 8.1 13.2 4.6 14.7 3.2Z"
        fill="url(#flameOuter)"
      />
      <path
        d="M14.2 13.2C14.2 13.2 17.5 15.8 17.5 19.2C17.5 21.3 15.9 23 14 23C12.1 23 10.5 21.3 10.5 19.2C10.5 16.8 12.6 14.6 14.2 13.2Z"
        fill="#FEF08A"
      />
    </svg>
  )
}

export function StatRocket3D({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="rocketBody" x1="8" y1="4" x2="22" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
      </defs>
      <path d="M8.5 19.5L5 23L6.5 17.5L8.5 19.5Z" fill="#FB923C" />
      <path d="M10.5 13L6.5 13.5L9.5 17.5L13 15.5L10.5 13Z" fill="#EF4444" />
      <path d="M15 17.5L14.5 21.5L10.5 18.5L12.5 15L15 17.5Z" fill="#EF4444" />
      <path
        d="M22.8 5.2C18.5 5.4 13.6 7.8 10.5 11.5L8.8 16.2L11.8 19.2L16.5 17.5C20.2 14.4 22.6 9.5 22.8 5.2Z"
        fill="url(#rocketBody)"
      />
      <circle cx="16.4" cy="11.6" r="2.2" fill="#E0F2FE" />
    </svg>
  )
}

// Soft-tinted circular icon badges used for tasks and picker options
export const TASK_BADGES = [
  { id: 'laptop', label: 'Work', Icon: Laptop, bg: '#EEF2FF', color: '#4F46E5', ring: '#E0E7FF' },
  { id: 'shopping', label: 'Shopping', Icon: ShoppingBag, bg: '#ECFEFF', color: '#0891B2', ring: '#CFFAFE' },
  { id: 'receipt', label: 'Bills', Icon: Receipt, bg: '#FEF2F2', color: '#E11D48', ring: '#FFE4E6' },
  { id: 'heart', label: 'Health', Icon: HeartPulse, bg: '#FDF2F8', color: '#DB2777', ring: '#FCE7F3' },
  { id: 'home', label: 'Home', Icon: Home, bg: '#FFF7ED', color: '#EA580C', ring: '#FFEDD5' },
  { id: 'coffee', label: 'Routine', Icon: Coffee, bg: '#FEFCE8', color: '#CA8A04', ring: '#FEF9C3' },
  { id: 'book', label: 'Study', Icon: BookOpen, bg: '#F0FDF4', color: '#16A34A', ring: '#DCFCE7' },
  { id: 'sparkles', label: 'Personal', Icon: Sparkles, bg: '#F5F3FF', color: '#7C3AED', ring: '#EDE9FE' },
]

const LEGACY_BADGE_MAP = {
  sunset: 'laptop',
  aqua: 'shopping',
  crimson: 'receipt',
  rose: 'heart',
  emerald: 'coffee',
}

export function inferTaskBadge(title = '') {
  const t = title.toLowerCase()
  if (/(buy|grocer|shop|market|milk|pharmacy|refill|order)/.test(t)) return 'shopping'
  if (/(bill|pay|rent|tax|invoice|bank|utility|transfer)/.test(t)) return 'receipt'
  if (/(gym|run|walk|workout|dentist|doctor|med|health|yoga)/.test(t)) return 'heart'
  if (/(clean|laundry|cook|meal|house|home|dishes|trash)/.test(t)) return 'home'
  if (/(read|book|study|learn|course|notes|write)/.test(t)) return 'book'
  if (/(coffee|morning|routine|hydrate|sleep|meditate)/.test(t)) return 'coffee'
  if (/(work|email|inbox|meeting|deck|report|code|client|review)/.test(t)) return 'laptop'
  return 'sparkles'
}

export function ProjectOrb({ variant = 'sparkles', size = 38 }) {
  const resolvedId = LEGACY_BADGE_MAP[variant] || variant
  const badge = TASK_BADGES.find((b) => b.id === resolvedId) || TASK_BADGES[7]
  const { Icon, bg, color, ring } = badge
  const iconSize = Math.max(14, Math.round(size * 0.48))

  return (
    <div
      className="task-badge-icon"
      style={{
        width: size,
        height: size,
        backgroundColor: bg,
        color,
        borderColor: ring,
      }}
      aria-hidden="true"
    >
      <Icon size={iconSize} strokeWidth={2} />
    </div>
  )
}
