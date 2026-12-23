import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { createRawSnippet } from 'svelte'
import '@testing-library/jest-dom/vitest'
import Form from '../lib/ui/Form.svelte'
import FormActions from '../lib/ui/FormActions.svelte'
import FormField from '../lib/ui/FormField.svelte'
import FormRow from '../lib/ui/FormRow.svelte'
import FormSection from '../lib/ui/FormSection.svelte'

function textSnippet(html: string) {
  return createRawSnippet(() => ({ render: () => html }))
}

afterEach(() => {
  cleanup()
})

describe('Form', () => {
  it('renders a form with a configurable gap and children', () => {
    const { container } = render(Form, {
      gap: 1.5,
      children: textSnippet('<p>Form body</p>'),
    })

    const form = container.querySelector('form')!
    expect(form).toHaveClass('form')
    expect(form.getAttribute('style')).toContain('--form-gap: 1.5rem')
    expect(form).toHaveTextContent('Form body')
  })

  it('prevents default submission and calls onSubmit and native onsubmit', async () => {
    let prevented = false
    const onSubmit = vi.fn((event: Event) => {
      prevented = event.defaultPrevented
    })
    const onsubmit = vi.fn()
    const { container } = render(Form, {
      onSubmit,
      onsubmit,
      children: textSnippet('<button type="submit">Submit</button>'),
    })

    await fireEvent.submit(container.querySelector('form')!)

    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onsubmit).toHaveBeenCalledOnce()
    expect(prevented).toBe(true)
  })

  it('allows native submission when preventDefault is false', async () => {
    let prevented = true
    const onSubmit = vi.fn((event: Event) => {
      prevented = event.defaultPrevented
    })
    const { container } = render(Form, { preventDefault: false, onSubmit })

    await fireEvent.submit(container.querySelector('form')!)

    expect(onSubmit).toHaveBeenCalledOnce()
    expect(prevented).toBe(false)
  })

  it('merges custom classes, forwards attributes, and supports overrideClasses', () => {
    const { container: merged } = render(Form, {
      class: 'custom-form',
      id: 'profile-form',
      method: 'post',
      action: '/profile',
      'data-testid': 'form',
      style: 'max-width: 480px',
    })

    const form = merged.querySelector('form')!
    expect(form).toHaveClass('form', 'custom-form')
    expect(form).toHaveAttribute('id', 'profile-form')
    expect(form).toHaveAttribute('method', 'post')
    expect(form).toHaveAttribute('action', '/profile')
    expect(form).toHaveAttribute('data-testid', 'form')
    expect(form.getAttribute('style')).toContain('max-width: 480px')
    cleanup()

    const { container: overridden } = render(Form, {
      class: 'custom-form',
      overrideClasses: true,
    })

    expect(overridden.querySelector('.custom-form')).not.toBeNull()
    expect(overridden.querySelector('.form')).toBeNull()
  })
})

describe('FormSection', () => {
  it('renders an accessible fieldset with title, description, and body', () => {
    const { container } = render(FormSection, {
      title: 'Account',
      description: 'Your account details.',
      gap: 1.25,
      children: textSnippet('<div data-testid="fields">Fields</div>'),
    })

    const section = container.querySelector('fieldset')!
    expect(section).toHaveClass('form-section')
    expect(section).not.toHaveAttribute('aria-label')
    expect(section.querySelector('legend')).toHaveTextContent('Account')
    expect(section.querySelector('.form-section-description')).toHaveTextContent(
      'Your account details.',
    )
    expect(section.querySelector('.form-section-body')).toContainElement(
      container.querySelector('[data-testid="fields"]'),
    )
    expect(section.getAttribute('style')).toContain('--form-section-gap: 1.25rem')
  })

  it('forwards disabled and native attributes', () => {
    const { container } = render(FormSection, {
      disabled: true,
      id: 'preferences',
      'data-testid': 'section',
      children: textSnippet('<p>Body</p>'),
    })

    const section = container.querySelector('fieldset')!
    expect(section).toBeDisabled()
    expect(section).toHaveAttribute('id', 'preferences')
    expect(section).toHaveAttribute('data-testid', 'section')
  })

  it('omits the legend when no title is provided', () => {
    const { container } = render(FormSection, {
      children: textSnippet('<p>Body</p>'),
    })

    expect(container.querySelector('legend')).toBeNull()
  })

  it('merges custom classes and supports overrideClasses', () => {
    const { container: merged } = render(FormSection, {
      title: 'Merged',
      class: 'custom-section',
    })
    expect(merged.querySelector('fieldset')).toHaveClass('form-section', 'custom-section')
    cleanup()

    const { container: overridden } = render(FormSection, {
      title: 'Overridden',
      class: 'custom-section',
      overrideClasses: true,
    })
    expect(overridden.querySelector('.custom-section')).not.toBeNull()
    expect(overridden.querySelector('.form-section')).toBeNull()
  })
})

