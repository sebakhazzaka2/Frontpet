'use client'

import { useState, type Ref } from 'react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type Country = 'BR' | 'UY'

const COUNTRIES: Record<Country, { code: string; label: string; placeholder: string }> = {
  BR: { code: '55', label: '🇧🇷 +55', placeholder: '(55) 99999-9999' },
  UY: { code: '598', label: '🇺🇾 +598', placeholder: '099 123 456' },
}

// Separa lo tipeado en país + número nacional. Un código de país escrito o
// autocompletado gana sobre el select, así nunca se antepone dos veces.
// (El DDD 59 no existe en Brasil: 5989xxxxxxx sin "+" es uruguayo.)
function split(
  text: string,
  selected: Country,
): { country: Country; national: string; hasCode: boolean } | null {
  const digits = text.replace(/\D/g, '')
  let country = selected
  let national = digits
  let hasCode = true

  if (text.trim().startsWith('+')) {
    if (digits.startsWith('598')) country = 'UY'
    else if (digits.startsWith('55')) country = 'BR'
    else return null
    national = digits.slice(COUNTRIES[country].code.length)
  } else if (/^5989\d{7}$/.test(digits) || (selected === 'UY' && /^59809\d{7}$/.test(digits))) {
    country = 'UY'
    national = digits.slice(3)
  } else if (selected === 'BR' && /^55\d{10,11}$/.test(digits)) {
    national = digits.slice(2)
  } else {
    hasCode = false
  }

  return { country, national: national.replace(/^0/, ''), hasCode }
}

// Valor que recibe el form/API: siempre con prefijo explícito, para que el
// backend no tenga que adivinar el país. La validez la decide normalizePhone.
function compose(text: string, selected: Country): string {
  if (text.trim() === '') return ''
  const parts = split(text, selected)
  if (!parts) return `+${text.replace(/\D/g, '')}`
  return `+${COUNTRIES[parts.country].code} ${parts.national}`
}

interface PhoneFieldProps {
  id: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  invalid?: boolean
  ref?: Ref<HTMLInputElement>
}

// Selector de país + input de teléfono (ROADMAP 9.8), compartido por checkout,
// booking y el alta manual del admin. No renderiza label ni error: eso lo pone
// cada form con su propio patrón.
export function PhoneField({ id, value, onChange, onBlur, invalid, ref }: PhoneFieldProps) {
  const [state, setState] = useState({ text: value, selected: 'BR' as Country, emitted: value })

  // El valor cambió desde afuera (reset del form): se descarta lo tipeado.
  // Ajuste de estado durante el render, sin useEffect.
  if (value !== state.emitted) {
    setState({ text: value, selected: 'BR', emitted: value })
  }

  const country = split(state.text, state.selected)?.country ?? state.selected

  function update(text: string, selected: Country) {
    const emitted = compose(text, selected)
    setState({ text, selected, emitted })
    onChange(emitted)
  }

  function changeCountry(next: string) {
    // Radix puede emitir '' desde su <select> nativo oculto dentro de un form.
    if (next !== 'BR' && next !== 'UY') return
    if (next === country) return
    // Se quita un código de país ya escrito; si no, seguiría ganándole al select.
    const parts = split(state.text, state.selected)
    update(parts?.hasCode ? parts.national : state.text, next)
  }

  return (
    <div className="flex gap-2">
      <Select value={country} onValueChange={changeCountry}>
        <SelectTrigger aria-label="País" aria-invalid={invalid} className="w-fit shrink-0 gap-1 px-2">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(COUNTRIES) as Country[]).map((key) => (
            <SelectItem key={key} value={key}>
              {COUNTRIES[key].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        ref={ref}
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        className="flex-1 px-2"
        placeholder={COUNTRIES[country].placeholder}
        aria-invalid={invalid}
        value={state.text}
        onChange={(e) => update(e.target.value, state.selected)}
        onBlur={onBlur}
      />
    </div>
  )
}
