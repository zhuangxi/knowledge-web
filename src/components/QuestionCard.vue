<script setup lang="ts">
import { ref } from 'vue';
import type { InterviewQuestion } from '@/api/types';
import { difficultyLabel, frequencyLabel } from '@/utils/categoryMeta';
import MarkdownContent from './MarkdownContent.vue';

defineProps<{ question: InterviewQuestion }>();

const expanded = ref(false);

function companies(q: InterviewQuestion): string[] {
  return q.company
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}
</script>

<template>
  <article class="card overflow-hidden">
    <button
      class="flex w-full items-start gap-3 px-5 py-4 text-left"
      style="background: transparent"
      @click="expanded = !expanded"
    >
      <span
        class="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-bold"
        style="background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--accent)"
      >
        Q
      </span>
      <div class="min-w-0 flex-1">
        <h3 class="text-[15px] font-semibold leading-snug" style="color: var(--text)">
          {{ question.title }}
        </h3>
        <div class="mt-2 flex flex-wrap items-center gap-2">
          <span class="chip">难度 {{ difficultyLabel[question.difficulty] }}</span>
          <span class="chip">{{ frequencyLabel[question.frequency] }}</span>
          <span v-for="c in companies(question)" :key="c" class="chip" style="color: var(--accent)">
            {{ c }}
          </span>
        </div>
      </div>
      <span
        class="mt-1 text-lg transition-transform"
        :style="{ color: 'var(--text-faint)', transform: expanded ? 'rotate(180deg)' : 'none' }"
      >
        ▾
      </span>
    </button>

    <Transition name="fade">
      <div v-if="expanded" class="border-t px-5 py-4" style="border-color: var(--border)">
        <p class="mb-3 text-sm font-medium" style="color: var(--text-muted)">{{ question.question }}</p>
        <MarkdownContent :content="question.answer" />
      </div>
    </Transition>
  </article>
</template>
