export type Theme = 'light' | 'dark'

export const colorThemes = [
  'default',
  'monochrome',
  'professional',
  'warm',
  'forest',
  'high-contrast',
  'material',
] as const

export type BuiltInColorTheme = (typeof colorThemes)[number]
export type ColorTheme = BuiltInColorTheme | (string & Record<never, never>)

const isBrowser = typeof window !== 'undefined'
const THEME_STORAGE_KEY = 'bluenite-theme'
const COLOR_THEME_STORAGE_KEY = 'bluenite-color-theme'
const COLOR_THEME_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const COLOR_THEME_NAME_MAX_LENGTH = 64
const TRANSITION_BLOCKER_ATTRIBUTE = 'data-bluenite-theme-transition'

let transitionBlocker: HTMLStyleElement | null = null
let transitionBlockerTimer: ReturnType<typeof setTimeout> | undefined

function getInitialTheme(): Theme {
  if (!isBrowser) return 'dark'
  try {
    const stored = localStorage?.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
    if (typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
  } catch {
    // Storage and matchMedia can be unavailable in restricted browsing contexts.
  }
  return 'dark'
}

function isValidColorTheme(value: unknown): value is ColorTheme {
  return (
    typeof value === 'string' &&
    value.length <= COLOR_THEME_NAME_MAX_LENGTH &&
    COLOR_THEME_NAME_PATTERN.test(value)
  )
}

function getInitialColorTheme(): ColorTheme {
  if (!isBrowser) return 'default'
  try {
    const stored = localStorage?.getItem(COLOR_THEME_STORAGE_KEY)
    if (isValidColorTheme(stored)) return stored
  } catch {
    // Storage can be unavailable in restricted browsing contexts.
  }
  return 'default'
}

export const theme = $state({
  value: getInitialTheme(),
})

export const colorTheme = $state<{ value: ColorTheme }>({
  value: getInitialColorTheme(),
})

// Chromium can render intermediate colors when theme classes swap while color
// transitions are running. Disable transitions until the new theme is committed.
function startTransitionBlock(): boolean {
  if (!document.head) return false
  if (transitionBlocker && !transitionBlocker.isConnected) {
    transitionBlocker = null
  }
  if (!transitionBlocker) {
    transitionBlocker = document.createElement('style')
    transitionBlocker.setAttribute(TRANSITION_BLOCKER_ATTRIBUTE, '')
    transitionBlocker.textContent = '*, *::before, *::after { transition: none !important; }'
    document.head.appendChild(transitionBlocker)
  }
  if (transitionBlockerTimer !== undefined) {
    clearTimeout(transitionBlockerTimer)
    transitionBlockerTimer = undefined
  }
  return true
}

function endTransitionBlock(): void {
  // Commit the new theme colors before transitions are restored.
  void document.documentElement.offsetHeight
  transitionBlockerTimer = setTimeout(() => {
    transitionBlocker?.remove()
    transitionBlocker = null
    transitionBlockerTimer = undefined
  }, 0)
}

export function applyTheme(value: Theme): void {
  if (!isBrowser) return
  const blocked = startTransitionBlock()
  try {
    if (value === 'light') {
      document.documentElement.classList.add('light')
      document.documentElement.classList.remove('dark')
    } else {
      document.documentElement.classList.remove('light')
      document.documentElement.classList.add('dark')
    }
    theme.value = value
    try {
      localStorage?.setItem(THEME_STORAGE_KEY, value)
    } catch {
      // Persisting the preference is best-effort in restricted contexts.
    }
  } finally {
    if (blocked) endTransitionBlock()
  }
}

export function applyColorTheme(value: ColorTheme): void {
  if (!isValidColorTheme(value)) {
    throw new TypeError(
      `Invalid color theme name "${String(value)}": use lowercase letters, numbers, and single hyphens (max ${COLOR_THEME_NAME_MAX_LENGTH} characters).`,
    )
  }
  if (!isBrowser) return
  const blocked = startTransitionBlock()
  try {
    document.documentElement.dataset.colorTheme = value
    colorTheme.value = value
    try {
      localStorage?.setItem(COLOR_THEME_STORAGE_KEY, value)
    } catch {
      // Persisting the preference is best-effort in restricted contexts.
    }
  } finally {
    if (blocked) endTransitionBlock()
  }
}

export const setTheme = (value: Theme): void => {
  applyTheme(value)
}

export const toggleTheme = (): void => {
  applyTheme(theme.value === 'light' ? 'dark' : 'light')
}

export const setColorTheme = (value: ColorTheme): void => {
  applyColorTheme(value)
}

export const initTheme = (): void => {
  applyTheme(theme.value)
  applyColorTheme(colorTheme.value)
}
