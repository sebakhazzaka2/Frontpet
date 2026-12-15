import { describe, it, expect } from 'vitest'
import type { OrderDetail } from '@/lib/api/orders'
import { buildCustomerOrderMessage, buildOrderMessage } from '@/lib/whatsapp/templates'

const baseOrder: OrderDetail = {
  publicId: '0192f3a4-b5c6-7d8e-9f01-234567890abc',
  status: 'PENDING',
  clienteNome: 'Maria Silva',
  clienteTelefone: '5555900000001',
  formaPagamento: 'PIX',
  freteMode: 'GRATIS',
  modalidade: 'ENTREGA',
  enderecoEntrega: 'Rua das Flores, 123',
  horarioEntrega: '15h',
  subtotal: 100,
  items: [
    {
      productPublicId: '0192f3a4-0000-7000-8000-000000000001',
      nomeSnapshot: 'Ração Golden 10kg',
      unitPriceSnapshot: 50,
      quantidade: 2,
    },
  ],
  createdAt: '2026-11-18T12:00:00Z',
}

const retirada: OrderDetail = {
  ...baseOrder,
  modalidade: 'RETIRADA',
  enderecoEntrega: 'Retirada na loja',
  horarioEntrega: undefined,
  formaPagamento: 'DINHEIRO',
}

describe('buildCustomerOrderMessage', () => {
  it('entrega: incluye endereço e forma de pagamento, sin hablar de frete', () => {
    const msg = buildCustomerOrderMessage(baseOrder)
    expect(msg).toContain('Endereço: Rua das Flores, 123')
    expect(msg).toContain('Forma de pagamento: PIX')
    expect(msg).toContain('Horário preferido: 15h')
    expect(msg).toContain('Pedido #0192F3A4')
    expect(msg.toLowerCase()).not.toMatch(/frete|grátis|combinar/)
  })

  it('retirada sin horario: sin endereço, sin Horário y sin renglones vacíos dobles', () => {
    const msg = buildCustomerOrderMessage(retirada)
    expect(msg).not.toContain('Endereço')
    expect(msg).not.toContain('Horário')
    expect(msg).toContain('Forma de pagamento: Dinheiro')
    expect(msg).not.toContain('\n\n\n')
  })
})

describe('buildOrderMessage (tienda -> cliente)', () => {
  it('PENDING incluye forma de pagamento y no menciona valor do frete', () => {
    const msg = buildOrderMessage(baseOrder)
    expect(msg).toContain('Forma de pagamento: PIX')
    expect(msg).not.toContain('valor do frete')
    expect(msg.toLowerCase()).not.toContain('combinar o valor')
  })

  it('CONFIRMED entrega muestra Grátis aunque freteMode sea A_COMBINAR', () => {
    const msg = buildOrderMessage({ ...baseOrder, status: 'CONFIRMED', freteMode: 'A_COMBINAR' })
    expect(msg).toContain('Grátis')
    expect(msg).toContain('Forma de pagamento: PIX')
    expect(msg).not.toContain('A combinar')
  })

  it('CONFIRMED retirada no tiene línea de frete', () => {
    const msg = buildOrderMessage({ ...retirada, status: 'CONFIRMED' })
    expect(msg).not.toContain('Frete')
    expect(msg).not.toContain('Grátis')
  })
})
