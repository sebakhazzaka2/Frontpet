'use client'

import { useState } from 'react'
import { WhatsAppIcon } from '@/components/shared/whatsapp-icon'
import { AddToCartButton } from '@/components/public/add-to-cart-button'
import { QuantityStepper } from '@/components/public/quantity-stepper'
import { buildWhatsAppLink } from '@/lib/data/site'
import { formatPrice } from '@/lib/utils'

interface SimpleProductActionsProps {
  productPublicId: string
  productSlug: string
  productNome: string
  productImageUrl?: string
  price: number
}

// Tarea 4.5 (issue #29): contraparte de <ProductVariantPicker> para productos
// SIN variantes — extraído a Client Component por el mismo motivo (el estado
// de cantidad vive en memoria, no en la URL). `product-detail.tsx` sigue
// siendo Server Component: solo esta franja de interactividad baja al cliente.
//
// Sin control de stock (ROADMAP 9.10): todo producto activo se puede pedir y
// el stepper no tiene tope. Para sacar un producto de venta el admin lo desactiva.
export function SimpleProductActions({
  productPublicId,
  productSlug,
  productNome,
  productImageUrl,
  price,
}: SimpleProductActionsProps) {
  const [quantidade, setQuantidade] = useState(1)
  const whatsappHref = buildWhatsAppLink(
    `Olá! Tenho interesse no produto "${productNome}" (${formatPrice(price)}).`
  )

  return (
    <div className="flex flex-col gap-3">
      <QuantityStepper quantidade={quantidade} onChange={setQuantidade} />

      <AddToCartButton
        item={{ productPublicId, productSlug, productNome, productImageUrl, unitPrice: price }}
        quantidade={quantidade}
      />

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12 items-center justify-center gap-2 rounded-md bg-wa text-sm font-medium text-white transition-opacity hover:opacity-90 active:scale-95"
      >
        <WhatsAppIcon className="size-5 shrink-0" />
        Pedir pelo WhatsApp
      </a>
    </div>
  )
}
