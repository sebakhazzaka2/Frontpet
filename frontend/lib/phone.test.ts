import { describe, expect, it } from 'vitest'
import { buildWhatsAppLinkTo } from '@/lib/data/site'
import { normalizePhone } from './phone'

describe('normalizePhone', () => {
  it.each([
    ['+598 99 123 456', '59899123456'],
    ['+598 099 123 456', '59899123456'],
    ['+59899123456', '59899123456'],
    ['099 123 456', '59899123456'],
    ['59899123456', '59899123456'],
    ['+55 55 99123-4567', '5555991234567'],
    ['+55 055 99123-4567', '5555991234567'],
    ['+55 55 3242-1234', '555532421234'],
    ['(55) 99123-4567', '5555991234567'],
    ['(51) 99999-8888', '5551999998888'],
    ['5551999998888', '5551999998888'],
    ['(55) 90000-0001', '5555900000001'],
  ])('%s -> %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected)
  })

  it.each(['12345', '99123456', '+598 12345', '+598 24 123 456', '+55 12345', '+54 9 11 2345 6789'])(
    '%s es inválido',
    (input) => {
      expect(normalizePhone(input)).toBeNull()
    },
  )
})

describe('buildWhatsAppLinkTo', () => {
  it('arma el link de un celular uruguayo sin anteponer 55', () => {
    expect(buildWhatsAppLinkTo('+598 99123456', 'Olá')).toBe('https://wa.me/59899123456?text=Ol%C3%A1')
  })

  it('cae en la heurística vieja con un valor guardado que no valida', () => {
    expect(buildWhatsAppLinkTo('99123456', 'x')).toBe('https://wa.me/5599123456?text=x')
  })
})
