<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { tick } from 'svelte'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import {
    addDays,
    addMonths,
    buildMonthWeeks,
    getWeekdayNames,
    isSameDay,
    isSameMonth,
    startOfDay,
    startOfMonth,
    toDateKey,
    type WeekStartsOn,
  } from '../date'
  import '../styles/Calendar.css'

  export type CalendarProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> &
    BlueniteProps & {
      value?: Date | null
      onSelect?: (date: Date) => void
      onClose?: () => void
      label?: string
      locale?: string
      weekStartsOn?: WeekStartsOn
    }

  let {
    value = $bindable(null),
    onSelect,
    onClose,
    label = 'Calendar',
    locale,
    weekStartsOn = 0,
    class: _class,
    overrideClasses,
    ...rest
  }: CalendarProps = $props()

  const today = startOfDay(new Date())

  let viewMonth = $state(startOfMonth(value ?? today))
  let focusedDate = $state(initialFocusDate())
  let gridNode = $state<HTMLTableElement | null>(null)

  let className = $derived(cn(_class, 'calendar', { override: overrideClasses }))
  let weeks = $derived(buildMonthWeeks(viewMonth, weekStartsOn))
  let weekdayNames = $derived(getWeekdayNames(locale, weekStartsOn))
  let monthFormatter = $derived(new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }))
  let dayFormatter = $derived(new Intl.DateTimeFormat(locale, { dateStyle: 'full' }))
  let monthLabel = $derived(monthFormatter.format(viewMonth))

  function initialFocusDate(): Date {
    if (value && isSameMonth(value, viewMonth)) return startOfDay(value)
    return startOfMonth(viewMonth)
  }

  async function moveFocus(date: Date) {
    focusedDate = startOfDay(date)
    if (!isSameMonth(focusedDate, viewMonth)) {
      viewMonth = startOfMonth(focusedDate)
    }

    await tick()
    gridNode?.querySelector<HTMLButtonElement>(`[data-date="${toDateKey(focusedDate)}"]`)?.focus()
  }

  function changeMonth(amount: number) {
    void moveFocus(addMonths(focusedDate, amount))
  }

  function select(date: Date) {
    const selected = startOfDay(date)
    value = selected
    focusedDate = selected
    if (!isSameMonth(selected, viewMonth)) {
      viewMonth = startOfMonth(selected)
    }
    onSelect?.(selected)
  }

  function handleKeydown(event: KeyboardEvent) {
    const offset = (focusedDate.getDay() - weekStartsOn + 7) % 7

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault()
        moveFocus(addDays(focusedDate, -1))
        break
      case 'ArrowRight':
        event.preventDefault()
        moveFocus(addDays(focusedDate, 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        moveFocus(addDays(focusedDate, -7))
        break
      case 'ArrowDown':
        event.preventDefault()
        moveFocus(addDays(focusedDate, 7))
        break
      case 'Home':
        event.preventDefault()
        moveFocus(addDays(focusedDate, -offset))
        break
      case 'End':
        event.preventDefault()
        moveFocus(addDays(focusedDate, 6 - offset))
        break
      case 'PageUp':
        event.preventDefault()
        changeMonth(-1)
        break
      case 'PageDown':
        event.preventDefault()
        changeMonth(1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        select(focusedDate)
        break
      case 'Escape':
        if (onClose) {
          event.preventDefault()
          onClose()
        }
        break
    }
  }
</script>

<div class={className} {...rest}>
  <div class="calendar-header">
    <button
      type="button"
      class="calendar-nav"
      aria-label="Previous month"
      onclick={() => changeMonth(-1)}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <polyline points="15 18 9 12 15 6"></polyline>
      </svg>
    </button>

    <div class="calendar-title" aria-live="polite">{monthLabel}</div>

    <button
      type="button"
      class="calendar-nav"
      aria-label="Next month"
      onclick={() => changeMonth(1)}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    </button>
  </div>

  <table class="calendar-grid" role="grid" aria-label={label} bind:this={gridNode}>
    <thead>
      <tr>
        {#each weekdayNames as weekday (weekday.full)}
          <th scope="col">
            <abbr title={weekday.full}>{weekday.short}</abbr>
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each weeks as week (toDateKey(week[0]))}
        <tr>
          {#each week as day (toDateKey(day))}
            {@const isSelected = !!value && isSameDay(day, value)}
            {@const isOutside = !isSameMonth(day, viewMonth)}
            {@const isToday = isSameDay(day, today)}
            <td role="gridcell" aria-selected={isSelected}>
              <button
                type="button"
                class="calendar-day"
                class:is-outside={isOutside}
                class:is-selected={isSelected}
                class:is-today={isToday}
                tabindex={isSameDay(day, focusedDate) ? 0 : -1}
                data-date={toDateKey(day)}
                aria-label={dayFormatter.format(day)}
                aria-current={isToday ? 'date' : undefined}
                onfocus={() => (focusedDate = day)}
                onclick={() => select(day)}
                onkeydown={handleKeydown}
              >
                {day.getDate()}
              </button>
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
