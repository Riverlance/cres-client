<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <header :class="route.path === '/' ? 'absolute inset-x-0 top-0 z-30' : 'relative z-30'">
    <CresTopNavigation
      :active-page="route.path === '/' ? 'home' : route.path === '/recursos' ? 'resources' : undefined"
      :variant="route.path === '/' ? 'overlay' : 'blue'"
    />
  </header>
</template>
