import { type Kind, KINDS } from './kinds'

/** Icono de una clase de cosa sobre su pastel. */
export function KindTile({ kind, size = 38 }: { kind: Kind; size?: number }) {
  const { Icon, tone } = KINDS[kind]
  return (
    <span className={`grid shrink-0 place-items-center ${tone}`} style={{ width: size, height: size, borderRadius: size * 0.32 }}>
      <Icon size={size / 2} strokeWidth={2} />
    </span>
  )
}
