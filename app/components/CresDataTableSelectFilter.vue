<script setup lang="ts">
import { nextTick } from 'vue'
import TimesIcon from '@primevue/icons/times'
import Button from 'primevue/button'
import Select from 'primevue/select'
import type { DataTableFilterMetaData } from 'primevue/datatable'

const props = defineProps<{
  options: string[]
  filterModel: DataTableFilterMetaData
  filterCallback: () => void
  columnName: string
  placeholder: string
  inputId: string
}>()

async function clearSelectedValue(event: Event, clearCallback: (event: Event) => void) {
  clearCallback(event)
  await nextTick()
  document.getElementById(props.inputId)?.focus()
}
</script>

<template>
  <div class="flex w-full min-w-0 items-center gap-2">
    <Select
      :input-id="props.inputId"
      v-model="props.filterModel.value"
      :options="props.options"
      :placeholder="props.placeholder"
      :aria-label="`Filtrar recursos por ${props.columnName}`"
      append-to="self"
      show-clear
      class="min-w-0 flex-1"
      @change="props.filterCallback()"
    >
      <template #clearicon="slotProps">
        <Button
          type="button"
          unstyled
          :class="slotProps.class"
          :aria-label="`Limpar filtro de ${props.columnName}`"
          data-pc-section="clearicon"
          class="flex min-h-8 min-w-8 items-center justify-center rounded-full p-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
          @click="clearSelectedValue($event, slotProps.clearCallback)"
        >
          <TimesIcon aria-hidden="true" />
        </Button>
      </template>
    </Select>
  </div>
</template>
