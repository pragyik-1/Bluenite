import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { createRawSnippet, tick } from 'svelte'
import '@testing-library/jest-dom/vitest'
import ContextMenu from '../lib/ui/ContextMenu.svelte'
import ContextMenuHarness from './fixtures/ContextMenuHarness.svelte'

function triggerSnippet(label = 'Right-click area') {
  return createRawSnippet(() => ({
    render: () => `<button type="button">${label}</button>`,
  }))
}

function menuSnippet() {
  return createRawSnippet(() => ({
    render: () => `
      <div>
        <button type="button" role="menuitem">Copy</button>
        <button type="button" role="menuitem" disabled>Archive</button>
        <button type="button" role="menuitem" aria-disabled="true">Share</button>
        <button type="button" role="menuitem">Delete</button>
      </div>
    `,
  }))
}

afterEach(() => {
  cleanup()
})

describe('ContextMenu', () => {
  it('opens at the pointer on right click and exposes an accessible menu', async () => {
    const { getByRole, queryByRole } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
    })
    await tick()

    const trigger = getByRole('button', { name: 'Right-click area' })
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(queryByRole('menu')).toBeNull()

    await fireEvent.contextMenu(trigger, { clientX: 120, clientY: 80 })
    await tick()

    const menu = getByRole('menu', { name: 'Actions' })
    expect(menu).toHaveClass('context-menu', 'dropdown')
    expect(menu).toHaveTextContent('Copy')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', menu.id)
    expect(getByRole('menuitem', { name: 'Copy' })).toHaveFocus()
  })

  it('reports open and close changes and closes after activating an item', async () => {
    const onOpenChange = vi.fn()
    const { getByRole, queryByRole } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
      onOpenChange,
    })
    await tick()

    const trigger = getByRole('button', { name: 'Right-click area' })
    await fireEvent.contextMenu(trigger, { clientX: 20, clientY: 30 })
    await tick()

    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(getByRole('menu')).toBeInTheDocument()

    await fireEvent.click(getByRole('menuitem', { name: 'Copy' }))
    await tick()

    expect(queryByRole('menu')).toBeNull()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('does not activate disabled items or close on aria-disabled items', async () => {
    const { getByRole, queryByRole } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
    })
    await tick()

    await fireEvent.contextMenu(getByRole('button', { name: 'Right-click area' }))
    await tick()

    await fireEvent.click(getByRole('menuitem', { name: 'Archive' }))
    await fireEvent.click(getByRole('menuitem', { name: 'Share' }))
    await tick()

    expect(getByRole('menu')).toBeInTheDocument()
    expect(queryByRole('menu')).not.toBeNull()
  })

  it('opens from the keyboard and supports arrow, Home, and End navigation', async () => {
    const { getByRole, queryByRole } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
    })
    await tick()

    const trigger = getByRole('button', { name: 'Right-click area' })
    trigger.focus()
    await fireEvent.keyDown(trigger, { key: 'ContextMenu' })
    await tick()

    const menu = getByRole('menu', { name: 'Actions' })
    const copy = getByRole('menuitem', { name: 'Copy' })
    const deleteItem = getByRole('menuitem', { name: 'Delete' })
    expect(copy).toHaveFocus()

    await fireEvent.keyDown(menu, { key: 'ArrowDown' })
    expect(deleteItem).toHaveFocus()

    await fireEvent.keyDown(menu, { key: 'ArrowDown' })
    expect(copy).toHaveFocus()

    await fireEvent.keyDown(menu, { key: 'ArrowUp' })
    expect(deleteItem).toHaveFocus()

    await fireEvent.keyDown(menu, { key: 'Home' })
    expect(copy).toHaveFocus()

    await fireEvent.keyDown(menu, { key: 'End' })
    expect(deleteItem).toHaveFocus()

    await fireEvent.keyDown(menu, { key: 'Tab' })
    await tick()
    expect(queryByRole('menu')).toBeNull()
  })

  it('opens with Shift+F10', async () => {
    const { getByRole } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
    })
    await tick()

    const trigger = getByRole('button', { name: 'Right-click area' })
    trigger.focus()
    await fireEvent.keyDown(trigger, { key: 'F10', shiftKey: true })
    await tick()

    expect(getByRole('menu', { name: 'Actions' })).toBeInTheDocument()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    const onOpenChange = vi.fn()
    const { getByRole, queryByRole } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
      onOpenChange,
    })
    await tick()

    const trigger = getByRole('button', { name: 'Right-click area' })
    trigger.focus()
    await fireEvent.keyDown(trigger, { key: 'F10', shiftKey: true })
    await tick()

    await fireEvent.keyDown(getByRole('menu'), { key: 'Escape' })
    await tick()
    await tick()

    expect(queryByRole('menu')).toBeNull()
    expect(trigger).toHaveFocus()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('closes when pointer down happens outside', async () => {
    const onOpenChange = vi.fn()
    const { getByRole, queryByRole } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
      onOpenChange,
    })
    await tick()

    await fireEvent.contextMenu(getByRole('button', { name: 'Right-click area' }))
    await tick()
    expect(getByRole('menu')).toBeInTheDocument()

    await fireEvent.pointerDown(document.body)
    await tick()

    expect(queryByRole('menu')).toBeNull()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('does not open or manage trigger ARIA when disabled', async () => {
    const onOpenChange = vi.fn()
    const { getByRole, queryByRole } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
      disabled: true,
      onOpenChange,
    })
    await tick()

    const trigger = getByRole('button', { name: 'Right-click area' })
    expect(trigger).not.toHaveAttribute('aria-haspopup')
    expect(trigger).not.toHaveAttribute('aria-expanded')

    await fireEvent.contextMenu(trigger)
    await fireEvent.keyDown(trigger, { key: 'F10', shiftKey: true })
    await tick()

    expect(queryByRole('menu')).toBeNull()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('closes an open menu when disabled', async () => {
    const { getByRole, queryByRole, rerender } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
    })
    await tick()

    await fireEvent.contextMenu(getByRole('button', { name: 'Right-click area' }))
    await tick()
    expect(getByRole('menu')).toBeInTheDocument()

    await rerender({ disabled: true })
    await tick()

    expect(queryByRole('menu')).toBeNull()
  })

  it('updates its bound open state and item actions', async () => {
    const { getByRole, getByText, getByTestId, queryByRole } = render(ContextMenuHarness)
    await tick()

    expect(getByTestId('state')).toHaveTextContent('closed')

    await fireEvent.click(getByText('Toggle externally'))
    await tick()

    expect(getByTestId('state')).toHaveTextContent('open')
    expect(getByRole('menu', { name: 'Controlled actions' })).toBeInTheDocument()

    await fireEvent.click(getByRole('menuitem', { name: 'Copy' }))
    await tick()

    expect(getByTestId('selected')).toHaveTextContent('copy')
    expect(getByTestId('state')).toHaveTextContent('closed')
    expect(queryByRole('menu')).toBeNull()

    const target = getByRole('button', { name: 'Target area' })
    await fireEvent.contextMenu(target)
    await tick()

    expect(getByTestId('state')).toHaveTextContent('open')
    expect(getByRole('menu')).toBeInTheDocument()
  })

  it('merges custom classes, style, and native attributes', async () => {
    const { getByRole } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
      class: 'custom-menu',
      style: 'max-width: 240px',
      id: 'document-menu',
      'data-testid': 'context-menu',
    })
    await tick()

    await fireEvent.contextMenu(getByRole('button', { name: 'Right-click area' }))
    await tick()

    const menu = getByRole('menu', { name: 'Actions' })
    expect(menu).toHaveClass('custom-menu', 'context-menu')
    expect(menu).toHaveAttribute('id', 'document-menu')
    expect(menu).toHaveAttribute('data-testid', 'context-menu')
    expect(menu.getAttribute('style')).toContain('max-width: 240px')
  })

  it('supports overriding built-in classes', async () => {
    const { getByRole } = render(ContextMenu, {
      trigger: triggerSnippet(),
      children: menuSnippet(),
      label: 'Actions',
      class: 'custom-menu',
      overrideClasses: true,
    })
    await tick()

    await fireEvent.contextMenu(getByRole('button', { name: 'Right-click area' }))
    await tick()

    const menu = getByRole('menu', { name: 'Actions' })
    expect(menu).toHaveClass('custom-menu', 'dropdown')
    expect(menu).not.toHaveClass('context-menu')
  })
})
