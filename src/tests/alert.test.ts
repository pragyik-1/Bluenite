import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { createRawSnippet, tick } from 'svelte'
import '@testing-library/jest-dom/vitest'
import Alert from '../lib/ui/Alert.svelte'

function textSnippet(html: string) {
  return createRawSnippet(() => ({ render: () => html }))
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('Alert', () => {
  it('renders title, description, and defaults', () => {
    const { getByText, container } = render(Alert, {
      title: 'Heads up',
      description: 'Something needs your attention.',
    })

    expect(getByText('Heads up')).toHaveClass('alert-title')
    expect(getByText('Something needs your attention.')).toHaveClass('alert-description')

    const alert = container.querySelector('.alert')!
    expect(alert).toHaveClass('alert', 'alert-info')
    expect(alert).toHaveAttribute('role', 'status')
    expect(alert).toHaveAttribute('aria-atomic', 'true')
  })

  it('uses alert semantics for danger and warn variants', () => {
    const { container: danger } = render(Alert, { variant: 'danger', title: 'Danger' })
    expect(danger.querySelector('.alert')).toHaveAttribute('role', 'alert')

    const { container: warn } = render(Alert, { variant: 'warn', title: 'Warn' })
    expect(warn.querySelector('.alert')).toHaveAttribute('role', 'alert')

    const { container: overridden } = render(Alert, {
      variant: 'danger',
      role: 'note',
      title: 'Note',
    })
    expect(overridden.querySelector('.alert')).toHaveAttribute('role', 'note')
  })

  it('supports all variants and custom content snippets', () => {
    const variants = ['primary', 'secondary', 'success', 'danger', 'warn', 'info'] as const

    for (const variant of variants) {
      const { container, unmount } = render(Alert, {
        variant,
        icon: textSnippet('<span data-testid="icon">!</span>'),
        actions: textSnippet('<button type="button">Action</button>'),
        children: textSnippet('<p>Custom body</p>'),
      })

      const alert = container.querySelector('.alert')!
      expect(alert).toHaveClass(`alert-${variant}`)
      expect(container.querySelector('.alert-icon-wrapper')).not.toBeNull()
      expect(container.querySelector('.alert-actions')).not.toBeNull()
      expect(container.querySelector('.alert-children')).not.toBeNull()
      unmount()
    }
  })

  it('stays rendered persistently until dismissed', () => {
    vi.useFakeTimers()
    const { container } = render(Alert, { title: 'Persistent' })

    vi.advanceTimersByTime(60_000)

    expect(container.querySelector('.alert')).not.toBeNull()
    expect(container).toHaveTextContent('Persistent')
  })

  it('dismisses itself and calls onDismiss when dismissible', async () => {
    const onDismiss = vi.fn()
    const { container, getByRole } = render(Alert, {
      title: 'Dismiss me',
      dismissible: true,
      dismissLabel: 'Close alert',
      onDismiss,
    })

    const button = getByRole('button', { name: 'Close alert' })
    await fireEvent.click(button)
    await tick()

    expect(onDismiss).toHaveBeenCalledOnce()
    expect(container.querySelector('.alert')).toBeNull()
  })

  it('does not render a dismiss button by default', () => {
    const { queryByRole } = render(Alert, { title: 'Static' })

    expect(queryByRole('button')).toBeNull()
  })

  it('merges custom classes and supports overriding built-in classes', () => {
    const { container: merged } = render(Alert, {
      title: 'Merged',
      class: 'custom-alert',
      style: '--alert-color: red',
      'data-testid': 'alert',
    })

    const alert = merged.querySelector('.alert')!
    expect(alert).toHaveClass('alert', 'custom-alert')
    expect(alert).toHaveAttribute('data-testid', 'alert')
    expect(alert.getAttribute('style')).toContain('--alert-color: red')
    cleanup()

    const { container: overridden } = render(Alert, {
      title: 'Overridden',
      class: 'custom-alert',
      overrideClasses: true,
    })

    expect(overridden.querySelector('.custom-alert')).not.toBeNull()
    expect(overridden.querySelector('.alert')).toBeNull()
  })
})
