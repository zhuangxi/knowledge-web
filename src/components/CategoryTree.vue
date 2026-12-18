<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useKnowledgeStore } from '@/stores/knowledge';
import { metaOf } from '@/utils/categoryMeta';

const props = defineProps<{ selectedCode?: string }>();
const emit = defineEmits<{ (e: 'select', code: string): void }>();

const store = useKnowledgeStore();
const expanded = ref<number[]>([]);

const categories = computed(() =>
  [...store.categories].sort((a, b) => a.sort_order - b.sort_order),
);

function subsOf(catId: number) {
  return [...(store.subcategoriesByCategory.get(catId) ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );
}
function pointCount(subId: number) {
  return store.pointsBySubcategory.get(subId)?.length ?? 0;
}
function isExpanded(id: number) {
  return expanded.value.includes(id);
}
function toggle(id: number) {
  expanded.value = isExpanded(id)
    ? expanded.value.filter((x) => x !== id)
    : [...expanded.value, id];
}

// 选中项变化时自动展开其所属分类
watch(
  () => props.selectedCode,
  (code) => {
    if (!code) return;
    const sub = store.subcategoryByCode.get(code);
    if (sub && !expanded.value.includes(sub.category_id)) {
      expanded.value = [...expanded.value, sub.category_id];
    }
  },
  { immediate: true },
);
</script>

<template>
  <nav class="flex flex-col gap-1">
    <div v-for="c in categories" :key="c.id">
      <button
        class="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        @click="toggle(c.id)"
      >
        <span class="text-[10px] transition-transform" :style="{ color: 'var(--text-faint)', transform: isExpanded(c.id) ? 'rotate(90deg)' : 'none' }">
          ▶
        </span>
        <span class="text-base">{{ metaOf(c.code).icon }}</span>
        <span class="min-w-0 flex-1 truncate text-sm font-semibold" style="color: var(--text)">
          {{ c.name }}
        </span>
        <span class="text-xs" style="color: var(--text-faint)">{{ subsOf(c.id).length }}</span>
      </button>

      <div
        v-if="isExpanded(c.id)"
        class="ml-[13px] mt-0.5 flex flex-col gap-0.5 border-l pl-2"
        style="border-color: var(--border)"
      >
        <button
          v-for="s in subsOf(c.id)"
          :key="s.id"
          class="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors"
          :style="{
            background: s.code === selectedCode ? 'color-mix(in srgb, var(--accent) 14%, transparent)' : 'transparent',
            color: s.code === selectedCode ? 'var(--accent)' : 'var(--text-muted)',
          }"
          @click="emit('select', s.code)"
        >
          <span class="min-w-0 flex-1 truncate text-[13px]">{{ s.name }}</span>
          <span v-if="pointCount(s.id)" class="text-[11px]" style="color: var(--text-faint)">
            {{ pointCount(s.id) }}
          </span>
        </button>
      </div>
    </div>
  </nav>
</template>
