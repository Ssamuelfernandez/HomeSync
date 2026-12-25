import type { Member } from '../data/types'
import { initialsOf } from '../logic/members'

type Person = Pick<Member, 'avatar' | 'color' | 'displayName'>

export function Avatar({ member, size = 40 }: { member: Person; size?: number }) {
  const { avatar, color, displayName } = member
  const style = { width: size, height: size, backgroundColor: color, fontSize: size * 0.38 }
  if (avatar.kind === 'photo') {
    return (
      <img src={avatar.value} alt={displayName} referrerPolicy="no-referrer" className="shrink-0 rounded-full object-cover" style={style} />
    )
  }
  return (
    <span role="img" aria-label={displayName} className="grid shrink-0 place-items-center rounded-full font-semibold text-ink/90" style={style}>
      {avatar.kind === 'emoji' ? <span style={{ fontSize: size * 0.5 }}>{avatar.value}</span> : avatar.value || initialsOf(displayName)}
    </span>
  )
}

/** Varias personas, una encima de otra. Si no caben, "+2". */
export function AvatarStack({ members, size = 28, max = 3, ring = 'ring-white' }: { members: (Person & { uid: string })[]; size?: number; max?: number; ring?: string }) {
  const shown = members.length > max ? members.slice(0, max - 1) : members
  const rest = members.length - shown.length
  return (
    <span className="flex shrink-0 -space-x-1">
      {shown.map((m) => (
        <span key={m.uid} className={`rounded-full ring-2 ${ring}`}>
          <Avatar member={m} size={size} />
        </span>
      ))}
      {rest > 0 && (
        <span
          className={`grid place-items-center rounded-full bg-track font-semibold text-soft ring-2 ${ring}`}
          style={{ width: size, height: size, fontSize: size * 0.4 }}
        >
          +{rest}
        </span>
      )}
    </span>
  )
}
