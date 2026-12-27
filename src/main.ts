import { mount } from 'svelte'
import './lib/styles/theme.css'
import Demo from './Demo.svelte'

const app = mount(Demo, {
  target: document.getElementById('app') as HTMLElement,
})

export default app
