import type { Member } from '../data/types'
import { initialsOf } from '../logic/members'

export function Avatar({ member, size = 40 }: { member: Pick<Member, 'avatar' | 'color' | 'displayName'>; size?: number }) {
  const { avatar, color, displayName } = member
  const style = { width: size, height: size, backgroundColor: color, fontSize: size * 0.38 }
  if (avatar.kind === 'photo') {
    return (
      <img
        src={avatar.value}
        alt={displayName}
        referrerPolicy="no-referrer"
        className="shrink-0 rounded-full object-cover ring-2"
        style={{ ...style, ['--tw-ring-color' as string]: color }}
      />
    )
  }
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full font-semibold text-ink/80"
      style={style}
      aria-label={displayName}
    >
      {avatar.kind === 'emoji' ? <span style={{ fontSize: size * 0.5 }}>{avatar.value}</span> : avatar.value || initialsOf(displayName)}
    </span>
  )
}
