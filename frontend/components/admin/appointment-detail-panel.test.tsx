import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AppointmentDetailPanel } from './appointment-detail-panel'
import type { AdminAppointmentDetail } from '@/lib/api/admin-appointments'

const BASE: AdminAppointmentDetail = {
  publicId: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  status: 'PENDING',
  startAt: '2026-12-02T13:00:00Z',
  endAt: '2026-12-02T14:00:00Z',
  clienteNome: 'Maria Silva',
  clienteTelefone: '(55) 99123-4567',
  petNome: 'Rex',
  petRaca: null,
  observacoes: null,
  baseServiceNome: 'Banho',
  addonsNomes: [],
  totalPriceSnapshot: 59,
  totalDurationMinutes: 60,
  tempoExtra: false,
}

function renderPanel(appointment: AdminAppointmentDetail) {
  return render(
    <AppointmentDetailPanel
      appointment={appointment}
      onStatusChange={vi.fn()}
      onTempoExtraChange={vi.fn()}
      updatingStatus={false}
      updatingTempoExtra={false}
    />
  )
}

describe('AppointmentDetailPanel — raça e observações', () => {
  it('mostra a raça ao lado do nome e as observações quando existem', () => {
    renderPanel({ ...BASE, petRaca: 'Poodle', observacoes: 'Pet nervoso\nNão gosta do secador' })
    expect(screen.getByText(/Rex/)).toHaveTextContent('Rex · Poodle')
    expect(screen.getByText('Observações')).toBeInTheDocument()
    expect(screen.getByText(/Pet nervoso/)).toHaveTextContent('Não gosta do secador')
  })

  it('não renderiza raça nem bloco de observações quando faltam ou estão em branco', () => {
    renderPanel({ ...BASE, petRaca: undefined, observacoes: '   ' })
    expect(screen.getByText('Rex')).toBeInTheDocument()
    expect(screen.queryByText('Observações')).not.toBeInTheDocument()
    expect(screen.queryByText(/·\s*$/)).not.toBeInTheDocument()
  })
})
