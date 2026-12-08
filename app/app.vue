<script setup lang="ts">
import Button from 'primevue/button'

const route = useRoute()
</script>

<template>
  <div class="relative min-h-screen">
    <CresUserWayWidget />
    <CresVLibrasWidget />
    <NuxtRouteAnnouncer />
    <Button
      as="a"
      href="#conteudo"
      label="Ir para o conteúdo principal"
      link
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:text-blue-800 focus:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
    />
    <header :class="route.path === '/' ? 'absolute inset-x-0 top-0 z-30' : 'relative z-30'">
      <CresTopNavigation
        :active-page="route.path === '/' ? 'home' : route.path === '/recursos' ? 'resources' : undefined"
        :variant="route.path === '/' ? 'overlay' : 'blue'"
      />
    </header>
    <NuxtPage />
  </div>
</template>
