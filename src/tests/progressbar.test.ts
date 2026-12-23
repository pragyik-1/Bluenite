import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/svelte'
import '@testing-library/jest-dom/vitest'
import ProgressBar from '../lib/ui/ProgressBar.svelte'

afterEach(() => {
  cleanup()
})

describe('ProgressBar', () => {
  it('renders a labelled progressbar with a numeric value', () => {
    const { getByRole } = render(ProgressBar, { value: 65, label: 'Upload' })

    const bar = getByRole('progressbar', { name: 'Upload' })
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
    expect(bar).toHaveAttribute('aria-valuenow', '65')
    expect(bar).not.toHaveClass('indeterminate')
    expect(bar.querySelector('.progress-indicator')).not.toBeNull()
  })

  it('derives the percentage from a custom max', () => {
    const { getByRole } = render(ProgressBar, {
      value: 50,
      max: 200,
      label: 'Upload',
      showValue: true,
    })

    const bar = getByRole('progressbar', { name: 'Upload' })
    expect(bar).toHaveAttribute('aria-valuemax', '200')
    expect(bar).toHaveAttribute('aria-valuenow', '50')
    expect(bar.querySelector('.progress-value')).toHaveTextContent('25%')
  })

  it('clamps values to the valid range', () => {
    const { getByRole } = render(ProgressBar, {
      value: 150,
      label: 'Upload',
      showValue: true,
    })

    const bar = getByRole('progressbar', { name: 'Upload' })
    expect(bar).toHaveAttribute('aria-valuenow', '100')
    expect(bar.querySelector('.progress-value')).toHaveTextContent('100%')

    cleanup()

    const { getByRole: getNegative } = render(ProgressBar, {
      value: -10,
      label: 'Upload',
      showValue: true,
    })

    const negativeBar = getNegative('progressbar', { name: 'Upload' })
    expect(negativeBar).toHaveAttribute('aria-valuenow', '0')
    expect(negativeBar.querySelector('.progress-value')).toHaveTextContent('0%')
  })

  it('is indeterminate when no value is provided', () => {
    const { getByRole } = render(ProgressBar, { label: 'Loading', showValue: true })

    const bar = getByRole('progressbar', { name: 'Loading' })
    expect(bar).toHaveClass('indeterminate')
    expect(bar).not.toHaveAttribute('aria-valuenow')
    expect(bar.querySelector('.progress-value')).toBeNull()
    expect(bar.querySelector('.progress-label')).toHaveTextContent('Loading')
  })

  it('supports an explicit null value for indeterminate progress', () => {
    const { getByRole } = render(ProgressBar, { value: null, label: 'Loading' })

    const bar = getByRole('progressbar', { name: 'Loading' })
    expect(bar).toHaveClass('indeterminate')
    expect(bar).not.toHaveAttribute('aria-valuenow')
  })

  it('falls back to a default accessible label', () => {
    const { getByRole } = render(ProgressBar, { value: 10 })

    expect(getByRole('progressbar', { name: 'Progress' })).toBeInTheDocument()
  })

  it('applies color, size, and custom classes', () => {
    const { container } = render(ProgressBar, {
      value: 50,
      color: 'success',
      size: 'lg',
      class: 'custom-progress',
    })

    const bar = container.querySelector('.progress')!
    expect(bar).toHaveClass('custom-progress')
    expect(bar.getAttribute('style')).toContain('--progress-color: var(--success)')
    expect(bar.getAttribute('style')).toContain('--progress-h: 14px')
    expect(bar.getAttribute('style')).toContain('--progress-value: 50%')

    cleanup()

    const { container: numericSize } = render(ProgressBar, { value: 50, size: 20 })
    expect(numericSize.querySelector('.progress')?.getAttribute('style')).toContain(
      '--progress-h: 20px',
    )
  })

  it('supports overriding built-in classes', () => {
    const { container } = render(ProgressBar, {
      value: 50,
      class: 'custom-progress',
      overrideClasses: true,
    })

    expect(container.querySelector('.custom-progress')).not.toBeNull()
    expect(container.querySelector('.progress')).toBeNull()
  })

  it('forwards native attributes', () => {
    const { container } = render(ProgressBar, {
      value: 20,
      id: 'upload-progress',
      'data-testid': 'progress',
      style: 'margin-top: 4px',
    })

    const bar = container.querySelector('#upload-progress')!
    expect(bar).toHaveAttribute('data-testid', 'progress')
    expect(bar.getAttribute('style')).toContain('margin-top: 4px')
  })

  it('throws when max is invalid', () => {
    expect(() => render(ProgressBar, { max: 0 })).toThrow(RangeError)
  })
})
