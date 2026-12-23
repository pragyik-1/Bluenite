import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { createRawSnippet, tick } from 'svelte'
import '@testing-library/jest-dom/vitest'
import Popover from '../lib/ui/Popover.svelte'

function triggerSnippet() {
  return createRawSnippet(() => ({
    render: () => '<button type="button">Toggle</button>',
  }))
}

function contentSnippet(html = '<p>Popover content</p>') {
  return createRawSnippet(() => ({ render: () => html }))
}

afterEach(() => {
  cleanup()
})

describe('Popover', () => {
  it('toggles on click and exposes the dialog relationship', async () => {
    const { container, getByRole, queryByRole } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet(),
      label: 'Filters',
    })
    await tick()

    const trigger = container.querySelector('button')!
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')

    await fireEvent.click(trigger)
    await tick()

    const popover = getByRole('dialog', { name: 'Filters' })
    expect(popover).toHaveTextContent('Popover content')
    expect(popover.querySelector('.popover-arrow')).toBeNull()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', popover.id)

    await fireEvent.click(trigger)
    await tick()

    expect(queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens on ArrowDown', async () => {
    const { container, getByRole } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet(),
      label: 'Details',
    })
    await tick()

    await fireEvent.keyDown(container.querySelector('button')!, { key: 'ArrowDown' })
    await tick()

    expect(getByRole('dialog', { name: 'Details' })).toBeInTheDocument()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    const { container, getByRole, queryByRole } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet(),
      label: 'Details',
    })
    await tick()

    const trigger = container.querySelector('button')!
    trigger.focus()
    await fireEvent.click(trigger)
    await tick()

    const popover = getByRole('dialog', { name: 'Details' })
    expect(popover).toHaveFocus()

    await fireEvent.keyDown(popover, { key: 'Escape' })
    await tick()

    expect(queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('closes when pointer down happens outside', async () => {
    const { container, getByRole, queryByRole } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet(),
      label: 'Details',
    })
    await tick()

    const trigger = container.querySelector('button')!
    await fireEvent.click(trigger)
    await tick()
    expect(getByRole('dialog')).toBeInTheDocument()

    await fireEvent.pointerDown(document.body)
    await tick()

    expect(queryByRole('dialog')).toBeNull()
  })

  it('does not open or expose trigger ARIA when disabled', async () => {
    const { container, queryByRole } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet(),
      label: 'Details',
      disabled: true,
    })
    await tick()

    const trigger = container.querySelector('button')!
    expect(trigger).not.toHaveAttribute('aria-expanded')
    expect(trigger).not.toHaveAttribute('aria-haspopup')

    await fireEvent.click(trigger)
    await tick()

    expect(queryByRole('dialog')).toBeNull()
  })

  it('closes an open popover when disabled', async () => {
    const { queryByRole } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet(),
      label: 'Details',
      open: true,
      disabled: true,
    })
    await tick()

    expect(queryByRole('dialog')).toBeNull()
  })

  it('shows a tooltip on hover and describes the trigger with it', async () => {
    const { container, queryByRole } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet('<span>Helpful tooltip</span>'),
      interaction: 'hover',
    })
    await tick()

    const trigger = container.querySelector('button')!
    expect(queryByRole('tooltip')).toBeNull()
    expect(trigger).not.toHaveAttribute('aria-expanded')
    expect(trigger).not.toHaveAttribute('aria-haspopup')

    await fireEvent.mouseEnter(trigger)
    await tick()

    const tooltip = queryByRole('tooltip')!
    expect(tooltip).toHaveTextContent('Helpful tooltip')
    expect(tooltip).toHaveClass('popover-tooltip')
    expect(tooltip.querySelector('.popover-arrow')).not.toBeNull()
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id)

    await fireEvent.mouseLeave(trigger)
    await tick()

    expect(queryByRole('tooltip')).toBeNull()
    expect(trigger).not.toHaveAttribute('aria-describedby')
  })

  it('shows a tooltip on focus and hides it on blur', async () => {
    const { container, queryByRole } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet('<span>Helpful tooltip</span>'),
      interaction: 'hover',
    })
    await tick()

    const trigger = container.querySelector('button')!

    await fireEvent.focusIn(trigger)
    await tick()
    expect(queryByRole('tooltip')).toBeInTheDocument()

    await fireEvent.focusOut(trigger, { relatedTarget: document.body })
    await tick()
    expect(queryByRole('tooltip')).toBeNull()
  })

  it('supports custom roles such as menu', async () => {
    const { container, getByRole } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet('<button>Action</button>'),
      role: 'menu',
      label: 'Actions',
    })
    await tick()

    const trigger = container.querySelector('button')!
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu')

    await fireEvent.click(trigger)
    await tick()

    expect(getByRole('menu', { name: 'Actions' })).toBeInTheDocument()
  })

  it('merges custom classes and supports overriding built-in classes', async () => {
    const { container, getByRole, unmount } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet(),
      label: 'Details',
      class: 'custom-popover',
    })
    await tick()

    await fireEvent.click(container.querySelector('button')!)
    await tick()

    expect(getByRole('dialog')).toHaveClass('custom-popover', 'popover', 'dropdown')

    unmount()

    const { container: overridden, getByRole: getOverridden } = render(Popover, {
      trigger: triggerSnippet(),
      children: contentSnippet(),
      label: 'Details',
      class: 'custom-popover',
      overrideClasses: true,
    })
    await tick()

    await fireEvent.click(overridden.querySelector('button')!)
    await tick()

    const popover = getOverridden('dialog')
    expect(popover).toHaveClass('custom-popover', 'dropdown')
    expect(popover).not.toHaveClass('popover')
  })
})
