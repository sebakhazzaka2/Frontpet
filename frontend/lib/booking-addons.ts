import type { Porte, ServiceOfferingDetail } from '@/lib/api/services'

// Adicionais gratuitos (ex.: "Banho Antisséptico" a R$ 0): siguen siendo tipo
// ADDON con price 0, no hay un tipo nuevo. Este helper centraliza cómo se
// detectan, rotulan y ordenan para que wizard, admin y /servicos coincidan.
export const FREE_ADDON_LABEL = 'Opcional · sem custo'

// Con `porte`, mira solo esa fila de precio; sin porte (p. ej. /servicos, que
// no elige porte), es gratuito solo si TODAS las filas valen 0. Sin filas de
// precio no se considera gratuito (dato incompleto, no "sem custo").
export function isFreeAddon(service: ServiceOfferingDetail, porte?: Porte): boolean {
  const rows = porte ? service.pricing.filter((p) => p.size === porte) : service.pricing
  return rows.length > 0 && rows.every((p) => p.price === 0)
}

// Gratuitos primero, después alfabético pt-BR por nombre. No muta el input.
export function sortAddons(
  addons: ServiceOfferingDetail[],
  porte?: Porte,
): ServiceOfferingDetail[] {
  return [...addons].sort((a, b) => {
    const freeA = isFreeAddon(a, porte)
    const freeB = isFreeAddon(b, porte)
    if (freeA !== freeB) return freeA ? -1 : 1
    return a.nome.localeCompare(b.nome, 'pt-BR')
  })
}
