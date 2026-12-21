<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { tick } from 'svelte'
  import type { BlueniteProps } from '../types'
  import type { WeekStartsOn } from '../date'
  import Input from './Input.svelte'
  import Dropdown from './Dropdown.svelte'
  import Calendar from './Calendar.svelte'
  import '../styles/DatePicker.css'

  export type DatePickerProps = Omit<HTMLInputAttributes, 'value' | 'onchange'> &
    BlueniteProps & {
      value?: Date | null
      label?: string
      placeholder?: string
      locale?: string
      weekStartsOn?: WeekStartsOn
      calendarLabel?: string
    }

  let {
    value = $bindable(null),
    label,
    placeholder = 'Select a date',
    locale,
    weekStartsOn = 0,
    calendarLabel,
    id,
    disabled = false,
    class: _class,
    overrideClasses,
    ...rest
  }: DatePickerProps = $props()

  let generatedId = $props.id()
  let inputId = $derived(id ?? `date-picker-input-${generatedId}`)
  let calendarId = `date-picker-calendar-${generatedId}`
  let open = $state(false)
  let inputNode = $state<HTMLInputElement | null>(null)
  let rootNode = $state<HTMLDivElement | null>(null)

  let formatter = $derived(new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }))
  let displayValue = $derived(value ? formatter.format(value) : '')

  function openCalendar() {
    if (disabled || open) return
    open = true
  }

  function closeCalendar(returnFocus = false) {
    if (!open) return
    open = false
    if (returnFocus) {
      tick().then(() => inputNode?.focus())
    }
  }

  function toggle() {
    if (open) {
      closeCalendar()
    } else {
      openCalendar()
    }
  }

  function handleInputKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      closeCalendar(true)
      return
    }
    if (!open && (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown')) {
      event.preventDefault()
      openCalendar()
    }
  }

  function handleSelect(date: Date) {
    value = date
    closeCalendar(true)
  }

  $effect(() => {
    if (!open) return
    tick().then(() => {
      rootNode?.querySelector<HTMLButtonElement>('.calendar-day[tabindex="0"]')?.focus()
    })
  })
</script>

<div class="date-picker" bind:this={rootNode}>
  <Input
    bind:ref={inputNode}
    id={inputId}
    {label}
    {placeholder}
    {disabled}
    readonly
    autocomplete="off"
    value={displayValue}
    class={_class}
    {overrideClasses}
    aria-haspopup="grid"
    aria-expanded={open}
    aria-controls={open ? calendarId : undefined}
    aria-label={label ? undefined : (calendarLabel ?? 'Choose a date')}
    onclick={toggle}
    onkeydown={handleInputKeydown}
    {...rest}
  />

  <Dropdown bind:open anchor={inputNode} placement="bottom-start" onClose={() => (open = false)}>
    <div id={calendarId}>
      <Calendar
        {value}
        label={calendarLabel ?? label ?? 'Choose a date'}
        {locale}
        {weekStartsOn}
        onSelect={handleSelect}
        onClose={() => closeCalendar(true)}
      />
    </div>
  </Dropdown>
</div>
