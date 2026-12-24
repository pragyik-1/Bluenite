<script lang="ts">
  import {
    Alert,
    Row,
    Button,
    Input,
    Dropdown,
    DropdownMenu,
    DropdownMenuItem,
    Select,
    Card,
    Form,
    FormActions,
    FormField,
    FormRow,
    FormSection,
    Modal,
    Switch,
    Navbar,
    Textarea,
    ToastManager,
    toast,
    toggleTheme,
    theme,
    initTheme,
    Col,
    Collapsible,
    ContextMenu,
    Drawer,
    Sidebar,
    Calendar,
    DatePicker,
    Popover,
    ProgressBar,
    Slider,
    Tabs,
  } from './lib'
  import { onMount } from 'svelte'
  import Checkbox from './lib/ui/Checkbox.svelte'
  import Radio from './lib/ui/Radio.svelte'
  import Badge from './lib/ui/Badge.svelte'

  type Variant = 'primary' | 'secondary' | 'success' | 'danger' | 'warn' | 'info'
  type Placement = 'top' | 'right' | 'bottom' | 'left' | 'bottom-start' | 'bottom-end'
  type ToastPosition =
    'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'

  let buttonRef = $state<HTMLButtonElement | null>(null)
  let dropdownOpen = $state(false)
  let dropdownPlacement = $state<Placement>('bottom')

  let menuRef = $state<HTMLButtonElement | null>(null)
  let dropdownMenuOpen = $state(false)

  let menuOpen = $state(false)
  let menuAnchor = $state<HTMLButtonElement | null>(null)

  let modalOpen = $state(false)
  let modalSize = $state<'sm' | 'md' | 'lg'>('md')

  let drawerOpen = $state(false)
  let drawerSide = $state<'left' | 'right' | 'top' | 'bottom'>('right')

  let calendarValue = $state<Date | null>(null)
  let datePickerValue = $state<Date | null>(null)

  let selectValue = $state('apple')
  let selectNameValue = $state('banana')
  let inputValue = $state('')
  let textareaValue = $state('')
  let switchValue = $state(false)
  let radioGroup = $state('medium')
  let progressValue = $state(65)
  let sliderValue = $state(40)
  let collapsibleOpen = $state(false)
  let tabValue = $state('overview')

  const demoTabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'activity', label: 'Activity' },
    { value: 'settings', label: 'Settings', disabled: true },
  ]

  const variants: Variant[] = ['primary', 'secondary', 'success', 'danger', 'warn', 'info']
  const placements: Placement[] = ['bottom', 'top', 'left', 'right', 'bottom-start', 'bottom-end']
  const toastPositions: ToastPosition[] = [
    'top-left',
    'top-center',
    'top-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ]

  onMount(() => {
    initTheme()
  })

  function handleThemeToggle() {
    toggleTheme()
  }

  function showToast(variant: Variant) {
    toast.show({
      message: `${variant[0].toUpperCase()}${variant.slice(1)} toast`,
      description: 'This is the description text.',
      variant,
    })
  }
</script>

<Navbar behavior="hide-on-scroll">
  <strong>Bluenite</strong>
  <Button size="sm" variant="ghost" onclick={handleThemeToggle}>
    {theme.value === 'dark' ? 'Light mode' : 'Dark mode'}
  </Button>
  <Button
    bind:ref={menuAnchor}
    size="sm"
    variant="ghost"
    aria-haspopup="menu"
    aria-expanded={menuOpen}
    onclick={() => (menuOpen = !menuOpen)}
  >
    Menu
  </Button>
</Navbar>

<DropdownMenu
  bind:open={menuOpen}
  anchor={menuAnchor}
  placement="bottom-end"
  label="Main menu"
  onClose={() => (menuOpen = false)}
  floatingOptions={{ shiftCrossAxis: false }}
>
  <button role="menuitem">Profile</button>
  <button role="menuitem">Settings</button>
  <button role="menuitem">Sign out</button>
</DropdownMenu>

<main class="page">
  <header class="page-header">
    <h1>Component Test Page</h1>
    <p class="muted">Every variant, size, and state in one place.</p>
  </header>

  <section>
    <h2>Color tokens</h2>
    <div class="palette">
      {#each variants as color (color)}
        <div class="swatch">
          <div class="swatch-color" style="background: var(--{color})"></div>
          <span class="swatch-label">{color}</span>
        </div>
      {/each}
    </div>
  </section>

  <section>
    <h2>Button</h2>

    <h3>Variants</h3>
    <div class="row">
      <Button>Fill</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
    </div>

    <h3>Colors</h3>
    <div class="row">
      {#each variants as color (color)}
        <Button {color}>{color}</Button>
      {/each}
    </div>

    <h3>Outline by color</h3>
    <div class="row">
      {#each variants as color (color)}
        <Button variant="outline" {color}>{color}</Button>
      {/each}
    </div>

    <h3>Ghost by color</h3>
    <div class="row">
      {#each variants as color (color)}
        <Button variant="ghost" {color}>{color}</Button>
      {/each}
    </div>

    <h3>Sizes</h3>
    <div class="row row-center">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>

    <h3>States</h3>
    <div class="row">
      <Button loading>Saving...</Button>
      <Button disabled>Disabled</Button>
      <Button variant="outline" disabled>Disabled</Button>
      <Button variant="ghost" disabled>Disabled</Button>
    </div>

    <h3>With icons</h3>
    <div class="row">
      <Button>
        {#snippet icon()}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path d="M5 12h14M12 5v14" />
          </svg>
        {/snippet}
        Add item
      </Button>
      <Button variant="outline" color="danger">
        {#snippet icon()}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path
              d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"
            />
          </svg>
        {/snippet}
        Delete
      </Button>
    </div>
  </section>

  <section>
    <h2>Input</h2>
    <div class="grid-2">
      <Input label="Default" placeholder="Type something..." bind:value={inputValue} />
      <Input
        label="With helper"
        placeholder="email@example.com"
        helperText="We'll never share your email."
      />
      <Input label="With error" placeholder="..." error="This field is required." />
      <Input label="Disabled" placeholder="..." disabled value="Can't edit this" />
      <Input type="file" label="File input" />
      <Input type="password" label="Password" placeholder="••••••••" />
    </div>
  </section>

  <section>
    <h2>Textarea</h2>
    <div class="grid-2">
      <Textarea label="Default" placeholder="Write a message..." bind:value={textareaValue} />
      <Textarea label="With helper" placeholder="..." helperText="Max 500 characters." />
    </div>
  </section>

  <section>
    <h2>Select</h2>
    <div class="grid-2">
      <Select
        label="Fruit"
        placeholder="Pick a fruit"
        bind:value={selectValue}
        options={[
          { value: 'apple', label: 'Apple' },
          { value: 'banana', label: 'Banana' },
          { value: 'cherry', label: 'Cherry' },
        ]}
      />
      <Select
        label="With form name"
        bind:value={selectNameValue}
        options={[
          { value: 'apple', label: 'Apple' },
          { value: 'banana', label: 'Banana' },
          { value: 'cherry', label: 'Cherry' },
        ]}
      />
    </div>
  </section>

  <section>
    <h2>Switch</h2>

    <h3>Sizes</h3>
    <div class="row row-center">
      <Switch size="sm" label="Small" bind:checked={switchValue} />
      <Switch size="md" label="Medium" />
      <Switch size="lg" label="Large" />
    </div>

    <h3>States</h3>
    <div class="row row-center">
      <Switch label="Off" />
      <Switch label="On" checked />
      <Switch label="Disabled off" disabled />
      <Switch label="Disabled on" checked disabled />
    </div>
  </section>

  <section>
    <h2>Checkbox</h2>

    <h3>Sizes</h3>
    <div class="row row-center">
      <Checkbox size="sm" label="Small" />
      <Checkbox size="md" label="Medium" />
      <Checkbox size="lg" label="Large" />
    </div>

    <h3>States</h3>
    <div class="row row-center">
      <Checkbox label="Unchecked" />
      <Checkbox label="Checked" checked />
      <Checkbox label="Indeterminate" indeterminate />
      <Checkbox label="Disabled unchecked" disabled />
      <Checkbox label="Disabled checked" checked disabled />
    </div>
  </section>

  <section>
    <h2>Radio</h2>

    <h3>Sizes</h3>
    <div class="row row-center">
      <Radio bind:group={radioGroup} value="small" size="sm" label="Small" />
      <Radio bind:group={radioGroup} value="medium" size="md" label="Medium" />
      <Radio bind:group={radioGroup} value="large" size="lg" label="Large" />
    </div>

    <h3>States</h3>
    <div class="row row-center">
      <Radio bind:group={radioGroup} value="unchecked" label="Unchecked" />
      <Radio bind:group={radioGroup} value="checked" label="Checked" />
      <Radio
        bind:group={radioGroup}
        value="disabled-unchecked"
        disabled
        label="Disabled unchecked"
      />
      <Radio bind:group={radioGroup} value="disabled-checked" disabled label="Disabled checked" />
    </div>
  </section>

  <section>
    <h2>Card</h2>
    <div class="grid-2">
      <Card title="Card with title" subtitle="Subtitle goes here">
        <p>This is the card body content.</p>
      </Card>

      <Card title="Card with footer">
        <p>Body content here.</p>
        {#snippet footer()}
          <Button variant="ghost" size="sm">Cancel</Button>
          <Button size="sm">Confirm</Button>
        {/snippet}
      </Card>

      <Card interactive title="Interactive card" subtitle="Click me">
        <p>Responds to hover and can be focused with Tab.</p>
      </Card>

      <Card noPadding title="No padding">
        <div style="padding: var(--space-5);">Content with custom padding.</div>
      </Card>
    </div>
  </section>

  <section>
    <h2>Dropdown</h2>

    <div class="row">
      <Button bind:ref={buttonRef} onclick={() => (dropdownOpen = !dropdownOpen)}>
        Toggle dropdown
      </Button>
    </div>

    <Dropdown bind:open={dropdownOpen} anchor={buttonRef} placement={dropdownPlacement}>
      <div class="dropdown-menu">
        <button class="dropdown-item">Profile</button>
        <button class="dropdown-item">Settings</button>
        <button class="dropdown-item">Sign out</button>
      </div>
    </Dropdown>

    <h3>Placement</h3>
    <div class="row">
      {#each placements as p (p)}
        <Button
          size="sm"
          variant={dropdownPlacement === p ? 'fill' : 'outline'}
          onclick={() => (dropdownPlacement = p)}
        >
          {p}
        </Button>
      {/each}
    </div>

    <h3>DropdownMenu (accessible)</h3>
    <div class="row">
      <Button bind:ref={menuRef} onclick={() => (dropdownMenuOpen = !dropdownMenuOpen)}>
        Open dropdown menu
      </Button>
    </div>

    <DropdownMenu bind:open={dropdownMenuOpen} anchor={menuRef} label="Actions">
      <DropdownMenuItem onclick={() => (dropdownMenuOpen = false)}>Profile</DropdownMenuItem>
      <DropdownMenuItem onclick={() => (dropdownMenuOpen = false)}>Settings</DropdownMenuItem>
      <DropdownMenuItem destructive onclick={() => (dropdownMenuOpen = false)}
        >Sign out</DropdownMenuItem
      >
    </DropdownMenu>
  </section>

  <section>
    <h2>ContextMenu</h2>
    <div class="row">
      <ContextMenu label="Document actions">
        {#snippet trigger()}
          <Button variant="outline">Right-click or press Shift+F10</Button>
        {/snippet}
        <DropdownMenuItem
          onclick={() =>
            toast.show({
              message: 'Copied',
              description: 'Copied to clipboard.',
              variant: 'success',
            })}
        >
          Copy
        </DropdownMenuItem>
        <DropdownMenuItem
          onclick={() =>
            toast.show({ message: 'Duplicated', description: 'Created a copy.', variant: 'info' })}
        >
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem
          destructive
          onclick={() =>
            toast.show({ message: 'Deleted', description: 'Item removed.', variant: 'danger' })}
        >
          Delete
        </DropdownMenuItem>
      </ContextMenu>
    </div>
  </section>

  <section>
    <h2>Badge</h2>
    <div class="row row-center">
      <Badge>Default</Badge>
      {#each variants as variant (variant)}
        <Badge {variant}>{variant}</Badge>
      {/each}
      <Badge dot />
      <Badge dot variant="success" />
      <Badge dot variant="danger" />
    </div>
  </section>

  <section>
    <h2>Alert</h2>

    <h3>Variants</h3>
    <div class="alert-stack">
      {#each variants as variant (variant)}
        <Alert
          {variant}
          title={variant[0].toUpperCase() + variant.slice(1)}
          description="A persistent alert that stays in the layout until dismissed."
        />
      {/each}
    </div>

    <h3>Customizable</h3>
    <div class="alert-stack">
      <Alert variant="success" dismissible title="Changes saved">
        {#snippet icon()}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        {/snippet}
        Your profile has been updated.
      </Alert>
      <Alert variant="warn" title="Your trial ends soon" dismissible>
        {#snippet actions()}
          <Button size="sm" variant="outline" color="warn">Upgrade</Button>
          <Button size="sm" variant="ghost" color="warn">Remind me later</Button>
        {/snippet}
        Upgrade before Friday to keep premium features.
      </Alert>
    </div>
  </section>

  <section>
    <h2>Forms</h2>
    <Card title="Profile" subtitle="A consistent form layout built from form primitives">
      <Form
        onSubmit={() =>
          toast.show({
            message: 'Profile submitted',
            description: 'The form submitted without reloading the page.',
            variant: 'success',
          })}
      >
        <FormSection title="Personal details" description="Used across your account.">
          <FormRow>
            <FormField label="First name" htmlFor="demo-first-name" required>
              <Input id="demo-first-name" placeholder="Jane" />
            </FormField>
            <FormField label="Last name" htmlFor="demo-last-name" required>
              <Input id="demo-last-name" placeholder="Doe" />
            </FormField>
          </FormRow>

          <FormField
            label="Email"
            htmlFor="demo-email"
            required
            helperText="We'll only use this for account notifications."
          >
            <Input id="demo-email" type="email" placeholder="jane@example.com" />
          </FormField>

          <FormField label="Bio" htmlFor="demo-bio" optional>
            <Textarea id="demo-bio" placeholder="Tell us a little about yourself." />
          </FormField>
        </FormSection>

        <FormSection title="Preferences">
          <FormRow columns={2}>
            <FormField label="Country" htmlFor="demo-country">
              <Select
                id="demo-country"
                options={[
                  { value: 'us', label: 'United States' },
                  { value: 'ca', label: 'Canada' },
                  { value: 'np', label: 'Nepal' },
                ]}
              />
            </FormField>
            <FormField
              label="Username"
              htmlFor="demo-username"
              error="That username is already taken."
            >
              <Input id="demo-username" placeholder="janedoe" aria-invalid="true" />
            </FormField>
          </FormRow>
        </FormSection>

        <FormActions>
          <Button variant="ghost" type="reset">Reset</Button>
          <Button type="submit">Save profile</Button>
        </FormActions>
      </Form>
    </Card>
  </section>

  <section>
    <h2>Modal</h2>
    <div class="row">
      {#each ['sm', 'md', 'lg'] as s (s)}
        <Button
          onclick={() => {
            modalSize = s as 'sm' | 'md' | 'lg'
            modalOpen = true
          }}
        >
          Open {s}
        </Button>
      {/each}
    </div>

    <Modal bind:open={modalOpen} title="Example Modal" size={modalSize}>
      <p>This is the modal body content.</p>
      <p>
        Press Escape or click the backdrop to close. Tab should cycle through focusable elements.
      </p>
      <div class="modal-actions">
        <Button variant="ghost" onclick={() => (modalOpen = false)}>Cancel</Button>
        <Button onclick={() => (modalOpen = false)}>Confirm</Button>
      </div>
    </Modal>
  </section>

  <section>
    <h2>Toast</h2>

    <h3>Variants</h3>
    <div class="row">
      {#each variants as variant (variant)}
        <Button variant="fill" color={variant} onclick={() => showToast(variant)}>{variant}</Button>
      {/each}
    </div>

    <h3>Content</h3>
    <div class="row">
      <Button
        variant="outline"
        onclick={() => toast.show({ message: 'Short toast with message only.' })}
      >
        Message only
      </Button>
      <Button
        variant="outline"
        onclick={() =>
          toast.show({
            message: 'Long message',
            description: 'And a description underneath for extra context.',
          })}
      >
        Message + description
      </Button>
    </div>

    <h3>Positions</h3>
    <div class="row">
      {#each toastPositions as pos (pos)}
        <Button
          size="sm"
          variant="outline"
          onclick={() =>
            toast.show({
              message: `Toast at ${pos}`,
              description: 'Positioned via toast.show()',
              position: pos,
            })}
        >
          {pos}
        </Button>
      {/each}
    </div>

    <h3>Configure defaults</h3>
    <div class="row">
      <Button
        variant="outline"
        onclick={() => {
          toast.configure({ duration: 2000, position: 'top-center' })
          toast.show({ message: 'Configured defaults', description: '2s duration, top-center' })
        }}
      >
        Configure defaults
      </Button>
      <Button
        variant="ghost"
        onclick={() => {
          toast.configure({ duration: 4000, position: 'bottom-right' })
          toast.clear()
        }}
      >
        Reset defaults & clear
      </Button>
    </div>
  </section>

  <section>
    <h2>Row layout</h2>
    <Row gap={2}>
      <div class="box">1</div>
      <div class="box">2</div>
      <div class="box">3</div>
      <div class="box">4</div>
    </Row>
  </section>

  <section>
    <h2>Col layout</h2>
    <Col gap={2} align="center">
      <div class="box">1</div>
      <div class="box">2</div>
      <div class="box">3</div>
      <div class="box">4</div>
    </Col>
  </section>

  <section>
    <h2>Sidebar</h2>
    <div class="sidebar-demo">
      <Sidebar label="Demo sidebar">
        <p class="muted">Sidebar content</p>
      </Sidebar>
      <div class="sidebar-demo-main">
        <p class="muted">Main content</p>
      </div>
    </div>
  </section>

  <section>
    <h2>Calendar</h2>
    <div class="calendar-demo">
      <Calendar bind:value={calendarValue} label="Example calendar" />
    </div>
    <p class="muted">Selected: {calendarValue ? calendarValue.toDateString() : 'none'}</p>
  </section>

  <section>
    <h2>Date picker</h2>
    <div class="date-picker-demo">
      <DatePicker bind:value={datePickerValue} label="Start date" />
    </div>
    <p class="muted">Selected: {datePickerValue ? datePickerValue.toDateString() : 'none'}</p>
  </section>

  <section>
    <h2>Popover &amp; Tooltip</h2>
    <div class="row">
      <Popover label="Popover details">
        {#snippet trigger()}
          <Button>Open popover</Button>
        {/snippet}
        <div class="popover-demo-content">
          <p>Popover content</p>
          <Button size="sm">Action</Button>
        </div>
      </Popover>
      <Popover interaction="hover">
        {#snippet trigger()}
          <Button>Hover for tooltip</Button>
        {/snippet}
        Helpful tooltip text
      </Popover>
    </div>
  </section>

  <section>
    <h2>Progress &amp; Slider</h2>
    <div class="control-demo">
      <ProgressBar value={progressValue} label="Upload progress" showValue />
      <ProgressBar label="Loading" />
      <Slider bind:value={sliderValue} label="Volume" showValue />
      <Slider
        value={2}
        min={0}
        max={4}
        step={0.5}
        label="Step slider"
        showValue
        color="secondary"
        size="sm"
      />
    </div>
  </section>

  <section>
    <h2>Collapsible</h2>
    <div class="collapsible-demo">
      <Collapsible
        bind:open={collapsibleOpen}
        title="Advanced settings"
        description="Configure optional behavior for this workspace."
      >
        <p>Collapsible content can include any markup, form controls, or actions.</p>
      </Collapsible>
    </div>
    <p class="muted">State: {collapsibleOpen ? 'open' : 'closed'}</p>
  </section>

  <section>
    <h2>Tabs</h2>
    <div class="tabs-demo">
      <Tabs label="Account settings" items={demoTabs} bind:value={tabValue}>
        {#snippet children(tab)}
          {#if tab.value === 'overview'}
            <p>View account summaries and recent updates.</p>
          {:else if tab.value === 'activity'}
            <p>Review recent activity across your workspace.</p>
          {/if}
        {/snippet}
      </Tabs>
    </div>
    <p class="muted">Selected tab: {tabValue}</p>
  </section>

  <section>
    <h2>Drawer</h2>
    <div class="row">
      {#each ['left', 'right', 'top', 'bottom'] as side (side)}
        <Button
          onclick={() => {
            drawerSide = side as 'left' | 'right' | 'top' | 'bottom'
            drawerOpen = true
          }}
        >
          Open {side}
        </Button>
      {/each}
    </div>

    <Drawer bind:open={drawerOpen} title="Example Drawer" side={drawerSide}>
      <p>This is the drawer body content.</p>
      <p>Press Escape or click the backdrop to close.</p>
      <div class="modal-actions">
        <Button variant="ghost" onclick={() => (drawerOpen = false)}>Cancel</Button>
        <Button onclick={() => (drawerOpen = false)}>Confirm</Button>
      </div>
    </Drawer>
  </section>
</main>

<ToastManager />

<style>
  .page {
    max-width: 960px;
    margin: 0 auto;
    padding: var(--space-8) var(--space-6) var(--space-16);
    display: flex;
    flex-direction: column;
    gap: var(--space-10);
  }

  .page-header {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .page h1 {
    margin: 0;
    font-size: 1.75rem;
    font-weight: 600;
    line-height: 1.2;
  }

  .page h2 {
    margin: 0 0 var(--space-4);
    font-size: 1.25rem;
    font-weight: 600;
    padding-bottom: var(--space-2);
    border-bottom: 1px solid var(--border);
  }

  .page h3 {
    margin: var(--space-5) 0 var(--space-2);
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--secondary-text);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .page h3:first-of-type {
    margin-top: 0;
  }

  .page section {
    display: flex;
    flex-direction: column;
  }

  .page p {
    margin: 0;
  }

  .muted {
    color: var(--secondary-text);
    font-size: 0.9375rem;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: flex-start;
  }

  .row-center {
    align-items: center;
  }

  .grid-2 {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: var(--space-4);
  }

  .palette {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: var(--space-3);
  }

  .swatch {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .swatch-color {
    height: 56px;
    border-radius: var(--round-md);
    border: 1px solid var(--border);
  }

  .swatch-label {
    font-size: 0.8125rem;
    color: var(--secondary-text);
    font-family: var(--font-mono);
  }

  .dropdown-menu {
    display: flex;
    flex-direction: column;
    padding: var(--space-1);
    min-width: 180px;
  }

  .popover-demo-content {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .control-demo {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    max-width: 320px;
  }

  .alert-stack {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .dropdown-item {
    background: none;
    border: none;
    text-align: left;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--round-sm);
    color: var(--primary-text);
    font: inherit;
    font-size: 0.9375rem;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }

  .dropdown-item:hover {
    background: var(--surface-hover);
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
    margin-top: var(--space-5);
  }

  .sidebar-demo {
    display: flex;
    height: 220px;
    border: 1px solid var(--border);
    border-radius: var(--round-md);
    overflow: hidden;
  }

  .sidebar-demo-main {
    flex: 1;
    padding: var(--space-4);
  }

  .calendar-demo {
    width: fit-content;
    border: 1px solid var(--border);
    border-radius: var(--round-md);
  }

  .date-picker-demo {
    max-width: 280px;
  }

  .collapsible-demo,
  .tabs-demo {
    max-width: 560px;
  }

  .box {
    padding: var(--space-4) var(--space-6);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--round-md);
    color: var(--primary-text);
    font-weight: 500;
  }
</style>
