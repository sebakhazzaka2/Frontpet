import { describe, expect, it } from 'vitest'
import type { Porte, ServiceOfferingDetail } from '@/lib/api/services'
import { FREE_ADDON_LABEL, isFreeAddon, sortAddons } from './booking-addons'

function addon(id: number, nome: string, prices: Record<Porte, number>): ServiceOfferingDetail {
  return {
    id,
    type: 'ADDON',
    nome,
    descricao: '',
    active: true,
    pricing: (Object.keys(prices) as Porte[]).map((size) => ({
      size,
      price: prices[size],
      durationMinutes: 10,
    })),
  }
}

const FREE = { P: 0, M: 0, G: 0, GG: 0 }
const PAID = { P: 10, M: 12, G: 15, GG: 20 }

describe('isFreeAddon', () => {
  it('es gratuito cuando todas las filas valen 0', () => {
    expect(isFreeAddon(addon(1, 'A', FREE))).toBe(true)
  })

  it('sin porte, una sola fila paga lo vuelve no gratuito', () => {
    expect(isFreeAddon(addon(1, 'A', { ...FREE, GG: 5 }))).toBe(false)
  })

  it('con porte, mira solo esa fila', () => {
    const service = addon(1, 'A', { ...FREE, GG: 5 })
    expect(isFreeAddon(service, 'M')).toBe(true)
    expect(isFreeAddon(service, 'GG')).toBe(false)
  })

  it('sin filas de precio no es gratuito', () => {
    expect(isFreeAddon({ ...addon(1, 'A', FREE), pricing: [] })).toBe(false)
  })

  it('expone el rótulo', () => {
    expect(FREE_ADDON_LABEL).toBe('Opcional · sem custo')
  })
})

describe('sortAddons', () => {
  it('gratuitos primero y luego alfabético pt-BR', () => {
    const sorted = sortAddons([
      addon(1, 'Zebra', PAID),
      addon(2, 'Écran', PAID),
      addon(3, 'Banho Antisséptico', FREE),
      addon(4, 'Ambiente', PAID),
    ])
    expect(sorted.map((s) => s.nome)).toEqual(['Banho Antisséptico', 'Ambiente', 'Écran', 'Zebra'])
  })

  it('no muta el arreglo original', () => {
    const input = [addon(1, 'B', PAID), addon(2, 'A', FREE)]
    sortAddons(input)
    expect(input.map((s) => s.id)).toEqual([1, 2])
  })
})
