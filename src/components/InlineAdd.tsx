import type { LucideIcon } from 'lucide-react'
import { useRef, useState } from 'react'

/** Campo en píldora para añadir sin abrir nada: escribir y enviar. El foco se queda para seguir apuntando. */
export function InlineAdd({
  placeholder,
  label,
  submitLabel,
  maxLength,
  Icon,
  onAdd,
}: {
  placeholder: string
  label: string
  submitLabel: string
  maxLength: number
  Icon: LucideIcon
  onAdd: (text: string) => void
}) {
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const ready = text.trim() !== ''
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!ready) return
        onAdd(text.trim())
        setText('')
        input.current?.focus()
      }}
      className="flex h-14 items-center gap-2 rounded-full bg-white pr-1.5 pl-[1.125rem] shadow-soft"
    >
      <input
        ref={input}
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] placeholder:text-muted"
        placeholder={placeholder}
        value={text}
        maxLength={maxLength}
        onChange={(e) => setText(e.target.value)}
        enterKeyHint="done"
        aria-label={label}
      />
      <button
        type="submit"
        disabled={!ready}
        aria-label={submitLabel}
        className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors ${ready ? 'bg-sage text-white' : 'bg-sage-100 text-sage'}`}
      >
        <Icon size={21} strokeWidth={2.3} />
      </button>
    </form>
  )
}
