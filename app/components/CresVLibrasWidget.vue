<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'

type VLibrasWidgetApi = {
  initBtn?: HTMLButtonElement
}

type VLibrasWindow = Window & typeof globalThis & {
  VLibras?: {
    Widget?: new (rootPath: string, personalization?: string) => unknown
  }
  VLibrasWidget?: VLibrasWidgetApi
}

const VLIBRAS_BASE_URL = 'https://vlibras.gov.br/app'
const VLIBRAS_DEFAULT_LOGO_CONFIG_URL = 'https://vlibras.gov.br/config/default_logo.json'
const VLIBRAS_SCRIPT_ID = 'cres-vlibras-script'
const VLIBRAS_SCRIPT_URL = `${VLIBRAS_BASE_URL}/vlibras-plugin.js`
const VLIBRAS_APP_ROOT_ID = 'vlibras-app-root'
const VLIBRAS_APP_CONTENT_ID = 'vlibras-app'

let isVLibrasVisible = false
let isVLibrasOpening = false
let isWidgetInitialized = false
let scriptLoadPromise: Promise<void> | null = null
let pendingWidgetObserver: MutationObserver | null = null

const getVLibrasWindow = () => window as VLibrasWindow
const getVLibrasWidget = () => getVLibrasWindow().VLibrasWidget
const getVLibrasAppRoot = () => document.getElementById(VLIBRAS_APP_ROOT_ID)
const getVLibrasAppContent = () => getVLibrasAppRoot()?.shadowRoot?.getElementById(VLIBRAS_APP_CONTENT_ID)
const isVLibrasAppOpen = () => {
  const appContent = getVLibrasAppContent()
  if (appContent) return !appContent.hasAttribute('inert')

  return getVLibrasAppRoot()?.dataset.active === 'true'
}
const getVLibrasAccessHost = () => {
  const initButton = getVLibrasWidget()?.initBtn
  const shadowRoot = initButton?.getRootNode()
  return shadowRoot instanceof ShadowRoot ? shadowRoot.host as HTMLElement : null
}

const hideVLibrasAccessButton = () => {
  const accessHost = getVLibrasAccessHost()
  if (accessHost) accessHost.style.display = 'none'
}

const showVLibrasAccessButton = () => {
  const accessHost = getVLibrasAccessHost()
  if (accessHost) accessHost.style.removeProperty('display')
}

const hideVLibrasApp = () => {
  const appRoot = getVLibrasAppRoot()
  if (appRoot) appRoot.style.display = 'none'
}

const showVLibrasApp = () => {
  const appRoot = getVLibrasAppRoot()
  if (appRoot) appRoot.style.removeProperty('display')
}

const stopPendingWidgetObserver = () => {
  pendingWidgetObserver?.disconnect()
  pendingWidgetObserver = null
}

const dispatchVLibrasClose = () => {
  const appRoot = getVLibrasAppRoot()
  const appContent = getVLibrasAppContent()
  if (!appRoot || !appContent) return false

  appContent.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'Escape',
    code: 'Escape',
    bubbles: true,
    cancelable: true,
    composed: true,
  }))
  appRoot.dataset.active = 'false'
  hideVLibrasAccessButton()
  hideVLibrasApp()

  isVLibrasOpening = false
  stopPendingWidgetObserver()
  return true
}

const reconcilePendingWidget = () => {
  const appRoot = getVLibrasAppRoot()
  if (!appRoot) return

  pendingWidgetObserver?.observe(appRoot, {
    attributes: true,
    attributeFilter: ['data-active']
  })

  if (appRoot.shadowRoot) {
    pendingWidgetObserver?.observe(appRoot.shadowRoot, { childList: true, subtree: true })
  }

  if (appRoot.dataset.active !== 'true') return

  isVLibrasOpening = false
  if (isVLibrasVisible) {
    stopPendingWidgetObserver()
    return
  }

  dispatchVLibrasClose()
}

const observePendingWidget = () => {
  if (pendingWidgetObserver) return

  pendingWidgetObserver = new MutationObserver(reconcilePendingWidget)
  pendingWidgetObserver.observe(document.body, { childList: true, subtree: true })
  reconcilePendingWidget()
}

