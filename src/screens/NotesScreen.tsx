import { ArrowUp, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ListTabs, PageHeader } from '../components/Headers'
import { InlineAdd } from '../components/InlineAdd'
import { NoteCard, NoteGrid } from '../components/NoteCard'
import { EmptyState, Loading, SectionTitle } from '../components/ui'
import type { Note } from '../data/types'
import { matchesQuery, NOTE_MAX, notesInScope, sortNotes } from '../logic/notes'
import { useActiveHousehold, useScope } from '../state/app'
import { useNotes } from '../state/content'
import { useEditors } from '../state/editors'
import { useNoteActions } from '../state/noteActions'
import { Screen } from './AppLayout'

/** Con más notas que esto, aparece el buscador. */
const SEARCH_FROM = 6

export function NotesScreen() {
  const all = useNotes()
  const { me, members } = useActiveHousehold()
  const { scope, showToggle } = useScope()
  const actions = useNoteActions()
  const { open } = useEditors()
  const [query, setQuery] = useState('')

  const inScope = useMemo(() => sortNotes(notesInScope(all ?? [], scope, me.uid, showToggle)), [all, scope, me.uid, showToggle])
  const visible = inScope.filter((n) => matchesQuery(n, query))
  const pinned = visible.filter((n) => n.pinned)
  const others = visible.filter((n) => !n.pinned)

  const card = (note: Note) => (
    <NoteCard
      key={note.id}
      note={note}
      members={members}
      showAuthor={members.length > 1}
      onOpen={() => open({ kind: 'note', note })}
      onTogglePin={() => actions.togglePin(note)}
    />
  )

  return (
    <Screen>
      <PageHeader>
        <ListTabs />
      </PageHeader>

      <div className="mt-4">
        <InlineAdd
          placeholder={scope === 'personal' ? 'Apunta algo solo para ti' : 'Apunta algo rápido'}
          label="Nota rápida"
          submitLabel="Guardar nota"
          maxLength={NOTE_MAX}
          Icon={ArrowUp}
          onAdd={(text) => actions.save({ text, scope, pinned: false, color: 'plain' })}
        />
      </div>

      {inScope.length > SEARCH_FROM && (
        <div className="mt-2.5 flex items-center gap-2 rounded-full bg-track pr-1 pl-4">
          <Search size={17} className="shrink-0 text-soft" />
          <input
            className="h-11 min-w-0 flex-1 bg-transparent text-[16px] placeholder:text-soft"
            placeholder="Buscar en las notas"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar en las notas"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="Borrar búsqueda" className="grid size-11 place-items-center text-soft">
              <X size={17} />
            </button>
          )}
        </div>
      )}

      {all === undefined ? (
        <Loading />
      ) : inScope.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            kind="note"
            title="Sin notas todavía"
            text={scope === 'personal' ? 'Lo que apuntes aquí solo lo ves tú.' : 'El código del portal, el teléfono del casero, lo que hay que recordar…'}
          />
        </div>
      ) : visible.length === 0 ? (
        <p className="mt-8 text-center text-[15px] text-muted">Ninguna nota con «{query.trim()}».</p>
      ) : (
        <>
          {pinned.length > 0 && (
            <>
              <SectionTitle>Fijadas</SectionTitle>
              <NoteGrid>{pinned.map(card)}</NoteGrid>
            </>
          )}
          {others.length > 0 && (
            <>
              {pinned.length > 0 ? <SectionTitle>Las demás</SectionTitle> : <div className="h-4" />}
              <NoteGrid>{others.map(card)}</NoteGrid>
            </>
          )}
        </>
      )}
    </Screen>
  )
}
