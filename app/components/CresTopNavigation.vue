<script setup lang="ts">
const props = withDefaults(defineProps<{
  activePage?: 'home' | 'resources'
  variant?: 'overlay' | 'solid'
}>(), {
  variant: 'solid'
})
</script>

<template>
  <div :class="['border-b border-white/15', props.variant === 'overlay' ? 'bg-green-950/70' : 'bg-green-950']">
    <div class="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <NuxtLink
        to="/"
        aria-label="CRES, página inicial"
        :aria-current="props.activePage === 'home' ? 'page' : undefined"
        class="flex items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
      >
        <span class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-xl font-bold text-green-950" aria-hidden="true">C</span>
        <span>
          <span class="block text-xl font-bold tracking-wide text-white">CRES</span>
          <span class="block text-sm text-green-50">Catálogo de Recursos Educacionais sobre Sustentabilidade</span>
        </span>
      </NuxtLink>

      <nav aria-label="Navegação principal" class="flex flex-wrap gap-2">
        <NuxtLink to="/#temas" class="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-white underline-offset-4 hover:bg-white/10 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300">Temas</NuxtLink>
        <NuxtLink to="/#sobre" class="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-white underline-offset-4 hover:bg-white/10 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300">O projeto</NuxtLink>
        <NuxtLink to="/recursos" :aria-current="props.activePage === 'resources' ? 'page' : undefined" :class="['inline-flex min-h-11 items-center rounded-md px-3 py-2 text-white underline-offset-4 hover:bg-white/10 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300', props.activePage === 'resources' ? 'bg-white/10 font-semibold underline' : '']">Recursos</NuxtLink>
      </nav>
    </div>
  </div>
</template>
