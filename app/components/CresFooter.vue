<script setup lang="ts">
import ArrowUpIcon from '@primevue/icons/arrowup'
import Button from 'primevue/button'
import { NuxtLink } from '#components'
</script>

<template>
  <footer class="border-t border-slate-200 bg-slate-50">
    <div class="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <div>
        <p class="font-semibold text-slate-800">CRES</p>
        <p class="text-sm text-slate-600">Catálogo de Recursos Educacionais sobre Sustentabilidade</p>
      </div>
      <Button :as="NuxtLink" to="/#inicio" label="Voltar ao início" link>
        <template #icon>
          <ArrowUpIcon aria-hidden="true" />
        </template>
      </Button>
    </div>
  </footer>
</template>
