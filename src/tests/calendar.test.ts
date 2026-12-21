import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { tick } from 'svelte'
import '@testing-library/jest-dom/vitest'
import Calendar from '../lib/ui/Calendar.svelte'

afterEach(() => {
  cleanup()
})

const fixedValue = new Date(2024, 0, 15)

function getDay(container: HTMLElement, label: string) {
  const button = Array.from(container.querySelectorAll<HTMLButtonElement>('.calendar-day')).find(
    (candidate) => candidate.getAttribute('aria-label') === label,
  )
  if (!button) throw new Error(`Missing calendar day: ${label}`)
  return button
}

describe('Calendar', () => {
  it('renders a labelled grid for the selected month', () => {
    const { container, getByText } = render(Calendar, {
      value: fixedValue,
      label: 'Pick a date',
      locale: 'en-US',
    })

    expect(container.querySelector('table')).toHaveAttribute('role', 'grid')
    expect(container.querySelector('table')).toHaveAttribute('aria-label', 'Pick a date')
    expect(getByText('January 2024')).toBeInTheDocument()
    expect(container.querySelectorAll('.calendar-day')).toHaveLength(42)
  })

  it('honors the week start', () => {
    const { container } = render(Calendar, {
      value: fixedValue,
      locale: 'en-US',
      weekStartsOn: 1,
    })

    const headers = Array.from(container.querySelectorAll('th')).map((th) => th.textContent?.trim())
    expect(headers[0]).toBe('Mon')
    expect(headers[6]).toBe('Sun')
  })

  it('marks the selected day', () => {
    const { container } = render(Calendar, { value: fixedValue, locale: 'en-US' })

    const selected = getDay(container, 'Monday, January 15, 2024')
    expect(selected).toHaveClass('is-selected')
    expect(selected.closest('td')).toHaveAttribute('aria-selected', 'true')
  })

  it('marks the current day', () => {
    const { container } = render(Calendar, { locale: 'en-US' })

    expect(container.querySelector('[aria-current="date"]')).not.toBeNull()
  })

  it('selects a day through a click', async () => {
    const onSelect = vi.fn()
    const { container } = render(Calendar, {
      value: fixedValue,
      locale: 'en-US',
      onSelect,
    })

    const day = getDay(container, 'Saturday, January 20, 2024')
    await fireEvent.click(day)

    expect(onSelect).toHaveBeenCalledOnce()
    expect(onSelect.mock.calls[0][0]).toEqual(new Date(2024, 0, 20))
    expect(day).toHaveClass('is-selected')
  })

  it('navigates between months', async () => {
    const { container, getByText } = render(Calendar, {
      value: fixedValue,
      locale: 'en-US',
    })

    await fireEvent.click(container.querySelector('[aria-label="Next month"]')!)
    await tick()

    expect(getByText('February 2024')).toBeInTheDocument()

    await fireEvent.click(container.querySelector('[aria-label="Previous month"]')!)
    await tick()

    expect(getByText('January 2024')).toBeInTheDocument()
  })

  it('moves focus with arrow and paging keys', async () => {
    const { container } = render(Calendar, { value: fixedValue, locale: 'en-US' })

    const start = getDay(container, 'Monday, January 15, 2024')
    start.focus()

    await fireEvent.keyDown(start, { key: 'ArrowRight' })
    await vi.waitFor(() => expect(getDay(container, 'Tuesday, January 16, 2024')).toHaveFocus())

    await fireEvent.keyDown(container.querySelector('[data-date="2024-01-16"]')!, {
      key: 'PageDown',
    })
    await vi.waitFor(() => expect(getDay(container, 'Friday, February 16, 2024')).toHaveFocus())
  })

  it('selects the focused day with Enter', async () => {
    const onSelect = vi.fn()
    const { container } = render(Calendar, {
      value: fixedValue,
      locale: 'en-US',
      onSelect,
    })

    const day = getDay(container, 'Monday, January 15, 2024')
    day.focus()

    await fireEvent.keyDown(day, { key: 'Enter' })

    expect(onSelect).toHaveBeenCalledOnce()
    expect(onSelect.mock.calls[0][0]).toEqual(new Date(2024, 0, 15))
  })

  it('closes on Escape when a close handler is provided', async () => {
    const onClose = vi.fn()
    const { container } = render(Calendar, { value: fixedValue, locale: 'en-US', onClose })

    await fireEvent.keyDown(getDay(container, 'Monday, January 15, 2024'), { key: 'Escape' })

    expect(onClose).toHaveBeenCalledOnce()
  })
})
