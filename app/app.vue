<script setup lang="ts">
import { ref, type CSSProperties } from 'vue'

const route = useRoute()
const isSkipLinkFocused = ref(false)
const skipLinkHiddenStyle: CSSProperties = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: '0',
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: '0'
}
</script>

<template>
  <div class="relative min-h-screen">
    <CresUserWayWidget />
    <CresVLibrasWidget />
    <NuxtRouteAnnouncer />
    <a
      href="#conteudo"
      :style="isSkipLinkFocused ? undefined : skipLinkHiddenStyle"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:text-blue-800 focus:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      @focus="isSkipLinkFocused = true"
      @blur="isSkipLinkFocused = false"
    >
      Ir para o conteúdo principal
    </a>
    <header :class="route.path === '/' ? 'absolute inset-x-0 top-0 z-30' : 'relative z-30'">
      <CresTopNavigation
        :active-page="route.path === '/' ? 'home' : route.path === '/recursos' ? 'resources' : undefined"
        :variant="route.path === '/' ? 'overlay' : 'blue'"
      />
    </header>
    <NuxtPage />
    <CresFooter />
  </div>
</template>
