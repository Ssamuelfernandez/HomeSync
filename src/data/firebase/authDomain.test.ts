import { describe, expect, it } from 'vitest'
import { authDomainFor } from './app'

describe('authDomainFor', () => {
  it('usa el dominio de la app cuando se sirve desde Firebase Hosting', () => {
    expect(authDomainFor('casa.firebaseapp.com', 'casa.web.app')).toBe('casa.web.app')
    expect(authDomainFor('casa.firebaseapp.com', 'casa.firebaseapp.com')).toBe('casa.firebaseapp.com')
  })
  it('mantiene el configurado en local u otros dominios', () => {
    expect(authDomainFor('casa.firebaseapp.com', 'localhost:5173')).toBe('casa.firebaseapp.com')
    expect(authDomainFor('casa.firebaseapp.com', 'mi-dominio.es')).toBe('casa.firebaseapp.com')
  })
})
