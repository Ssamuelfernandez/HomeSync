import { ArrowUp, Search, StickyNote, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Fab } from '../components/Fab'
import { ListsTabs } from '../components/ListsTabs'
import { NoteCard, NoteGrid } from '../components/NoteCard'
import { NoteEditor } from '../components/NoteEditor'
import { ScopeToggle } from '../components/ScopeToggle'
import { EmptyState, Spinner } from '../components/ui'
import type { Note } from '../data/types'
import { matchesQuery, NOTE_MAX, notesInScope, sortNotes } from '../logic/notes'
import { useActiveHousehold, useScope } from '../state/app'
import { useNotes } from '../state/content'
import { useNoteActions } from '../state/noteActions'
import { Screen } from './AppLayout'

/** Con más notas que esto, aparece el buscador. */
const SEARCH_FROM = 6

export function NotesScreen() {
  const all = useNotes()
  const { me, members } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const actions = useNoteActions()
  const [quick, setQuick] = useState('')
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Note | null>(null)
  const personal = scope === 'personal' && showToggle

  const inScope = useMemo(() => sortNotes(notesInScope(all ?? [], scope, me.uid, showToggle)), [all, scope, me.uid, showToggle])
  const visible = inScope.filter((n) => matchesQuery(n, query))
  const pinned = visible.filter((n) => n.pinned)
  const others = visible.filter((n) => !n.pinned)
  const showAuthor = members.length > 1

  const addQuick = (e: React.FormEvent) => {
    e.preventDefault()
    const text = quick.trim()
    if (!text) return
    actions.save({ text, scope: personal ? 'personal' : 'household', pinned: false, color: 'plain' })
    setQuick('')
  }

  const card = (n: Note) => (
    <NoteCard key={n.id} note={n} members={members} showAuthor={showAuthor} onOpen={() => setEditing(n)} onTogglePin={() => actions.togglePin(n)} />
  )

  return (
    <Screen>
      <header className="pt-4">
        <h1 className="text-[28px] font-semibold tracking-tight">Listas</h1>
        <p className="text-[14px] text-muted">{personal ? 'Tus notas personales' : 'Notas rápidas de casa'}</p>
      </header>

      <div className="mt-4 flex justify-center">
        <ListsTabs />
      </div>
      <div className="mt-3 flex justify-center">
        <ScopeToggle />
      </div>

      {/* Apuntar sin abrir nada: escribir y enviar. */}
      <form onSubmit={addQuick} className="mt-5 flex items-center gap-2 rounded-full bg-white py-1.5 pr-1.5 pl-4 shadow-soft">
        <input
          className="h-10 min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-muted/70 focus:outline-none"
          placeholder={personal ? 'Apunta algo solo para ti…' : 'Apunta algo para casa…'}
          value={quick}
          maxLength={NOTE_MAX}
          onChange={(e) => setQuick(e.target.value)}
          aria-label="Nota rápida"
        />
        <button
          type="submit"
          disabled={!quick.trim()}
          aria-label="Guardar nota"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white transition-opacity disabled:opacity-25"
        >
          <ArrowUp size={19} strokeWidth={2.2} />
        </button>
      </form>

      {inScope.length > SEARCH_FROM && (
        <div className="mt-3 flex items-center gap-2 rounded-full bg-white/60 px-4">
          <Search size={16} className="shrink-0 text-muted" />
          <input
            className="h-10 min-w-0 flex-1 bg-transparent text-[14px] placeholder:text-muted/70 focus:outline-none"
            placeholder="Buscar en las notas"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar en las notas"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="Borrar búsqueda" className="text-muted">
              <X size={16} />
            </button>
          )}
        </div>
      )}

      <div className="mt-5">
        {all === undefined ? (
          <div className="mt-10 flex justify-center text-sage">
            <Spinner />
          </div>
        ) : inScope.length === 0 ? (
          <EmptyState
            icon={<StickyNote size={20} />}
            title="Sin notas todavía"
            text={personal ? 'Lo que apuntes aquí solo lo ves tú.' : 'El código del portal, el teléfono del casero, lo que hay que recordar…'}
          />
        ) : visible.length === 0 ? (
          <p className="mt-6 text-center text-[14px] text-muted">Ninguna nota con «{query.trim()}».</p>
        ) : (
          <>
            {pinned.length > 0 && (
              <>
                <p className="mb-2 px-1 text-[13px] font-medium text-muted">Fijadas</p>
                <NoteGrid>{pinned.map(card)}</NoteGrid>
              </>
            )}
            {others.length > 0 && (
              <>
                {pinned.length > 0 && <p className="mt-3 mb-2 px-1 text-[13px] font-medium text-muted">Otras</p>}
                <NoteGrid>{others.map(card)}</NoteGrid>
              </>
            )}
          </>
        )}
      </div>

      <Fab onClick={() => setCreating(true)} label="Nueva nota" />

      <NoteEditor
        open={creating || !!editing}
        onClose={() => {
          setCreating(false)
          setEditing(null)
        }}
        note={editing}
        defaults={{ scope: personal ? 'personal' : 'household' }}
        showScope={showToggle}
        me={me.uid}
        onSave={(input) => actions.save(input, editing)}
        onDelete={editing ? () => actions.remove(editing) : undefined}
      />
    </Screen>
  )
}
