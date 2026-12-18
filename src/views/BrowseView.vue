<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useKnowledgeStore } from '@/stores/knowledge';
import { metaOf } from '@/utils/categoryMeta';
import { renderMarkdown, type Heading } from '@/utils/markdown';
import CategoryTree from '@/components/CategoryTree.vue';
import QuestionCard from '@/components/QuestionCard.vue';

const route = useRoute();
const router = useRouter();
const store = useKnowledgeStore();

const sidebarOpen = ref(false);

const selected = computed(() => store.subcategoryByCode.get(String(route.params.code ?? '')));
const category = computed(() =>
  selected.value ? store.categories.find((c) => c.id === selected.value!.category_id) : undefined,
);
const points = computed(() =>
  selected.value ? (store.pointsBySubcategory.get(selected.value.id) ?? []) : [],
);
const chapterPoint = computed(() =>
  points.value.find((p) => p.heading_level === 1) ?? points.value[0],
);
const questions = computed(() =>
  selected.value ? (store.questionsBySubcategory.get(selected.value.id) ?? []) : [],
);
const meta = computed(() => metaOf(category.value?.code ?? ''));

const rendered = computed(() =>
  points.value.length
    ? renderMarkdown(points.value.map((p) => p.content ?? '').join('\n\n'))
    : { html: '', headings: [] as Heading[] },
);
const tocHeadings = computed(() => rendered.value.headings.filter((h) => h.level > 1));

