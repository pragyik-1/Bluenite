import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { tick } from 'svelte'
import '@testing-library/jest-dom/vitest'
import Slider from '../lib/ui/Slider.svelte'
import SliderHarness from './fixtures/SliderHarness.svelte'

afterEach(() => {
  cleanup()
})

describe('Slider', () => {
  it('renders a native range input with a label and defaults', () => {
    const { getByLabelText, getByRole } = render(Slider, { label: 'Volume' })

    const input = getByLabelText('Volume') as HTMLInputElement
    expect(input).toBe(getByRole('slider', { name: 'Volume' }))
    expect(input.type).toBe('range')
    expect(input).toHaveAttribute('min', '0')
    expect(input).toHaveAttribute('max', '100')
    expect(input).toHaveAttribute('step', '1')
    expect(input.value).toBe('0')
  })

  it('defaults the value to the configured min', () => {
    const { getByRole, container } = render(Slider, {
      label: 'Volume',
      min: 10,
      max: 30,
    })

    const input = getByRole('slider') as HTMLInputElement
    expect(input.value).toBe('10')
    expect(container.querySelector('.slider')?.getAttribute('style')).toContain('--slider-fill: 0%')
  })

  it('renders custom range values, fill, and displayed value', () => {
    const { getByRole, container } = render(Slider, {
      label: 'Opacity',
      value: 25,
      min: 0,
      max: 50,
      step: 5,
      showValue: true,
    })

    const input = getByRole('slider', { name: 'Opacity' }) as HTMLInputElement
    expect(input.value).toBe('25')
    expect(input).toHaveAttribute('step', '5')
    expect(container.querySelector('.slider-value')).toHaveTextContent('25')
    expect(container.querySelector('.slider')?.getAttribute('style')).toContain(
      '--slider-fill: 50%',
    )
  })

  it('updates the bound value on input', async () => {
    const { getByLabelText, getByTestId } = render(SliderHarness)
    const input = getByLabelText('Volume') as HTMLInputElement

    await fireEvent.input(input, { target: { value: '65' } })
    await tick()

    expect(input.value).toBe('65')
    expect(getByTestId('value')).toHaveTextContent('65')
  })

  it('clamps out-of-range bound values', async () => {
    const { getByLabelText, getByTestId } = render(SliderHarness, {
      value: 100,
      min: 10,
      max: 20,
    })
    await tick()

    const input = getByLabelText('Volume') as HTMLInputElement
    expect(input.value).toBe('20')
    expect(getByTestId('value')).toHaveTextContent('20')
  })

  it('forwards the disabled state', () => {
    const { getByRole, container } = render(Slider, {
      label: 'Volume',
      disabled: true,
    })

    expect(getByRole('slider')).toBeDisabled()
    expect(container.querySelector('.slider')).toHaveClass('disabled')
  })

  it('applies color, size, style, and custom classes', () => {
    const { container } = render(Slider, {
      label: 'Volume',
      color: 'danger',
      size: 30,
      class: 'custom-slider',
      style: 'max-width: 240px',
    })

    const root = container.querySelector('.slider')!
    expect(root).toHaveClass('custom-slider')
    expect(root.getAttribute('style')).toContain('--slider-color: var(--danger)')
    expect(root.getAttribute('style')).toContain('--slider-s: 30px')
    expect(root.getAttribute('style')).toContain('max-width: 240px')
  })

  it('supports overriding built-in classes', () => {
    const { container } = render(Slider, {
      label: 'Volume',
      class: 'custom-slider',
      overrideClasses: true,
    })

    expect(container.querySelector('.custom-slider')).not.toBeNull()
    expect(container.querySelector('.slider')).toBeNull()
  })

  it('forwards native input attributes', () => {
    const { container } = render(Slider, {
      label: 'Volume',
      id: 'volume',
      name: 'volume',
      'data-testid': 'volume-slider',
    })

    const input = container.querySelector('#volume')!
    expect(input).toHaveAttribute('name', 'volume')
    expect(input).toHaveAttribute('data-testid', 'volume-slider')
    expect(container.querySelector('label')).toHaveAttribute('for', 'volume')
  })

  it('forwards input event handlers', async () => {
    const oninput = vi.fn()
    const { getByRole } = render(Slider, { label: 'Volume', oninput })
    const input = getByRole('slider') as HTMLInputElement

    await fireEvent.input(input, { target: { value: '30' } })

    expect(oninput).toHaveBeenCalled()
    expect(input.value).toBe('30')
  })

  it('throws when the range is invalid', () => {
    expect(() => render(Slider, { min: 10, max: 5 })).toThrow(RangeError)
    cleanup()
    expect(() => render(Slider, { step: 0 })).toThrow(RangeError)
    cleanup()
    expect(() => render(Slider, { min: Number.NaN })).toThrow(RangeError)
  })
})
