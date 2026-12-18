<script setup lang="ts">
import { onMounted } from 'vue';
import { useKnowledgeStore } from '@/stores/knowledge';
import TopBar from '@/components/TopBar.vue';

const store = useKnowledgeStore();

onMounted(() => {
  // 初始化主题
  const saved = localStorage.getItem('km-theme');
  if (
    saved === 'dark' ||
    (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)
  ) {
    document.documentElement.classList.add('dark');
  }
  store.load();
});
</script>

<template>
  <TopBar />
  <main class="flex-1">
    <RouterView />
  </main>
  <footer
    class="border-t px-6 py-8 text-center text-sm"
    style="border-color: var(--border); color: var(--text-faint)"
  >
    前端知识库 · Knowledge Base · Vue 3 + Vite + TypeScript + Tailwind CSS
  </footer>
</template>
