// Teléfonos de Brasil y Uruguay (ROADMAP 9.8: Livramento es frontera con
// Rivera). Mismo contrato que implementa el backend en Java: si cambia una
// regla acá, cambia allá.
//
// Devuelve solo dígitos con código de país (lo que espera wa.me), o null si
// el número no es válido.
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, '')

  if (input.trim().startsWith('+')) {
    if (digits.startsWith('598')) {
      const national = digits.slice(3).replace(/^0/, '')
      return /^9\d{7}$/.test(national) ? `598${national}` : null
    }
    if (digits.startsWith('55')) {
      const national = digits.slice(2).replace(/^0/, '')
      return national.length === 10 || national.length === 11 ? `55${national}` : null
    }
    return null
  }

  if (/^09\d{7}$/.test(digits)) return `598${digits.slice(1)}`
  if (/^5989\d{7}$/.test(digits)) return digits

  const result = digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`
  return result.length >= 12 && result.length <= 20 ? result : null
}

// Mensaje para un valor que normalizePhone rechazó. El país sale del prefijo
// explícito que arma <PhoneField>.
export function phoneErrorMessage(value: string): string {
  if (value.trim() === '') return 'Informe um telefone.'
  if (value.trim().startsWith('+598')) return 'Informe um celular uruguaio válido (ex.: 099 123 456).'
  return 'Informe um telefone válido com DDD.'
}
