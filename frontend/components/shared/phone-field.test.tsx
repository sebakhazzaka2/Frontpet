import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeAll, describe, expect, it } from 'vitest'
import { PhoneField } from './phone-field'

// Radix Select usa APIs de puntero y scroll que jsdom no implementa.
beforeAll(() => {
  Element.prototype.hasPointerCapture ??= () => false
  Element.prototype.releasePointerCapture ??= () => {}
  Element.prototype.scrollIntoView ??= () => {}
})

function Harness() {
  const [value, setValue] = useState('')
  return (
    <>
      <label htmlFor="tel">Telefone</label>
      <PhoneField id="tel" value={value} onChange={setValue} />
      <output data-testid="value">{value}</output>
      <button type="button" onClick={() => setValue('')}>
        reset
      </button>
    </>
  )
}

function setup() {
  render(<Harness />)
  return {
    user: userEvent.setup(),
    input: screen.getByLabelText('Telefone'),
    value: () => screen.getByTestId('value').textContent,
  }
}

async function selectCountry(user: ReturnType<typeof userEvent.setup>, label: RegExp) {
  await user.click(screen.getByRole('combobox', { name: 'País' }))
  await user.click(await screen.findByRole('option', { name: label }))
}

describe('PhoneField', () => {
  it('usa Brasil por defecto', async () => {
    const { user, input, value } = setup()
    expect(input).toHaveAttribute('placeholder', '(55) 99999-9999')
    await user.type(input, '(55) 99123-4567')
    expect(value()).toBe('+55 55991234567')
  })

  it.each(['099 123 456', '99 123 456', '+598 99 123 456', '598 099 123 456'])(
    'con Uruguay, "%s" da el mismo valor',
    async (typed) => {
      const { user, input, value } = setup()
      await selectCountry(user, /\+598/)
      await user.type(input, typed)
      expect(value()).toBe('+598 99123456')
    },
  )

  it.each([
    ['+55 55 99123-4567', '+55 55991234567'],
    ['5555991234567', '+55 55991234567'],
    ['59899123456', '+598 99123456'],
  ])('no antepone dos veces el código de "%s"', async (pasted, expected) => {
    const { user, input, value } = setup()
    await user.click(input)
    await user.paste(pasted)
    expect(value()).toBe(expected)
  })

  it('reevalúa el valor al cambiar de país', async () => {
    const { user, input, value } = setup()
    await user.type(input, '99 123 456')
    expect(value()).toBe('+55 99123456')
    await selectCountry(user, /\+598/)
    expect(value()).toBe('+598 99123456')
  })

  it('quita el código escrito al cambiar de país', async () => {
    const { user, input, value } = setup()
    await user.click(input)
    await user.paste('+598 99 123 456')
    await selectCountry(user, /\+55/)
    expect(value()).toBe('+55 99123456')
    expect(input).toHaveValue('99123456')
  })

  it('un reset del form limpia el input', async () => {
    const { user, input, value } = setup()
    await user.type(input, '55991234567')
    await user.click(screen.getByRole('button', { name: 'reset' }))
    expect(input).toHaveValue('')
    expect(value()).toBe('')
  })
})
