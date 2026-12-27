# Bluenite

Note: This library was created mainly for personal use in my own projects.

A dark-mode-first UI component library for [Svelte 5](https://svelte.dev), built with the [runes](https://svelte.dev/docs/svelte/what-are-runes) API.

## Features

- **Svelte 5 runes**: Every component uses the modern `$props()`, `$state`, `$derived`, `$effect`, and `$bindable` API.
- **Theming**: Built-in color themes plus light/dark mode, CSS custom properties, and `localStorage` persistence via `initTheme()`.
- **TypeScript**: First-class types and exported prop types for every component.
- **Snippets**: Content is passed via [snippets](https://svelte.dev/docs/svelte/snippets).
- **Floating UI**: Dropdowns are positioned with `@floating-ui/dom`.
- **Accessible**: ARIA attributes, keyboard navigation, and focus management built in.
- **CSS exports**: `@hermitk/bluenite/styles` and `@hermitk/bluenite/styles/*` available.

## Installation

```bash
npm install @hermitk/bluenite
```

Requires `svelte@^5.0.0` as a peer dependency.

## Quick start

```svelte
<script>
  import { Button, Input, theme, toggleTheme, initTheme } from '@hermitk/bluenite'
  import { onMount } from 'svelte'
  import '@hermitk/bluenite/styles'

  onMount(() => initTheme())
</script>

<button onclick={toggleTheme}>
  {theme.value === 'dark' ? 'Switch to light' : 'Switch to dark'}
</button>

<Input label="Name" placeholder="Enter your name" />

<Button color="primary" onclick={() => console.log('clicked')}>Click me</Button>
```

> **Note:** Bluenite is dark-mode-first. Initialize with `initTheme()` and use `toggleTheme()` or `setTheme()`. The chosen theme is persisted to `localStorage`. Theme changes apply atomically; transitions are briefly suppressed to avoid color flashes.

## Components

| Component                                                              | Description                                                   |
| ---------------------------------------------------------------------- | ------------------------------------------------------------- |
| [`Button`](#button)                                                    | Button with variants, colors, sizes, icons, and loading state |
| [`Card`](#card)                                                        | Surface container for grouping content                        |
| [`Row` / `Col`](#row--col)                                             | Flexbox layout helpers                                        |
| [`Input`](#input)                                                      | Text input with label, error, and helper text                 |
| [`Textarea`](#textarea)                                                | Multi-line text input with label, error, and helper text      |
| [`Select`](#select)                                                    | Dropdown select with keyboard navigation and form support     |
| [`Dropdown`](#dropdown)                                                | Floating container positioned relative to an anchor element   |
| [`DropdownMenu` / `DropdownMenuItem`](#dropdownmenu--dropdownmenuitem) | Accessible dropdown menu with keyboard navigation             |
| [`Switch`](#switch)                                                    | Toggle switch                                                 |
| [`Modal`](#modal)                                                      | Dialog overlay                                                |
| [`Navbar`](#navbar)                                                    | Navigation bar container                                      |
| [`Toast` / `ToastManager`](#toast--toastmanager)                       | Notification toasts with positions                            |

## Usage

### Button

```svelte
<Button variant="fill" color="primary" size="md">Submit</Button>
<Button variant="outline" color="danger">Delete</Button>
<Button variant="ghost" loading>Loading…</Button>
```

**Props:** `variant: 'fill' | 'outline' | 'ghost'` (default `'fill'`), `color: 'primary' | 'secondary' | 'success' | 'danger' | 'warn' | 'info'` (default `'primary'`), `size: 'sm' | 'md' | 'lg'` (default `'md'`), `loading: boolean`, `icon: Snippet`.

### Input

```svelte
<Input bind:value={name} label="Name" placeholder="Jane Doe" />
<Input label="Email" error="A valid email is required" />
<Input label="Bio" helperText="Max 200 characters" />
```

**Props:** `label`, `error`, `helperText`, `value` (bindable), `ref` (bindable), plus all standard `HTMLInputAttributes`.

### Select

```svelte
<script>
  import { Select } from '@hermitk/bluenite'

  let value = $state('us')
  const options = [
    { label: 'United States', value: 'us' },
    { label: 'Canada', value: 'ca' },
    { label: 'Mexico', value: 'mx' },
  ]
</script>

<Select {options} bind:value label="Country" name="country" />
```

**Props:** `options`, `value` (bindable), `label`, `placeholder`, `name`, `required`, `error`, `helperText`, `disabled`, plus `optionClass`, `optionStyle`, `wrapperClass`, and `wrapperStyle`.

### DropdownMenu / DropdownMenuItem

`Dropdown` is the bare positioned container. `DropdownMenu` adds an accessible `role="menu"` list, keyboard navigation, and item styling.

```svelte
<script>
  import { DropdownMenu, DropdownMenuItem } from '@hermitk/bluenite'

  let anchor = $state(null)
  let open = $state(false)
</script>

<button bind:this={anchor} onclick={() => (open = !open)}>Actions</button>

<DropdownMenu bind:open {anchor} label="Actions">
  <DropdownMenuItem onclick={() => (open = false)}>Profile</DropdownMenuItem>
  <DropdownMenuItem destructive onclick={() => (open = false)}>Sign out</DropdownMenuItem>
</DropdownMenu>
```

### Toast / ToastManager

```svelte
<script>
  import { ToastManager, toast } from '@hermitk/bluenite'
</script>

<ToastManager />
<Button onclick={() => toast.show({ message: 'Saved!', variant: 'success' })}>Save</Button>
```

API: `toast.show({ message, description, variant, duration })` returns an id; `toast.dismiss(id)` removes a toast.

### Navbar

```svelte
<Navbar behavior="fixed" height="64px">
  <strong>Bluenite</strong>
</Navbar>
```

**Props:** `behavior: 'static' | 'fixed' | 'hide-on-scroll'` (default `'fixed'`), `height` (default `'64px'`), `mobile` (default `true`), `scrollThreshold` (default `64`), `disableSpacing`.

## Theming

Bluenite separates **mode** (`light` / `dark`) from **color theme** (the palette). Both are controlled independently and persisted to `localStorage`.

### Mode

Use `theme`, `setTheme()`, or `toggleTheme()` to switch between light and dark. The active mode is applied as the `light` or `dark` class on `<html>`.

### Built-in color themes

`colorThemes` lists the built-in palettes. Each palette includes dedicated dark and light variants:

| Name            | Description                                                   |
| --------------- | ------------------------------------------------------------- |
| `default`       | Bluenite's original indigo and violet palette                 |
| `monochrome`    | Neutral grayscale palette                                     |
| `professional`  | Cool slate surfaces with blue and teal accents                |
| `warm`          | Warm earth tones with terracotta and amber accents            |
| `forest`        | Deep green surfaces with emerald and teal accents             |
| `high-contrast` | Maximum-contrast palette for accessibility-focused interfaces |

```svelte
<script>
  import { onMount } from 'svelte'
  import {
    Button,
    colorTheme,
    colorThemes,
    initTheme,
    setColorTheme,
    theme,
    toggleTheme,
  } from '@hermitk/bluenite'
  import '@hermitk/bluenite/styles'

  onMount(() => initTheme())
</script>

<Button color="primary" onclick={toggleTheme}>
  {theme.value === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
</Button>

{#each colorThemes as name (name)}
  <Button
    size="sm"
    variant={colorTheme.value === name ? 'fill' : 'outline'}
    onclick={() => setColorTheme(name)}
  >
    {name}
  </Button>
{/each}
```

- `colorTheme` is reactive state with the current name at `colorTheme.value`.
- `setColorTheme(name)` / `applyColorTheme(name)` apply a palette immediately and persist it to `localStorage` (`bluenite-color-theme`).
- `initTheme()` restores both the saved mode (`bluenite-theme`) and saved color theme.
- Mode and color theme are independent: changing one never resets the other.

### Creating custom themes

A color theme is identified by a name containing lowercase letters, numbers, and single hyphens (for example `ocean`, `brand-2`, or `night-blue`), up to 64 characters. Apply it with `setColorTheme('ocean')` or `applyColorTheme('ocean')`. Invalid names throw a `TypeError`; an invalid saved value falls back to `default`.

Import the library styles before your custom stylesheet, then define the palette twice — once for dark mode and once for light mode:

```css
/* Dark mode (when <html> does not have the .light class) */
html[data-color-theme='ocean'] {
  --bg: rgb(8, 18, 28);
  --surface: rgb(14, 30, 44);
  --surface-hover: rgb(22, 44, 62);
  --border: rgb(42, 72, 96);
  --input: rgb(16, 34, 50);
  --input-focus: rgb(26, 50, 70);

  --text: rgb(238, 247, 252);
  --primary-text: rgb(238, 247, 252);
  --secondary-text: rgb(177, 203, 216);
  --muted-text: rgb(130, 160, 176);

  --primary: rgb(56, 189, 248);
  --primary-hover: rgb(14, 165, 233);
  --on-primary: rgb(4, 22, 34);
  --secondary: rgb(45, 212, 191);
  --secondary-hover: rgb(20, 184, 166);
  --on-secondary: rgb(4, 27, 24);

  --danger: rgb(248, 113, 113);
  --danger-hover: rgb(239, 68, 68);
  --on-danger: rgb(45, 5, 5);
  --success: rgb(74, 222, 128);
  --success-hover: rgb(34, 197, 94);
  --on-success: rgb(5, 35, 16);
  --warn: rgb(251, 191, 36);
  --warn-hover: rgb(245, 158, 11);
  --on-warn: rgb(40, 24, 0);
  --info: rgb(103, 232, 249);
  --info-hover: rgb(34, 211, 238);
  --on-info: rgb(4, 34, 42);

  --control: rgb(255, 255, 255);
  --control-bg: rgb(52, 84, 108);
}

/* Light mode */
html.light[data-color-theme='ocean'] {
  --bg: rgb(240, 247, 252);
  --surface: rgb(255, 255, 255);
  --surface-hover: rgb(232, 242, 249);
  --border: rgb(188, 211, 226);
  --input: rgb(248, 252, 255);
  --input-focus: rgb(232, 243, 250);

  --text: rgb(8, 28, 42);
  --primary-text: rgb(8, 28, 42);
  --secondary-text: rgb(62, 88, 104);
  --muted-text: rgb(82, 102, 116);

  --primary: rgb(3, 105, 161);
  --primary-hover: rgb(2, 84, 130);
  --on-primary: rgb(255, 255, 255);
  --secondary: rgb(15, 118, 110);
  --secondary-hover: rgb(17, 94, 89);
  --on-secondary: rgb(255, 255, 255);

  --danger: rgb(185, 28, 28);
  --danger-hover: rgb(153, 27, 27);
  --on-danger: rgb(255, 255, 255);
  --success: rgb(21, 128, 61);
  --success-hover: rgb(22, 101, 52);
  --on-success: rgb(255, 255, 255);
  --warn: rgb(161, 98, 7);
  --warn-hover: rgb(133, 77, 14);
  --on-warn: rgb(255, 255, 255);
  --info: rgb(14, 116, 144);
  --info-hover: rgb(21, 94, 117);
  --on-info: rgb(255, 255, 255);

  --control: rgb(255, 255, 255);
  --control-bg: rgb(148, 176, 194);
}
```

Define the full palette in both mode blocks so light mode does not inherit dark overrides; any token omitted everywhere falls back to Bluenite's base values. For a complete palette, define surfaces (`--bg`, `--surface`, `--surface-hover`, `--border`, `--input`, `--input-focus`), text (`--text`, `--primary-text`, `--secondary-text`, `--muted-text`), accents and their hover states (`--primary`, `--secondary`, `--danger`, `--success`, `--warn`, `--info` plus `*-hover`), text/icon colors on accents (`--on-primary`, `--on-secondary`, `--on-danger`, `--on-success`, `--on-warn`, `--on-info`), and controls (`--control`, `--control-bg`). Keep text and `--on-*` colors readable against their backgrounds (WCAG AA: 4.5:1 for normal text, 3:1 for large text and UI controls).

You can also override individual tokens globally for all themes:

```css
:root {
  --primary: rgb(99, 102, 241);
  --primary-hover: rgb(79, 70, 229);
  --round-sm: 0.25rem;
  --round-md: 0.5rem;
  --round-lg: 0.8rem;
  --round-xl: 1.25rem;
}
```

## Development

```bash
npm install        # install dependencies
npm run dev        # start the demo app
npm run build      # bundle the library into dist/
npm run check      # type-check with svelte-check
npm run test       # run unit tests
npm run lint       # lint source
npm run format     # format source
```

## License

[MIT](./LICENSE)
