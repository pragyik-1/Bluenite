import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { createRawSnippet, tick } from 'svelte'
import '@testing-library/jest-dom/vitest'
import Drawer from '../lib/ui/Drawer.svelte'
import DialogHarness from './fixtures/DialogHarness.svelte'

function textSnippet(html: string) {
  return createRawSnippet(() => ({ render: () => html }))
}

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
})

describe('Drawer', () => {
  it('renders nothing while closed', () => {
    const { container } = render(Drawer, { open: false, title: 'Settings' })

    expect(container.querySelector('dialog')).toBeNull()
  })

  it('renders the title, body, and footer when open', () => {
    const { getByText, container } = render(Drawer, {
      open: true,
      title: 'Settings',
      children: textSnippet('<p>Drawer body</p>'),
      footer: textSnippet('<button>Save</button>'),
    })

    expect(getByText('Settings')).toBeInTheDocument()
    expect(getByText('Drawer body')).toBeInTheDocument()
    expect(getByText('Save')).toBeInTheDocument()
    expect(container.querySelector('.card')).toHaveClass('card')
  })

  it('prefers a header snippet over the title and subtitle', () => {
    const { getByText, queryByText } = render(Drawer, {
      open: true,
      title: 'Ignored title',
      subtitle: 'Ignored subtitle',
      header: textSnippet('<strong>Custom header</strong>'),
    })

    expect(getByText('Custom header')).toBeInTheDocument()
    expect(queryByText('Ignored title')).toBeNull()
    expect(queryByText('Ignored subtitle')).toBeNull()
  })

  it('supports disabling the built-in body padding', () => {
    const { container } = render(Drawer, {
      open: true,
      noPadding: true,
      children: textSnippet('<p>Body</p>'),
    })

    expect(container.querySelector('.card')).toHaveClass('no-padding')
  })

  it('merges custom classes and supports overriding built-in classes', () => {
    const { container: merged } = render(Drawer, {
      open: true,
      class: 'custom-drawer',
    })
    expect(merged.querySelector('.card')).toHaveClass('custom-drawer', 'card')

    cleanup()

    const { container: overridden } = render(Drawer, {
      open: true,
      class: 'custom-drawer',
      overrideClasses: true,
    })
    expect(overridden.querySelector('.custom-drawer')).toBeInTheDocument()
    expect(overridden.querySelector('.card')).toBeNull()
  })

  it('opens and closes through the bound open state', async () => {
    const { container, getByText, getByTestId } = render(DialogHarness, { type: 'drawer' })

    expect(container.querySelector('dialog')).toBeNull()

    await fireEvent.click(getByText('Open'))
    await tick()

    expect(getByTestId('state')).toHaveTextContent('open')
    expect(container.querySelector('dialog')).not.toBeNull()

    await fireEvent.click(getByText('Close'))
    await tick()

    expect(getByTestId('state')).toHaveTextContent('closed')
    expect(container.querySelector('dialog')).toBeNull()
  })

  it('closes on Escape', async () => {
    const onClose = vi.fn()
    const { container } = render(Drawer, { open: true, onClose })

    await fireEvent.keyDown(container.querySelector('dialog')!, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes on a backdrop click when enabled', async () => {
    const onClose = vi.fn()
    const { container } = render(Drawer, { open: true, onClose })

    await fireEvent.click(container.querySelector('.drawer-backdrop')!)

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('does not close when clicking inside the drawer', async () => {
    const onClose = vi.fn()
    const { getByText } = render(Drawer, {
      open: true,
      onClose,
      children: textSnippet('<button>Inside</button>'),
    })

    await fireEvent.click(getByText('Inside'))

    expect(onClose).not.toHaveBeenCalled()
  })

  it('does not close on a backdrop click when disabled', async () => {
    const onClose = vi.fn()
    const { container } = render(Drawer, { open: true, onClose, closeOnBackdropClick: false })

    await fireEvent.click(container.querySelector('dialog')!)

    expect(onClose).not.toHaveBeenCalled()
  })

  it('locks body scroll, focuses inside, and restores focus on unmount', async () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()

    const { container, unmount } = render(Drawer, {
      open: true,
      children: textSnippet('<button>Inside</button>'),
    })
    await tick()
    const inside = container.querySelector<HTMLButtonElement>('.card-content button')
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.activeElement).toBe(inside)

    unmount()

    expect(document.body.style.overflow).toBe('')
    expect(document.activeElement).toBe(trigger)
    trigger.remove()
  })
})
