import { apiFetch } from './client'

// Espejo de AppointmentCounts (backend/.../booking/dto/AppointmentCounts.java).
export interface AppointmentCounts {
  hoje: number
  proximos7Dias: number
  aguardandoConfirmacao: number
}

// Espejo de ProductCounts (backend/.../catalog/dto/ProductCounts.java).
export interface ProductCounts {
  ativos: number
}

// Espejo de AdminDashboardSummary — mini-dashboard operacional (CLAUDE.md §6/§7:
// só conteos, sem métricas analíticas).
export interface AdminDashboardSummary {
  pedidosPendentes: number
  turnos: AppointmentCounts
  produtos: ProductCounts
}

export async function getAdminDashboardSummary() {
  const response = await apiFetch<AdminDashboardSummary>('/admin/dashboard')
  if (!response) {
    throw new Error('GET /admin/dashboard no debería devolver 404')
  }
  return response
}
