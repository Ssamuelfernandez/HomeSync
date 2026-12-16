import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { DataBackend } from '../data'
import type { AppUser, Household, Member, Scope } from '../data/types'

/* ---------- Backend ---------- */

const BackendContext = createContext<DataBackend | null>(null)

export function BackendProvider({ backend, children }: { backend: DataBackend; children: ReactNode }) {
  return <BackendContext.Provider value={backend}>{children}</BackendContext.Provider>
}

export function useBackend(): DataBackend {
  const b = useContext(BackendContext)
  if (!b) throw new Error('useBackend fuera de BackendProvider')
  return b
}

/* ---------- Sesión ---------- */

/** undefined = cargando, null = sin sesión. */
const SessionContext = createContext<AppUser | null | undefined>(undefined)

export function SessionProvider({ children }: { children: ReactNode }) {
  const { auth } = useBackend()
  const [user, setUser] = useState<AppUser | null | undefined>(undefined)
  useEffect(() => auth.onUserChanged(setUser), [auth])
  return <SessionContext.Provider value={user}>{children}</SessionContext.Provider>
}

export function useSession() {
  return useContext(SessionContext)
}

export function useUser(): AppUser {
  const u = useSession()
  if (!u) throw new Error('useUser sin sesión')
  return u
}

/* ---------- Hogar ---------- */

interface HouseholdState {
  /** undefined = cargando, null = sin hogar. */
  householdId: string | null | undefined
  household: Household | null
  members: Member[]
  me: Member | null
  isAdmin: boolean
}

const HouseholdContext = createContext<HouseholdState>({
  householdId: undefined,
  household: null,
  members: [],
  me: null,
  isAdmin: false,
})

export function HouseholdProvider({ children }: { children: ReactNode }) {
  const { households } = useBackend()
  const user = useSession()
  // Cada valor guarda a qué usuario u hogar pertenece, para no mezclar datos al cambiar.
  const [userHousehold, setUserHousehold] = useState<{ uid: string; value: string | null }>()
  const [householdDoc, setHouseholdDoc] = useState<{ id: string; value: Household | null }>()
  const [memberList, setMemberList] = useState<{ id: string; value: Member[] }>()

  useEffect(() => {
    if (!user) return
    return households.watchUserHousehold(user.uid, (value) => setUserHousehold({ uid: user.uid, value }))
  }, [households, user])

  const householdId: string | null | undefined =
    user === null ? null : user && userHousehold?.uid === user.uid ? userHousehold.value : undefined

  useEffect(() => {
    if (!householdId) return
    const offH = households.watchHousehold(householdId, (value) => setHouseholdDoc({ id: householdId, value }))
    const offM = households.watchMembers(householdId, (value) => setMemberList({ id: householdId, value }))
    return () => {
      offH()
      offM()
    }
  }, [households, householdId])

  const household = householdId && householdDoc?.id === householdId ? householdDoc.value : undefined
  const members = useMemo(
    () => (householdId && memberList?.id === householdId ? memberList.value : []),
    [householdId, memberList],
  )

  // Si me han sacado del hogar (o ya no existe), vuelvo a la pantalla de empezar.
  const membersLoaded = Boolean(householdId) && memberList?.id === householdId
  const removed =
    household === null || (Boolean(household) && membersLoaded && !members.some((m) => m.uid === user?.uid))
  useEffect(() => {
    if (user && householdId && removed) {
      void households.clearUserHousehold(user.uid)
    }
  }, [households, user, householdId, removed])

  const value = useMemo<HouseholdState>(() => {
    const me = members.find((m) => m.uid === user?.uid) ?? null
    const loading = householdId === undefined || (householdId !== null && (!household || !me))
    return {
      householdId: loading ? undefined : householdId,
      household: household ?? null,
      members,
      me,
      isAdmin: me?.role === 'admin',
    }
  }, [householdId, household, members, user])

  return <HouseholdContext.Provider value={value}>{children}</HouseholdContext.Provider>
}

export function useHousehold() {
  return useContext(HouseholdContext)
}

/** Versión para pantallas que solo existen dentro de un hogar. */
export function useActiveHousehold() {
  const h = useHousehold()
  if (!h.household || !h.me) throw new Error('useActiveHousehold sin hogar')
  return { ...h, household: h.household, me: h.me }
}

/* ---------- Selector Hogar · Mío ---------- */

const SCOPE_KEY = 'homesync-scope'

interface ScopeState {
  scope: Scope
  setScope: (s: Scope) => void
  /** Con una sola persona en el hogar no tiene sentido el selector. */
  showToggle: boolean
}

const ScopeContext = createContext<ScopeState>({ scope: 'household', setScope: () => {}, showToggle: false })

export function ScopeProvider({ children }: { children: ReactNode }) {
  const { members } = useHousehold()
  const [stored, setStored] = useState<Scope>(() =>
    localStorage.getItem(SCOPE_KEY) === 'personal' ? 'personal' : 'household',
  )
  const showToggle = members.length > 1
  const value = useMemo<ScopeState>(
    () => ({
      // Si vives solo, todo se trata como "del hogar" (que eres tú).
      scope: showToggle ? stored : 'household',
      setScope: (s) => {
        localStorage.setItem(SCOPE_KEY, s)
        setStored(s)
      },
      showToggle,
    }),
    [stored, showToggle],
  )
  return <ScopeContext.Provider value={value}>{children}</ScopeContext.Provider>
}

export function useScope() {
  return useContext(ScopeContext)
}

/* ---------- Conexión ---------- */

export function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}
