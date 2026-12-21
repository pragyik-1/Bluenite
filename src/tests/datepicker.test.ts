import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { tick } from 'svelte'
import '@testing-library/jest-dom/vitest'
import DatePicker from '../lib/ui/DatePicker.svelte'
import DatePickerHarness from './fixtures/DatePickerHarness.svelte'

afterEach(() => {
  cleanup()
})

describe('DatePicker', () => {
  it('renders a readonly text input with the formatted value', () => {
    const { getByLabelText } = render(DatePicker, {
      value: new Date(2024, 0, 15),
      label: 'Start date',
      locale: 'en-US',
    })

    const input = getByLabelText('Start date')
    expect(input).toHaveValue('Jan 15, 2024')
    expect(input).toHaveAttribute('readonly')
    expect(input).toHaveAttribute('aria-haspopup', 'grid')
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens the calendar from the input', async () => {
    const { getByLabelText, getByRole } = render(DatePicker, {
      label: 'Start date',
      locale: 'en-US',
    })

    const input = getByLabelText('Start date')
    await fireEvent.click(input)
    await tick()

    expect(getByRole('grid')).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-expanded', 'true')
  })

  it('opens the calendar from the keyboard', async () => {
    const { getByLabelText, getByRole } = render(DatePicker, {
      label: 'Start date',
      locale: 'en-US',
    })

    await fireEvent.keyDown(getByLabelText('Start date'), { key: 'ArrowDown' })
    await tick()

    expect(getByRole('grid')).toBeInTheDocument()
  })

  it('updates the bound value and closes when a day is selected', async () => {
    const { getByLabelText, getByRole, getByTestId, queryByRole } = render(DatePickerHarness)

    const input = getByLabelText('Start date')
    await fireEvent.click(input)
    await tick()

    await fireEvent.click(getByRole('button', { name: 'Saturday, January 20, 2024' }))
    await tick()

    expect(getByTestId('value')).toHaveTextContent('Sat Jan 20 2024')
    expect(queryByRole('grid')).toBeNull()
    expect(input).toHaveFocus()
  })

  it('closes on Escape and returns focus to the input', async () => {
    const { getByLabelText, queryByRole } = render(DatePickerHarness)

    const input = getByLabelText('Start date')
    await fireEvent.click(input)
    await tick()

    const active = document.activeElement as HTMLElement
    expect(active).toHaveClass('calendar-day')

    await fireEvent.keyDown(active, { key: 'Escape' })
    await tick()

    expect(queryByRole('grid')).toBeNull()
    expect(input).toHaveFocus()
  })
})
