import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProductList } from './product-list'

// El diálogo de alta/edición es pesado y no interviene en el interruptor.
vi.mock('@/components/admin/product-form-dialog', () => ({ ProductFormDialog: () => null }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const listAdminProducts = vi.fn()
const setProductActive = vi.fn()
vi.mock('@/lib/api/admin-products', () => ({
  listAdminProducts: (...args: unknown[]) => listAdminProducts(...args),
  setProductActive: (...args: unknown[]) => setProductActive(...args),
  getProductForEdit: vi.fn(),
}))

const ACTIVO = {
  publicId: '0190a1b2-0000-7000-8000-000000000001',
  slug: 'zz-test-racao-a',
  nome: 'ZZ-TEST Ração A',
  mainImageUrl: null,
  price: 50,
  priceOriginal: null,
  brandNome: null,
  hasVariants: false,
  active: true,
}
const INATIVO = {
  ...ACTIVO,
  publicId: '0190a1b2-0000-7000-8000-000000000002',
  nome: 'ZZ-TEST Ração B',
  active: false,
}

beforeEach(() => {
  vi.clearAllMocks()
  setProductActive.mockResolvedValue(undefined)
})

describe('<ProductList> — interruptor ativo/inativo', () => {
  it('desactiva un producto activo con PUT active=false', async () => {
    listAdminProducts.mockResolvedValue({ items: [ACTIVO] })
    render(<ProductList categories={[]} species={[]} />)

    const toggle = await screen.findByRole('switch', { name: 'Ocultar do catálogo' })
    expect(toggle).toBeChecked()
    await userEvent.click(toggle)

    await waitFor(() => expect(setProductActive).toHaveBeenCalledWith(ACTIVO.publicId, false))
  })

  it('reactiva un producto inactivo con PUT active=true', async () => {
    listAdminProducts.mockResolvedValue({ items: [INATIVO] })
    render(<ProductList categories={[]} species={[]} />)

    const toggle = await screen.findByRole('switch', { name: 'Mostrar no catálogo' })
    expect(toggle).not.toBeChecked()
    await userEvent.click(toggle)

    await waitFor(() => expect(setProductActive).toHaveBeenCalledWith(INATIVO.publicId, true))
  })
})
