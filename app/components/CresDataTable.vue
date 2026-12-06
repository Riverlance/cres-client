<script setup lang="ts">
import DataTable from 'primevue/datatable'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  containerClass?: string
}>(), {
  containerClass: 'overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm'
})

function keepFocusedCellVisible(event: FocusEvent) {
  const target = event.target

  if (!(target instanceof HTMLElement) || !target.closest('th, td')) {
    return
  }

  const scrollArea = target.closest<HTMLElement>('.p-datatable-table-container')

  if (!scrollArea) {
    return
  }

  const targetBounds = target.getBoundingClientRect()
  const scrollBounds = scrollArea.getBoundingClientRect()
  const scrollStart = scrollBounds.left + scrollArea.clientLeft
  const scrollEnd = scrollStart + scrollArea.clientWidth

  if (targetBounds.left < scrollStart) {
    scrollArea.scrollLeft += targetBounds.left - scrollStart
  } else if (targetBounds.right > scrollEnd && !(targetBounds.width > scrollArea.clientWidth && targetBounds.left <= scrollStart)) {
    scrollArea.scrollLeft += targetBounds.right - scrollEnd
  }
}
</script>

<template>
  <div :class="props.containerClass" @focusin="keepFocusedCellVisible">
    <DataTable v-bind="$attrs">
      <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
        <slot :name="slotName" v-bind="slotProps ?? {}" />
      </template>
    </DataTable>
  </div>
</template>
