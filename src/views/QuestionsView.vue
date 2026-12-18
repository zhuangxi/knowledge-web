<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useKnowledgeStore } from '@/stores/knowledge';
import { metaOf } from '@/utils/categoryMeta';
import QuestionCard from '@/components/QuestionCard.vue';
import type { InterviewQuestion } from '@/api/types';

const route = useRoute();
const router = useRouter();
const store = useKnowledgeStore();

const categoryOfPoint = computed(() => {
  const m = new Map<number, number>();
  for (const [pointId, sub] of store.pointToSubcategory) {
    m.set(pointId, sub.category_id);
  }
  return m;
});

const selected = ref(String(route.query.category ?? 'all'));
const keyword = ref(String(route.query.q ?? ''));

watch(
  () => route.query,
  (q) => {
    selected.value = String(q.category ?? 'all');
    keyword.value = String(q.q ?? '');
  },
);

const filtered = computed<InterviewQuestion[]>(() => {
  const kw = keyword.value.trim().toLowerCase();
  const cat = selected.value;
  return store.questions
    .filter((q) => {
      if (cat !== 'all') {
        const catId = categoryOfPoint.value.get(q.knowledge_point_id);
        if (catId === undefined || catId !== Number(cat)) return false;
      }
      if (kw) {
        const hay = `${q.title} ${q.question} ${q.answer} ${q.tags}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const ca = categoryOfPoint.value.get(a.knowledge_point_id) ?? 0;
      const cb = categoryOfPoint.value.get(b.knowledge_point_id) ?? 0;
      return ca - cb || a.sort_order - b.sort_order;
    });
});

const categories = computed(() => [...store.categories].sort((a, b) => a.sort_order - b.sort_order));

function selectCategory(code: string) {
  selected.value = code;
  router.replace({ query: { ...route.query, category: code === 'all' ? undefined : code } });
}

function onSearch() {
  router.replace({ query: { ...route.query, q: keyword.value || undefined } });
}
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 py-8 sm:px-6">
    <h1 class="text-2xl font-black sm:text-3xl" style="color: var(--text)">面试题库</h1>
    <p class="mt-1 text-sm" style="color: var(--text-muted)">
      共 {{ filtered.length }} 道题，点击展开参考答案
    </p>

    <!-- 搜索 -->
    <div class="relative mt-5">
      <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm opacity-60">🔍</span>
      <input
        v-model="keyword"
        class="search-input"
        type="text"
        placeholder="搜索题目、关键词、公司…"
        @keyup.enter="onSearch"
      />
    </div>

    <!-- 分类筛选 -->
    <div class="mt-4 flex flex-wrap gap-2">
      <button class="chip cursor-pointer" :class="{ '!bg-[var(--accent)] !text-white': selected === 'all' }" @click="selectCategory('all')">
        全部
      </button>
      <button
        v-for="c in categories"
        :key="c.id"
        class="chip cursor-pointer"
        :class="{ '!bg-[var(--accent)] !text-white': selected === String(c.id) }"
        @click="selectCategory(String(c.id))"
      >
        {{ metaOf(c.code).icon }} {{ c.name }}
      </button>
    </div>

    <!-- 列表 -->
    <div class="mt-6 flex flex-col gap-3">
      <QuestionCard v-for="q in filtered" :key="q.id" :question="q" />
      <div v-if="!filtered.length" class="card p-10 text-center" style="color: var(--text-muted)">
        没有匹配的面试题
      </div>
    </div>
  </div>
</template>
