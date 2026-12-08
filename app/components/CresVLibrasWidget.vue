<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'

const VLIBRAS_SCRIPT_ID = 'cres-vlibras-script'
const VLIBRAS_SCRIPT_URL = 'https://vlibras.gov.br/app/vlibras-plugin.js'

const loadVLibrasWidget = () => {
  if (document.getElementById(VLIBRAS_SCRIPT_ID)) return

  const script = document.createElement('script')
  script.id = VLIBRAS_SCRIPT_ID
  script.src = VLIBRAS_SCRIPT_URL
  script.async = true
  script.addEventListener('error', () => script.remove(), { once: true })
  document.body.appendChild(script)
}

const handleEnableVLibras = () => {
  loadVLibrasWidget()
}

onMounted(() => {
  window.addEventListener('cres:vlibras-enable', handleEnableVLibras)
})

onBeforeUnmount(() => {
  window.removeEventListener('cres:vlibras-enable', handleEnableVLibras)
})
</script>

<template></template>
