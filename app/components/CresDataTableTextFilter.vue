<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import SearchIcon from '@primevue/icons/search'
import TimesIcon from '@primevue/icons/times'
import Button from 'primevue/button'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import type { DataTableFilterMetaData } from 'primevue/datatable'

const props = defineProps<{
  filterModel: DataTableFilterMetaData
  filterCallback: () => void
  columnName: string
  placeholder: string
  inputId: string
}>()

const draftValue = ref(typeof props.filterModel.value === 'string' ? props.filterModel.value : '')
const hasText = computed(() => draftValue.value.trim().length > 0)
const hasAppliedFilter = computed(() => typeof props.filterModel.value === 'string' && props.filterModel.value.trim().length > 0)
const showClearButton = computed(() => hasText.value || hasAppliedFilter.value)

watch(() => props.filterModel.value, (value) => {
  draftValue.value = typeof value === 'string' ? value : ''
})

function applyFilter() {
  const query = draftValue.value.trim()
  draftValue.value = query
  props.filterModel.value = query || null
  props.filterCallback()
}

async function clearFilter() {
  draftValue.value = ''
  props.filterModel.value = null
  props.filterCallback()

  await nextTick()
  document.getElementById(props.inputId)?.focus()
}
</script>

<template>
  <form class="w-full" @submit.prevent="applyFilter">
    <div class="relative w-full">
      <IconField class="w-full min-w-0">
        <InputIcon>
          <SearchIcon aria-hidden="true" />
        </InputIcon>
        <InputText
          :id="props.inputId"
          v-model="draftValue"
          type="text"
          inputmode="search"
          enterkeyhint="search"
          :placeholder="props.placeholder"
          :aria-label="`Filtrar recursos por ${props.columnName}`"
          class="w-full pr-24"
        />
      </IconField>
      <div v-if="showClearButton" class="absolute inset-y-0 right-1 z-10 flex items-center gap-1">
        <Button
          type="button"
          :aria-label="`Limpar filtro de ${props.columnName}`"
          severity="secondary"
          text
          rounded
          class="min-h-10 min-w-10"
          @click="clearFilter"
        >
          <template #icon>
            <TimesIcon aria-hidden="true" />
          </template>
        </Button>
        <Button
          v-if="hasText"
          type="submit"
          :aria-label="`Buscar recursos por ${props.columnName}`"
          text
          rounded
          class="min-h-10 min-w-10"
        >
          <template #icon>
            <span class="font-material text-xl" aria-hidden="true">send</span>
          </template>
        </Button>
      </div>
    </div>
  </form>
</template>
