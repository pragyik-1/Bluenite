import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { createRawSnippet, tick } from 'svelte'
import '@testing-library/jest-dom/vitest'
import Collapsible from '../lib/ui/Collapsible.svelte'
import CollapsibleHarness from './fixtures/CollapsibleHarness.svelte'

function textSnippet(html: string) {
  return createRawSnippet(() => ({ render: () => html }))
}

afterEach(() => {
  cleanup()
})

describe('Collapsible', () => {
  it('renders a trigger with title and description while closed', () => {
    const { getByRole, queryByRole, container } = render(Collapsible, {
      title: 'Advanced settings',
      description: 'Optional configuration.',
    })

    const trigger = getByRole('button', { name: /Advanced settings/ })
    expect(trigger).toHaveTextContent('Advanced settings')
    expect(trigger).toHaveTextContent('Optional configuration.')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-controls')
    expect(queryByRole('region')).toBeNull()
    expect(container.querySelector('.collapsible')).not.toHaveClass('open')
  })

  it('toggles content and reports state changes', async () => {
    const onOpenChange = vi.fn()
    const { getByRole, queryByRole, getByText, container } = render(Collapsible, {
      title: 'Details',
      children: textSnippet('<p>Collapsible content</p>'),
      onOpenChange,
    })

    const trigger = getByRole('button', { name: 'Details' })
    await fireEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(container.querySelector('.collapsible')).toHaveClass('open')
    expect(getByText('Collapsible content')).toBeInTheDocument()

    const region = getByRole('region', { name: 'Details' })
    expect(region).toHaveAccessibleName('Details')
    expect(region).toHaveAttribute('aria-labelledby', trigger.id)
    expect(trigger).toHaveAttribute('aria-controls', region.id)

    await fireEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(queryByRole('region')).toBeNull()
    expect(container.querySelector('.collapsible')).not.toHaveClass('open')
  })

  it('supports starting open', () => {
    const { getByRole, getByText } = render(Collapsible, {
      title: 'Open by default',
      open: true,
      children: textSnippet('<p>Visible content</p>'),
    })

    expect(getByRole('button', { name: 'Open by default' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(getByText('Visible content')).toBeInTheDocument()
  })

  it('does not toggle or report changes while disabled', async () => {
    const onOpenChange = vi.fn()
    const { getByRole, container } = render(Collapsible, {
      title: 'Locked',
      disabled: true,
      onOpenChange,
    })

    const trigger = getByRole('button', { name: 'Locked' })
    expect(trigger).toBeDisabled()
    expect(container.querySelector('.collapsible')).toHaveClass('disabled')

    await fireEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('supports a custom trigger snippet and accessible label', () => {
    const { getByRole, queryByText } = render(Collapsible, {
      title: 'Ignored title',
      description: 'Ignored description',
      trigger: textSnippet('<span data-testid="custom-trigger">Custom trigger</span>'),
      triggerLabel: 'Custom toggle',
      open: true,
    })

    const trigger = getByRole('button', { name: 'Custom toggle' })
    expect(trigger).toContainElement(document.querySelector('[data-testid="custom-trigger"]'))
    expect(queryByText('Ignored title')).toBeNull()
    expect(queryByText('Ignored description')).toBeNull()
  })

  it('falls back to a default accessible trigger label', () => {
    const { getByRole } = render(Collapsible)

    expect(getByRole('button', { name: 'Toggle section' })).toBeInTheDocument()
  })

  it('updates its bound open state', async () => {
    const { getByRole, getByText, getByTestId, container } = render(CollapsibleHarness)

    expect(container.querySelector('.collapsible')).not.toBeNull()
    expect(container.querySelector('.collapsible-content')).toBeNull()

    await fireEvent.click(getByText('Toggle externally'))
    await tick()

    expect(getByTestId('state')).toHaveTextContent('open')
    expect(container.querySelector('.collapsible-content')).toHaveTextContent(
      'Controlled content',
    )

    await fireEvent.click(getByRole('button', { name: /Controlled/ }))
    await tick()

    expect(getByTestId('state')).toHaveTextContent('closed')
    expect(container.querySelector('.collapsible-content')).toBeNull()
  })

  it('merges custom classes, style, and native attributes', () => {
    const { container, getByRole } = render(Collapsible, {
      title: 'Styled',
      class: 'custom-collapsible',
      style: 'max-width: 320px',
      id: 'advanced',
      'data-testid': 'collapsible',
    })

    const root = container.querySelector('.collapsible')!
    expect(root).toHaveClass('custom-collapsible')
    expect(root).toHaveAttribute('id', 'advanced')
    expect(root).toHaveAttribute('data-testid', 'collapsible')
    expect(root.getAttribute('style')).toContain('max-width: 320px')
    expect(getByRole('button', { name: 'Styled' })).toBeInTheDocument()
  })

  it('supports overriding built-in classes', () => {
    const { container } = render(Collapsible, {
      title: 'Overridden',
      class: 'custom-collapsible',
      overrideClasses: true,
    })

    expect(container.querySelector('.custom-collapsible')).not.toBeNull()
    expect(container.querySelector('.collapsible')).toBeNull()
  })
})
