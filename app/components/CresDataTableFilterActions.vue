<script setup lang="ts">
import TimesIcon from '@primevue/icons/times'
import Button from 'primevue/button'

const props = defineProps<{
  filterCallback: () => void
}>()
</script>

<template>
  <div class="flex items-center gap-2">
    <Button label="Aplicar" class="min-h-11" @click="props.filterCallback()" />
    <Button aria-label="Aplicar alterações e fechar filtro" rounded text class="absolute right-2 top-2 z-10 min-h-11 min-w-11" @click="props.filterCallback()">
      <template #icon="iconProps">
        <TimesIcon :class="iconProps.class" aria-hidden="true" />
      </template>
    </Button>
  </div>
</template>