// 相邻知识点
const siblings = computed(() => {
  if (!category.value || !selected.value) return [];
  return [...(store.subcategoriesByCategory.get(category.value.id) ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );
});
const prevSub = computed(() => {
  if (!selected.value) return undefined;
  const i = siblings.value.findIndex((s) => s.id === selected.value!.id);
  return i > 0 ? siblings.value[i - 1] : undefined;
});
const nextSub = computed(() => {
  if (!selected.value) return undefined;
  const i = siblings.value.findIndex((s) => s.id === selected.value!.id);
  return i >= 0 && i < siblings.value.length - 1 ? siblings.value[i + 1] : undefined;
});

function selectSub(code: string) {
  sidebarOpen.value = false;
  router.push(`/subcategory/${code}`);
}
function goSub(code: string) {
  router.push(`/subcategory/${code}`);
}
function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
</script>

<template>
  <div class="mx-auto flex max-w-7xl">
    <!-- 左侧分类树（桌面） -->
    <aside
      class="sticky top-[57px] hidden h-[calc(100vh-57px)] w-64 shrink-0 overflow-y-auto border-r px-3 py-5 md:block"
      style="border-color: var(--border)"
    >
      <p class="mb-2 px-2.5 text-xs font-bold uppercase tracking-wide" style="color: var(--text-faint)">
        分类目录
      </p>
      <CategoryTree :selected-code="selected?.code" @select="selectSub" />
    </aside>

    <!-- 移动端抽屉 -->
    <Transition name="fade">
      <div v-if="sidebarOpen" class="fixed inset-0 z-50 md:hidden">
        <div class="absolute inset-0 bg-black/50" @click="sidebarOpen = false"></div>
        <div class="absolute left-0 top-0 h-full w-72 overflow-y-auto p-4" style="background: var(--bg)">
          <div class="mb-3 flex items-center justify-between">
            <span class="text-sm font-bold" style="color: var(--text)">分类目录</span>
            <button class="text-lg" style="color: var(--text-faint)" @click="sidebarOpen = false">✕</button>
          </div>
          <CategoryTree :selected-code="selected?.code" @select="selectSub" />
        </div>
      </div>
    </Transition>

    <!-- 右侧内容 -->
    <main class="min-w-0 flex-1 px-4 py-6 sm:px-8">
      <!-- 移动端目录按钮 -->
      <button
        class="mb-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm md:hidden"
        style="border-color: var(--border); color: var(--text)"
        @click="sidebarOpen = true"
      >
        ☰ 目录
      </button>

      <template v-if="selected">
        <header class="mb-6">
          <nav class="mb-3 flex items-center gap-2 text-sm" style="color: var(--text-faint)">
            <RouterLink to="/" class="hover:opacity-70" style="color: inherit">首页</RouterLink>
            <span>/</span>
            <span>{{ category?.name }}</span>
            <span>/</span>
            <span style="color: var(--text)">{{ selected.name }}</span>
          </nav>
          <div class="mb-3 flex flex-wrap items-center gap-2">
            <span class="text-xl">{{ meta.icon }}</span>
            <span class="chip">{{ category?.name }}</span>
            <span v-if="(chapterPoint?.importance ?? 0) >= 3" class="chip" style="color: var(--accent)">核心</span>
            <span v-if="points.length" class="chip">{{ points.length }} 个小节</span>
          </div>
          <h1 class="text-2xl font-black sm:text-3xl" style="color: var(--text)">{{ selected.name }}</h1>
          <p class="mt-2 text-base" style="color: var(--text-muted)">
            {{ chapterPoint?.summary || selected.description }}
          </p>
        </header>

        <!-- 目录锚点 -->
        <div v-if="tocHeadings.length" class="card mb-4 p-3">
          <span class="mr-2 text-xs font-semibold" style="color: var(--text-faint)">本文目录：</span>
          <button
            v-for="h in tocHeadings"
            :key="h.id"
            class="mr-2 text-sm underline-offset-2 hover:underline"
            style="color: var(--accent)"
            @click="scrollTo(h.id)"
          >
            {{ h.text }}
          </button>
        </div>

        <section class="card p-6">
          <div v-if="rendered.html" class="markdown" v-html="rendered.html"></div>
          <p v-else style="color: var(--text-muted)">该专题暂无内容。</p>
        </section>

        <!-- 相邻导航 -->
        <nav v-if="prevSub || nextSub" class="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            v-if="prevSub"
            class="card card-hover flex items-center gap-2 p-4 text-left"
            @click="goSub(prevSub.code)"
          >
            <span style="color: var(--text-faint)">←</span>
            <span class="min-w-0">
              <span class="block text-xs" style="color: var(--text-faint)">上一个</span>
              <span class="block truncate text-sm font-semibold" style="color: var(--text)">{{ prevSub.name }}</span>
            </span>
          </button>
          <button
            v-if="nextSub"
            class="card card-hover flex items-center justify-end gap-2 p-4 text-right sm:col-start-2"
            @click="goSub(nextSub.code)"
          >
            <span class="min-w-0">
              <span class="block text-xs" style="color: var(--text-faint)">下一个</span>
              <span class="block truncate text-sm font-semibold" style="color: var(--text)">{{ nextSub.name }}</span>
            </span>
            <span style="color: var(--text-faint)">→</span>
          </button>
        </nav>

        <section v-if="questions.length" class="mt-8">
          <h2 class="mb-4 text-lg font-bold" style="color: var(--text)">
            相关面试题
            <span class="ml-1 text-sm font-normal" style="color: var(--text-faint)">{{ questions.length }} 道</span>
          </h2>
          <div class="flex flex-col gap-3">
            <QuestionCard v-for="q in questions" :key="q.id" :question="q" />
          </div>
        </section>
      </template>

      <!-- 未选中时的欢迎页 -->
      <div v-else class="py-10">
        <span class="chip mb-4" style="color: var(--accent); border-color: color-mix(in srgb, var(--accent) 30%, transparent)">
          ✦ Frontend Knowledge Base
        </span>
        <h1 class="text-3xl font-black leading-tight sm:text-4xl" style="color: var(--text)">
          前端开发知识库
        </h1>
        <p class="mt-4 max-w-xl text-base" style="color: var(--text-muted)">
          从左侧分类树选择一个专题，右侧将展示该专题下的所有知识点与相关面试题。覆盖 {{ store.categories.length }} 大领域、{{ store.subcategories.length }} 个专题、{{ store.points.length }} 个知识点、{{ store.questions.length }} 道面试题。
        </p>
        <div class="mt-6 flex flex-wrap gap-3">
          <span class="chip !px-3 !py-1.5 text-sm"><b style="color: var(--text)">{{ store.categories.length }}</b> 大领域</span>
          <span class="chip !px-3 !py-1.5 text-sm"><b style="color: var(--text)">{{ store.subcategories.length }}</b> 专题</span>
          <span class="chip !px-3 !py-1.5 text-sm"><b style="color: var(--text)">{{ store.points.length }}</b> 知识点</span>
          <span class="chip !px-3 !py-1.5 text-sm"><b style="color: var(--text)">{{ store.questions.length }}</b> 面试题</span>
        </div>
      </div>
    </main>
  </div>
</template>
