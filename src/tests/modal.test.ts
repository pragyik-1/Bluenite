import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { createRawSnippet, tick } from 'svelte'
import '@testing-library/jest-dom/vitest'
import Modal from '../lib/ui/Modal.svelte'
import DialogHarness from './fixtures/DialogHarness.svelte'

function textSnippet(html: string) {
  return createRawSnippet(() => ({ render: () => html }))
}

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
})

describe('Modal', () => {
  it('renders nothing while closed', () => {
    const { container } = render(Modal, { open: false, title: 'Example' })

    expect(container.querySelector('dialog')).toBeNull()
  })

  it('renders the title and body when open', () => {
    const { getByText, container } = render(Modal, {
      open: true,
      title: 'Example',
      children: textSnippet('<p>Modal body</p>'),
    })

    expect(getByText('Example')).toBeInTheDocument()
    expect(getByText('Modal body')).toBeInTheDocument()
    expect(container.querySelector('dialog')).toHaveAttribute('aria-modal', 'true')
  })

  it('opens and closes through the bound open state', async () => {
    const { container, getByText, getByTestId } = render(DialogHarness, { type: 'modal' })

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
    const { container } = render(Modal, { open: true, title: 'Example', onClose })

    await fireEvent.keyDown(container.querySelector('dialog')!, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes on a backdrop click when enabled', async () => {
    const onClose = vi.fn()
    const { container } = render(Modal, { open: true, title: 'Example', onClose })

    await fireEvent.click(container.querySelector('.modal-backdrop')!)

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('does not close on a backdrop click when disabled', async () => {
    const onClose = vi.fn()
    const { container } = render(Modal, {
      open: true,
      title: 'Example',
      onClose,
      closeOnBackdropClick: false,
    })

    await fireEvent.click(container.querySelector('dialog')!)

    expect(onClose).not.toHaveBeenCalled()
  })

  it('locks body scroll when open', () => {
    render(Modal, { open: true, title: 'Example' })

    expect(document.body.style.overflow).toBe('hidden')
  })
})
