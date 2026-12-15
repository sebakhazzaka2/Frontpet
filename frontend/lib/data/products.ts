// Espejo del DTO real ProductSummary (backend/src/main/java/com/frontpet/catalog/dto/
// ProductSummary.java, tarea 3.3 ✅) — mismos nombres de campo, para que el swap de
// fuente (estática → API real) no requiera tocar <ProductCard> (CLAUDE.md §5).
//
// Sin `avaliacao`/rating a propósito: ProductSummary no tiene ese campo — no existe
// tabla de reviews en MVP1 (ADR 013, CLAUDE.md §7). Decidido 2026-07-26.
//
// Sin `maisVendido`: decidido 2026-07-27 (issue #16) — no hay pedidos reales todavía
// (orders recién existe con la tarea 4.8), mostrar un "más vendido" inventado sería
// mentir en la pantalla. El "top productos" real queda para el dashboard admin (7.3).
//
// `publicId` opcional (issue #29, Bloque A): agregado a ProductSummary.java para que
// <AddToCartButton> sepa qué producto agregar. Es opcional: sin publicId,
// <ProductCard> no ofrece "Adicionar à sacola" y mantiene el CTA de WhatsApp, sin
// inventar un id que no existe en el catálogo real.
export interface Product {
  publicId?: string
  slug: string
  nome: string
  mainImageUrl?: string
  price: number
  priceOriginal?: number
  brandNome?: string
  hasVariants?: boolean
}

export const PRODUCT_CATEGORIES = [
  'Rações',
  'Acessórios',
  'Higiene',
  'Petiscos',
  'Conforto',
  'Brinquedos',
  'Outros',
] as const

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

