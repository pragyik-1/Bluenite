import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { createRawSnippet, tick } from 'svelte'
import '@testing-library/jest-dom/vitest'
import Tabs from '../lib/ui/Tabs.svelte'
import type { TabItem } from '../lib/ui/Tabs.svelte'
import TabsHarness from './fixtures/TabsHarness.svelte'

const items: TabItem[] = [
  { value: 'account', label: 'Account' },
  { value: 'security', label: 'Security', disabled: true },
  { value: 'notifications', label: 'Notifications' },
]

function panelSnippet() {
  return createRawSnippet<[TabItem]>((getItem) => ({
    render: () => `<p data-testid="panel">${getItem().label} panel</p>`,
  }))
}

afterEach(() => {
  cleanup()
})

describe('Tabs', () => {
  it('renders an accessible tablist with the first enabled tab selected', () => {
    const { getByRole, getByTestId, container } = render(Tabs, {
      items,
      label: 'Settings',
      children: panelSnippet(),
    })

    const tablist = getByRole('tablist', { name: 'Settings' })
    expect(tablist).toHaveAttribute('aria-orientation', 'horizontal')

    const account = getByRole('tab', { name: 'Account' })
    const security = getByRole('tab', { name: 'Security' })
    const notifications = getByRole('tab', { name: 'Notifications' })

    expect(account).toHaveAttribute('aria-selected', 'true')
    expect(account).toHaveAttribute('tabindex', '0')
    expect(security).toBeDisabled()
    expect(security).toHaveAttribute('aria-selected', 'false')
    expect(notifications).toHaveAttribute('aria-selected', 'false')
    expect(notifications).toHaveAttribute('tabindex', '-1')

    const panel = getByRole('tabpanel', { name: 'Account' })
    expect(getByTestId('panel')).toHaveTextContent('Account panel')
    expect(panel).toHaveAttribute('aria-labelledby', account.id)
    expect(account).toHaveAttribute('aria-controls', panel.id)
    expect(container.querySelector('.tabs')).not.toHaveClass('tabs-vertical')
  })

  it('skips disabled tabs when choosing a default', () => {
    const { getByRole } = render(Tabs, {
      items: [
        { value: 'disabled', label: 'Disabled', disabled: true },
        { value: 'enabled', label: 'Enabled' },
      ],
    })

    const enabled = getByRole('tab', { name: 'Enabled' })
    expect(enabled).toHaveAttribute('aria-selected', 'true')
    expect(enabled).toHaveAttribute('tabindex', '0')
  })

  it('selects tabs on click and updates the active panel', async () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(Tabs, {
      items,
      label: 'Settings',
      children: panelSnippet(),
      onValueChange,
    })

    const notifications = getByRole('tab', { name: 'Notifications' })
    await fireEvent.click(notifications)
    await tick()

    expect(onValueChange).toHaveBeenCalledWith('notifications')
    expect(notifications).toHaveAttribute('aria-selected', 'true')
    expect(notifications).toHaveAttribute('tabindex', '0')
    expect(getByRole('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'false')
    expect(getByRole('tabpanel', { name: 'Notifications' })).toBeInTheDocument()

    onValueChange.mockClear()
    await fireEvent.click(notifications)
    await tick()

    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('does not select disabled tabs on click', async () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(Tabs, { items, onValueChange })

    const security = getByRole('tab', { name: 'Security' })
    await fireEvent.click(security)

    expect(security).toHaveAttribute('aria-selected', 'false')
    expect(getByRole('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'true')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('supports keyboard navigation and wraps over disabled tabs', async () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(Tabs, {
      items,
      label: 'Settings',
      children: panelSnippet(),
      onValueChange,
    })

    const account = getByRole('tab', { name: 'Account' })
    account.focus()
    await fireEvent.keyDown(account, { key: 'ArrowRight' })
    await tick()

    const notifications = getByRole('tab', { name: 'Notifications' })
    expect(notifications).toHaveFocus()
    expect(notifications).toHaveAttribute('aria-selected', 'true')
    expect(onValueChange).toHaveBeenLastCalledWith('notifications')

    await fireEvent.keyDown(notifications, { key: 'ArrowRight' })
    await tick()

    expect(account).toHaveFocus()
    expect(account).toHaveAttribute('aria-selected', 'true')
    expect(onValueChange).toHaveBeenLastCalledWith('account')

    await fireEvent.keyDown(account, { key: 'End' })
    await tick()
    expect(notifications).toHaveFocus()

    await fireEvent.keyDown(notifications, { key: 'Home' })
    await tick()
    expect(account).toHaveFocus()
  })

  it('uses vertical arrow keys when vertical', async () => {
    const { getByRole, container } = render(Tabs, {
      items,
      label: 'Settings',
      orientation: 'vertical',
      children: panelSnippet(),
    })

    expect(container.querySelector('.tabs')).toHaveClass('tabs-vertical')
    expect(getByRole('tablist', { name: 'Settings' })).toHaveAttribute(
      'aria-orientation',
      'vertical',
    )

    const account = getByRole('tab', { name: 'Account' })
    account.focus()
    await fireEvent.keyDown(account, { key: 'ArrowDown' })
    await tick()

    const notifications = getByRole('tab', { name: 'Notifications' })
    expect(notifications).toHaveFocus()
    expect(notifications).toHaveAttribute('aria-selected', 'true')

    await fireEvent.keyDown(notifications, { key: 'ArrowUp' })
    await tick()

    expect(account).toHaveFocus()
    expect(account).toHaveAttribute('aria-selected', 'true')
  })

  it('honors an initial value and falls back from disabled values', () => {
    const { getByRole, unmount } = render(Tabs, {
      items,
      value: 'notifications',
      children: panelSnippet(),
    })

    expect(getByRole('tab', { name: 'Notifications' })).toHaveAttribute('aria-selected', 'true')
    expect(getByRole('tabpanel', { name: 'Notifications' })).toBeInTheDocument()

    unmount()

    const { getByRole: getFallback } = render(Tabs, {
      items,
      value: 'security',
      children: panelSnippet(),
    })

    expect(getFallback('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'true')
    expect(getFallback('tab', { name: 'Security' })).toHaveAttribute('aria-selected', 'false')
  })

  it('updates its bound value and reacts to external changes', async () => {
    const { getByRole, getByText, getByTestId } = render(TabsHarness)

    expect(getByTestId('value')).toHaveTextContent('first')
    expect(getByTestId('panel')).toHaveTextContent('First panel')

    await fireEvent.click(getByText('Select second'))
    await tick()

    expect(getByTestId('value')).toHaveTextContent('second')
    expect(getByRole('tab', { name: 'Second' })).toHaveAttribute('aria-selected', 'true')
    expect(getByTestId('panel')).toHaveTextContent('Second panel')

    await fireEvent.click(getByRole('tab', { name: 'First' }))
    await tick()

    expect(getByTestId('value')).toHaveTextContent('first')
    expect(getByTestId('panel')).toHaveTextContent('First panel')
  })

  it('merges custom classes, style, and native attributes', () => {
    const { container } = render(Tabs, {
      items,
      class: 'custom-tabs',
      style: 'max-width: 480px',
      id: 'settings-tabs',
      'data-testid': 'tabs',
    })

    const root = container.querySelector('.tabs')!
    expect(root).toHaveClass('custom-tabs')
    expect(root).toHaveAttribute('id', 'settings-tabs')
    expect(root).toHaveAttribute('data-testid', 'tabs')
    expect(root.getAttribute('style')).toContain('max-width: 480px')
  })

  it('supports overriding built-in classes', () => {
    const { container } = render(Tabs, {
      items,
      class: 'custom-tabs',
      overrideClasses: true,
    })

    expect(container.querySelector('.custom-tabs')).not.toBeNull()
    expect(container.querySelector('.tabs')).toBeNull()
  })

  it('validates tab items', () => {
    expect(() => render(Tabs, { items: [] })).toThrow(RangeError)
    cleanup()

    expect(() =>
      render(Tabs, {
        items: [
          { value: 'a', label: 'A' },
          { value: 'a', label: 'Duplicate' },
        ],
      }),
    ).toThrow(RangeError)
    cleanup()

    expect(() => render(Tabs, { items: [{ value: '', label: 'Empty value' }] })).toThrow(RangeError)
    cleanup()

    expect(() => render(Tabs, { items: [{ value: 'a', label: '' }] })).toThrow(RangeError)
  })
})
