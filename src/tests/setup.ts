import { beforeEach, vi } from 'vitest'

function createStorage() {
  const values = new Map<string, string>()

  return {
    get length() {
      return values.size
    },
    clear: () => values.clear(),
    getItem: (key: string) => values.get(key) ?? null,
    key: (index: number) => Array.from(values.keys())[index] ?? null,
    removeItem: (key: string) => {
      values.delete(key)
    },
    setItem: (key: string, value: string) => {
      values.set(key, value)
    },
  }
}

if (!Element.prototype.animate) {
  Element.prototype.animate = function () {
    const animation = {
      currentTime: 0,
      effect: null,
      playState: 'finished' as const,
      onfinish: null as (() => void) | null,
      cancel() {},
      finish() {
        this.onfinish?.()
      },
    }

    queueMicrotask(() => animation.onfinish?.())

    return animation as unknown as Animation
  }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', createStorage())
})
