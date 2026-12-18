<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useKnowledgeStore } from '@/stores/knowledge';
import { metaOf } from '@/utils/categoryMeta';

const route = useRoute();
const router = useRouter();
const store = useKnowledgeStore();

const navItems = [
  { to: '/', label: '首页' },
  { to: '/map', label: '知识图谱' },
  { to: '/questions', label: '面试题库' },
  { to: '/admin', label: '管理' },
];

const dark = ref(false);
const query = ref('');
const open = ref(false);
const inputRef = ref<HTMLInputElement | null>(null);

onMounted(() => {
  dark.value = document.documentElement.classList.contains('dark');
  document.addEventListener('click', onDocClick);
  document.addEventListener('keydown', onKeydown);
});
onUnmounted(() => {
  document.removeEventListener('click', onDocClick);
  document.removeEventListener('keydown', onKeydown);
});

function onDocClick(e: MouseEvent) {
  const el = e.target as HTMLElement;
  if (!el.closest('.search-wrap')) open.value = false;
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === '/' && document.activeElement !== inputRef.value) {
    e.preventDefault();
    inputRef.value?.focus();
  } else if (e.key === 'Escape') {
    open.value = false;
    query.value = '';
  }
}

function toggleTheme() {
  dark.value = !dark.value;
  document.documentElement.classList.toggle('dark', dark.value);
  localStorage.setItem('km-theme', dark.value ? 'dark' : 'light');
}

interface Hit {
  type: 'category' | 'subcategory' | 'point' | 'question';
  label: string;
  sub?: string;
  to: string;
  icon?: string;
}

const hits = computed<Hit[]>(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return [];
  const out: Hit[] = [];
  for (const c of store.categories) {
    if (c.name.toLowerCase().includes(q) || c.code.includes(q)) {
      const first = [...(store.subcategoriesByCategory.get(c.id) ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order,
      )[0];
      out.push({
        type: 'category',
        label: c.name,
        sub: c.description,
        to: first ? `/subcategory/${first.code}` : '/',
        icon: metaOf(c.code).icon,
      });
    }
  }
  for (const s of store.subcategories) {
    if (s.name.toLowerCase().includes(q) || s.code.includes(q)) {
      out.push({
        type: 'subcategory',
        label: s.name,
        sub: s.description,
        to: `/subcategory/${s.code}`,
      });
    }
  }
  for (const qn of store.questions) {
    if (qn.title.toLowerCase().includes(q)) {
      const sub = store.pointToSubcategory.get(qn.knowledge_point_id);
      out.push({
        type: 'question',
        label: qn.title,
        sub: qn.company.split(',').filter(Boolean).join(' · '),
        to: `/subcategory/${sub?.code ?? ''}`,
      });
    }
  }
  return out.slice(0, 12);
});

function go(to: string) {
  open.value = false;
  query.value = '';
  router.push(to);
}

function submit() {
  const q = query.value.trim();
  if (!q) return;
  open.value = false;
  router.push({ path: '/questions', query: { q } });
  query.value = '';
}

const typeLabel: Record<string, string> = {
  category: '分类',
  subcategory: '知识点',
  point: '知识点',
  question: '面试题',
};
</script>

<template>
  <header class="topbar">
    <div class="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
      <RouterLink to="/" class="flex shrink-0 items-center gap-2.5 no-underline" style="color: var(--text)">
        <span
          class="grid h-8 w-8 place-items-center rounded-lg text-base text-white"
          style="background: linear-gradient(135deg, #6366f1, #22d3ee)"
        >
          🧠
        </span>
        <span class="text-[15px] font-extrabold tracking-tight">前端知识库</span>
      </RouterLink>

      <nav class="hidden items-center gap-1 md:flex">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
          :style="{
            color: route.path === item.to ? 'var(--accent)' : 'var(--text-muted)',
            background:
              route.path === item.to
                ? 'color-mix(in srgb, var(--accent) 12%, transparent)'
                : 'transparent',
          }"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="search-wrap relative mx-auto w-full max-w-md">
        <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm opacity-60">🔍</span>
        <input
          ref="inputRef"
          v-model="query"
          class="search-input"
          type="text"
          placeholder="搜索分类、知识点、面试题…"
          autocomplete="off"
          @focus="open = true"
          @input="open = true"
          @keyup.enter="submit"
        />
        <kbd
          class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border px-1.5 text-[10px]"
          style="border-color: var(--border); color: var(--text-faint)"
        >
          /
        </kbd>

        <Transition name="fade">
          <div
            v-if="open && hits.length"
            class="absolute left-0 right-0 top-12 overflow-hidden rounded-xl border shadow-2xl"
            style="background: var(--surface); border-color: var(--border)"
          >
            <button
              v-for="h in hits"
              :key="h.to + h.label"
              class="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:opacity-80"
              style="background: transparent"
              @click="go(h.to)"
            >
              <span class="text-lg">{{ h.icon ?? '•' }}</span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-medium" style="color: var(--text)">
                  {{ h.label }}
                </span>
                <span v-if="h.sub" class="block truncate text-xs" style="color: var(--text-faint)">
                  {{ h.sub }}
                </span>
              </span>
              <span class="chip">{{ typeLabel[h.type] }}</span>
            </button>
          </div>
        </Transition>
      </div>

      <button
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg transition-transform hover:-translate-y-0.5"
        style="border-color: var(--border); background: var(--surface); color: var(--text)"
        :title="dark ? '切换到浅色' : '切换到深色'"
        @click="toggleTheme"
      >
        {{ dark ? '☀️' : '🌙' }}
      </button>
    </div>
  </header>
</template>
