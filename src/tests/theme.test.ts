import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const TRANSITION_BLOCKER = 'style[data-bluenite-theme-transition]'

async function loadThemeModule() {
  vi.resetModules()
  return import('../lib/theme.svelte')
}

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  document.documentElement.className = ''
  document.documentElement.removeAttribute('data-color-theme')
  document.head.querySelectorAll(TRANSITION_BLOCKER).forEach((element) => element.remove())
})

afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
  document.head.querySelectorAll(TRANSITION_BLOCKER).forEach((element) => element.remove())
})

describe('theme', () => {
  it('applies a theme class and suppresses transitions until the next tick', async () => {
    const { applyTheme, theme } = await loadThemeModule()

    applyTheme('light')

    expect(theme.value).toBe('light')
    expect(document.documentElement.classList.contains('light')).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    const blocker = document.head.querySelector<HTMLStyleElement>(TRANSITION_BLOCKER)
    expect(blocker).not.toBeNull()
    expect(blocker?.textContent).toContain('transition: none !important')

    vi.runAllTimers()

    expect(document.head.querySelector(TRANSITION_BLOCKER)).toBeNull()
  })

  it('reuses a single transition blocker during rapid theme changes', async () => {
    const { applyTheme } = await loadThemeModule()

    applyTheme('light')
    applyTheme('dark')

    expect(document.head.querySelectorAll(TRANSITION_BLOCKER)).toHaveLength(1)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.classList.contains('light')).toBe(false)

    vi.runAllTimers()

    expect(document.head.querySelector(TRANSITION_BLOCKER)).toBeNull()
  })

  it('updates state and localStorage through setTheme', async () => {
    const { setTheme, theme } = await loadThemeModule()

    setTheme('light')

    expect(theme.value).toBe('light')
    expect(document.documentElement.classList.contains('light')).toBe(true)
    expect(localStorage.getItem('bluenite-theme')).toBe('light')
  })

  it('toggles between dark and light', async () => {
    const { setTheme, theme, toggleTheme } = await loadThemeModule()

    setTheme('dark')
    toggleTheme()

    expect(theme.value).toBe('light')
    expect(document.documentElement.classList.contains('light')).toBe(true)
  })

  it('initializes from the stored preference', async () => {
    localStorage.setItem('bluenite-theme', 'light')

    const { initTheme, theme } = await loadThemeModule()
    initTheme()

    expect(theme.value).toBe('light')
    expect(document.documentElement.classList.contains('light')).toBe(true)
  })

  it('applies a color theme and persists it', async () => {
    const { applyColorTheme, colorTheme } = await loadThemeModule()

    applyColorTheme('monochrome')

    expect(colorTheme.value).toBe('monochrome')
    expect(document.documentElement.dataset.colorTheme).toBe('monochrome')
    expect(localStorage.getItem('bluenite-color-theme')).toBe('monochrome')
    expect(document.head.querySelector(TRANSITION_BLOCKER)).not.toBeNull()

    vi.runAllTimers()

    expect(document.head.querySelector(TRANSITION_BLOCKER)).toBeNull()
  })

  it('accepts custom kebab-case color theme names', async () => {
    localStorage.setItem('bluenite-color-theme', 'my-brand-2')

    const { colorTheme, initTheme } = await loadThemeModule()
    initTheme()

    expect(colorTheme.value).toBe('my-brand-2')
    expect(document.documentElement.dataset.colorTheme).toBe('my-brand-2')
  })

  it('falls back to default for invalid stored color themes', async () => {
    localStorage.setItem('bluenite-color-theme', 'Invalid Theme!')

    const { colorTheme, initTheme } = await loadThemeModule()
    initTheme()

    expect(colorTheme.value).toBe('default')
    expect(document.documentElement.dataset.colorTheme).toBe('default')
  })

  it('rejects invalid color theme names without changing state', async () => {
    const { applyColorTheme, colorTheme } = await loadThemeModule()

    applyColorTheme('professional')
    expect(() => applyColorTheme('Bad Theme')).toThrow(TypeError)
    expect(() => applyColorTheme('')).toThrow(TypeError)
    expect(() => applyColorTheme('-leading')).toThrow(TypeError)
    expect(() => applyColorTheme('a'.repeat(65))).toThrow(TypeError)
    expect(colorTheme.value).toBe('professional')
    expect(document.documentElement.dataset.colorTheme).toBe('professional')
  })

  it('reuses a single transition blocker during rapid color theme changes', async () => {
    const { applyColorTheme } = await loadThemeModule()

    applyColorTheme('warm')
    applyColorTheme('forest')

    expect(document.head.querySelectorAll(TRANSITION_BLOCKER)).toHaveLength(1)
    expect(document.documentElement.dataset.colorTheme).toBe('forest')

    vi.runAllTimers()

    expect(document.head.querySelector(TRANSITION_BLOCKER)).toBeNull()
  })

  it('initializes both mode and color theme preferences', async () => {
    localStorage.setItem('bluenite-theme', 'light')
    localStorage.setItem('bluenite-color-theme', 'professional')

    const { colorTheme, initTheme, theme } = await loadThemeModule()
    initTheme()

    expect(theme.value).toBe('light')
    expect(document.documentElement.classList.contains('light')).toBe(true)
    expect(colorTheme.value).toBe('professional')
    expect(document.documentElement.dataset.colorTheme).toBe('professional')
  })

  it('keeps mode and color theme independent', async () => {
    const { applyColorTheme, applyTheme, colorTheme, theme } = await loadThemeModule()

    applyTheme('light')
    applyColorTheme('forest')
    applyTheme('dark')

    expect(theme.value).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(colorTheme.value).toBe('forest')
    expect(document.documentElement.dataset.colorTheme).toBe('forest')
  })
})
