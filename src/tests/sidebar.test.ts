import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/svelte'
import { createRawSnippet } from 'svelte'
import '@testing-library/jest-dom/vitest'
import Sidebar from '../lib/ui/Sidebar.svelte'

function textSnippet(html: string) {
  return createRawSnippet(() => ({ render: () => html }))
}

afterEach(() => {
  cleanup()
})

describe('Sidebar', () => {
  it('renders a labelled complementary landmark', () => {
    const { container } = render(Sidebar, { label: 'Settings' })

    const aside = container.querySelector('aside')
    expect(aside).not.toBeNull()
    expect(aside).toHaveAttribute('aria-label', 'Settings')
  })

  it('renders the header, content, and footer in order', () => {
    const { container } = render(Sidebar, {
      label: 'Navigation',
      header: textSnippet('<strong>Brand</strong>'),
      children: textSnippet('<p>Body</p>'),
      footer: textSnippet('<span>Footer</span>'),
    })

    const aside = container.querySelector('aside')!
    expect(aside.children).toHaveLength(3)
    expect(aside.children[0]).toHaveClass('sidebar-header')
    expect(aside.children[1]).toHaveClass('sidebar-content')
    expect(aside.children[2]).toHaveClass('sidebar-footer')
  })

  it('omits regions that are not provided', () => {
    const { container } = render(Sidebar, {
      label: 'Navigation',
      children: textSnippet('<p>Body</p>'),
    })

    const aside = container.querySelector('aside')!
    expect(aside.querySelector('.sidebar-header')).toBeNull()
    expect(aside.querySelector('.sidebar-content')).not.toBeNull()
    expect(aside.querySelector('.sidebar-footer')).toBeNull()
  })

  it('defaults to the left side', () => {
    const { container } = render(Sidebar, { label: 'Navigation' })

    expect(container.querySelector('aside')).toHaveClass('sidebar', 'sidebar-left')
  })

  it('applies the configured side', () => {
    const { container } = render(Sidebar, { label: 'Navigation', side: 'right' })

    expect(container.querySelector('aside')).toHaveClass('sidebar-right')
  })

  it('merges custom classes and supports overriding built-in classes', () => {
    const { container: merged } = render(Sidebar, {
      label: 'Navigation',
      class: 'custom-sidebar',
    })
    expect(merged.querySelector('aside')).toHaveClass('custom-sidebar', 'sidebar')

    cleanup()

    const { container: overridden } = render(Sidebar, {
      label: 'Navigation',
      class: 'custom-sidebar',
      overrideClasses: true,
    })
    expect(overridden.querySelector('.custom-sidebar')).toBeInTheDocument()
    expect(overridden.querySelector('.sidebar')).toBeNull()
  })

  it('forwards native attributes', () => {
    const { container } = render(Sidebar, { label: 'Navigation', id: 'app-sidebar' })

    expect(container.querySelector('aside')).toHaveAttribute('id', 'app-sidebar')
  })
})