describe('FormRow', () => {
  it('renders a responsive grid with configured columns and gap', () => {
    const { container } = render(FormRow, {
      columns: 3,
      gap: 0.75,
      children: textSnippet('<div>One</div><div>Two</div>'),
    })

    const row = container.querySelector('.form-row')!
    expect(row).toHaveClass('form-row')
    expect(row.getAttribute('style')).toContain('--form-row-columns: 3')
    expect(row.getAttribute('style')).toContain('--form-row-gap: 0.75rem')
    expect(row).toHaveTextContent('One')
  })

  it('defaults to two columns and one rem gap', () => {
    const { container } = render(FormRow)

    const row = container.querySelector('.form-row')!
    expect(row.getAttribute('style')).toContain('--form-row-columns: 2')
    expect(row.getAttribute('style')).toContain('--form-row-gap: 1rem')
  })

  it('throws for invalid column counts', () => {
    expect(() => render(FormRow, { columns: 0 })).toThrow(RangeError)
    cleanup()
    expect(() => render(FormRow, { columns: 1.5 })).toThrow(RangeError)
  })

  it('merges custom classes and supports overrideClasses', () => {
    const { container: merged } = render(FormRow, { class: 'custom-row' })
    expect(merged.querySelector('.form-row')).toHaveClass('form-row', 'custom-row')
    cleanup()

    const { container: overridden } = render(FormRow, {
      class: 'custom-row',
      overrideClasses: true,
    })
    expect(overridden.querySelector('.custom-row')).not.toBeNull()
    expect(overridden.querySelector('.form-row')).toBeNull()
  })
})

describe('FormField', () => {
  it('renders a label linked to a control, helper text, and children', () => {
    const { container, getByText } = render(FormField, {
      label: 'Email',
      htmlFor: 'email',
      required: true,
      helperText: 'We never share your email.',
      children: textSnippet('<input id="email" />'),
    })

    const label = container.querySelector('label')!
    expect(label).toHaveAttribute('for', 'email')
    expect(label).toHaveClass('input-label', 'form-field-label')
    expect(getByText('*')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('.form-field-required')).not.toBeNull()

    const helper = container.querySelector('.form-field-helper')!
    expect(helper).toHaveTextContent('We never share your email.')
    expect(helper).toHaveAttribute('id', 'email-helper')
    expect(container.querySelector('input#email')).not.toBeNull()
  })

  it('shows optional text only when not required', () => {
    const { container: optional } = render(FormField, { label: 'Bio', optional: true })
    expect(optional.querySelector('.form-field-optional')).toHaveTextContent('Optional')
    cleanup()

    const { container: both } = render(FormField, {
      label: 'Bio',
      optional: true,
      required: true,
    })
    expect(both.querySelector('.form-field-required')).not.toBeNull()
    expect(both.querySelector('.form-field-optional')).toBeNull()
  })

  it('shows the error instead of helper text', () => {
    const { container } = render(FormField, {
      label: 'Email',
      htmlFor: 'email',
      error: 'Email is required.',
      helperText: 'Helper text',
    })

    const error = container.querySelector('.form-field-error')!
    expect(error).toHaveTextContent('Email is required.')
    expect(error).toHaveAttribute('id', 'email-error')
    expect(error).toHaveClass('input-error')
    expect(container.querySelector('.form-field-helper')).toBeNull()
  })

  it('omits the label and messages when not provided', () => {
    const { container } = render(FormField, {
      children: textSnippet('<input aria-label="Unlabelled" />'),
    })

    expect(container.querySelector('label')).toBeNull()
    expect(container.querySelector('.form-field-error')).toBeNull()
    expect(container.querySelector('.form-field-helper')).toBeNull()
  })

  it('merges custom classes, forwards attributes, and supports overrideClasses', () => {
    const { container: merged } = render(FormField, {
      label: 'Merged',
      class: 'custom-field',
      'data-testid': 'field',
    })
    const field = merged.querySelector('.form-field')!
    expect(field).toHaveClass('form-field', 'custom-field')
    expect(field).toHaveAttribute('data-testid', 'field')
    cleanup()

    const { container: overridden } = render(FormField, {
      label: 'Overridden',
      class: 'custom-field',
      overrideClasses: true,
    })
    expect(overridden.querySelector('.custom-field')).not.toBeNull()
    expect(overridden.querySelector('.form-field')).toBeNull()
  })
})

describe('FormActions', () => {
  it('renders actions aligned to the end with a divider by default', () => {
    const { container } = render(FormActions, {
      children: textSnippet('<button type="submit">Save</button>'),
    })

    const actions = container.querySelector('.form-actions')!
    expect(actions).toHaveClass('form-actions', 'form-actions-end', 'form-actions-divider')
    expect(actions).toContainElement(container.querySelector('button'))
  })

  it('supports alignment and disabling the divider', () => {
    const { container } = render(FormActions, {
      align: 'between',
      divider: false,
    })

    const actions = container.querySelector('.form-actions')!
    expect(actions).toHaveClass('form-actions-between')
    expect(actions).not.toHaveClass('form-actions-divider')
  })

  it('merges custom classes, forwards attributes, and supports overrideClasses', () => {
    const { container: merged } = render(FormActions, {
      class: 'custom-actions',
      'data-testid': 'actions',
    })
    const actions = merged.querySelector('.form-actions')!
    expect(actions).toHaveClass('form-actions', 'custom-actions')
    expect(actions).toHaveAttribute('data-testid', 'actions')
    cleanup()

    const { container: overridden } = render(FormActions, {
      class: 'custom-actions',
      overrideClasses: true,
    })
    expect(overridden.querySelector('.custom-actions')).not.toBeNull()
    expect(overridden.querySelector('.form-actions')).toBeNull()
  })
})