const initializeVLibrasWidget = () => {
  if (isWidgetInitialized) return

  const globalWindow = getVLibrasWindow()
  if (!globalWindow.VLibras?.Widget) throw new Error('VLibras Widget API is unavailable')

  new globalWindow.VLibras.Widget(VLIBRAS_BASE_URL, VLIBRAS_DEFAULT_LOGO_CONFIG_URL)

  if (!globalWindow.VLibrasWidget?.initBtn) {
    throw new Error('VLibras access button is unavailable')
  }

  isWidgetInitialized = true
  hideVLibrasAccessButton()
}

const ensureVLibrasScript = () => {
  const globalWindow = getVLibrasWindow()
  if (globalWindow.VLibras?.Widget) return Promise.resolve()
  if (scriptLoadPromise) return scriptLoadPromise

  scriptLoadPromise = new Promise((resolve, reject) => {
    const resolveIfReady = () => {
      if (getVLibrasWindow().VLibras?.Widget) {
        resolve()
        return
      }

      scriptLoadPromise = null
      reject(new Error('VLibras loaded without its Widget API'))
    }

    const existingScript = document.getElementById(VLIBRAS_SCRIPT_ID) as HTMLScriptElement | null
    if (existingScript) {
      if (existingScript.dataset.loaded === 'true') {
        resolveIfReady()
        return
      }

      existingScript.addEventListener('load', resolveIfReady, { once: true })
      existingScript.addEventListener('error', () => {
        scriptLoadPromise = null
        reject(new Error('Failed to load VLibras script'))
      }, { once: true })
      return
    }

    const script = document.createElement('script')
    script.id = VLIBRAS_SCRIPT_ID
    script.src = VLIBRAS_SCRIPT_URL
    script.async = true
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true'
      resolveIfReady()
    }, { once: true })
    script.addEventListener('error', () => {
      scriptLoadPromise = null
      script.remove()
      reject(new Error('Failed to load VLibras script'))
    }, { once: true })
    document.body.appendChild(script)
  })

  return scriptLoadPromise
}

const openVLibrasWidget = () => {
  const widget = getVLibrasWidget()
  if (!widget?.initBtn) return

  const appRoot = getVLibrasAppRoot()
  if (isVLibrasAppOpen()) {
    isVLibrasOpening = false
    return
  }
  if (isVLibrasOpening) return

  if (appRoot?.dataset.active === 'true') appRoot.dataset.active = 'false'
  isVLibrasOpening = true
  showVLibrasApp()
  observePendingWidget()
  showVLibrasAccessButton()
  widget.initBtn.click()
  hideVLibrasAccessButton()
}

const closeVLibrasWidget = () => {
  const appRoot = getVLibrasAppRoot()
  if (dispatchVLibrasClose()) return

  if (isVLibrasOpening || appRoot?.dataset.active === 'true') observePendingWidget()
}

const handleToggleVLibras = () => {
  const appRoot = getVLibrasAppRoot()
  const isCurrentlyOpen = isVLibrasAppOpen() || isVLibrasOpening || (!appRoot && isVLibrasVisible)
  isVLibrasVisible = !isCurrentlyOpen

  void ensureVLibrasScript()
    .then(() => {
      initializeVLibrasWidget()
      if (isVLibrasVisible) openVLibrasWidget()
      else closeVLibrasWidget()
    })
    .catch((error: unknown) => {
      isVLibrasVisible = false
      isVLibrasOpening = false
      stopPendingWidgetObserver()
      console.error('Failed to initialize VLibras widget.', error)
    })
}

const handleVLibrasShortcut = (event: KeyboardEvent) => {
  if (!event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.repeat || event.key.toLowerCase() !== 'i') return

  event.preventDefault()
  window.dispatchEvent(new Event('cres:vlibras-toggle'))
}

onMounted(() => {
  window.addEventListener('cres:vlibras-toggle', handleToggleVLibras)
  window.addEventListener('keydown', handleVLibrasShortcut)
})

onBeforeUnmount(() => {
  window.removeEventListener('cres:vlibras-toggle', handleToggleVLibras)
  window.removeEventListener('keydown', handleVLibrasShortcut)
  stopPendingWidgetObserver()
})
</script>

<template></template>
