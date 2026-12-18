<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import * as echarts from 'echarts/core';
import { GraphChart } from 'echarts/charts';
import { TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useKnowledgeStore } from '@/stores/knowledge';
import { metaOf } from '@/utils/categoryMeta';

echarts.use([GraphChart, TooltipComponent, CanvasRenderer]);

const router = useRouter();
const store = useKnowledgeStore();

const el = ref<HTMLDivElement | null>(null);
let chart: echarts.ECharts | null = null;
let observer: MutationObserver | null = null;

const sortedCategories = computed(() =>
  [...store.categories].sort((a, b) => a.sort_order - b.sort_order),
);

function textColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#1e293b';
}
function faintColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--text-faint').trim() || '#8b93a8';
}

interface GraphNode {
  id: string;
  name: string;
  symbolSize: number;
  value: number;
  code: string;
  kind: 'category' | 'subcategory';
  category: number;
  itemStyle: { color: string; opacity: number };
  label?: { show: boolean; fontSize: number; fontWeight?: string };
  questionCount?: number;
}

function buildOption() {
  const cats = sortedCategories.value;
  const nodes: GraphNode[] = [];
  const links: { source: string; target: string }[] = [];

  cats.forEach((c, ci) => {
    const meta = metaOf(c.code);
    const subs = store.subcategoriesByCategory.get(c.id) ?? [];
    const catQuestion = store.questionCountByCategory.get(c.id) ?? 0;

    nodes.push({
      id: `cat-${c.id}`,
      name: c.name,
      symbolSize: 40,
      value: catQuestion,
      code: c.code,
      kind: 'category',
      category: 0,
      itemStyle: { color: meta.color, opacity: 1 },
      label: { show: true, fontSize: 14, fontWeight: 'bold' },
      questionCount: catQuestion,
    });

    for (const s of subs) {
      const sectionCount = store.pointsBySubcategory.get(s.id)?.length ?? 0;
      const qcount = store.questionsBySubcategory.get(s.id)?.length ?? 0;
      nodes.push({
        id: `sub-${s.id}`,
        name: s.name,
        symbolSize: 8 + Math.min(Math.max(sectionCount, qcount) * 2, 22),
        value: sectionCount,
        code: s.code,
        kind: 'subcategory',
        category: ci + 1,
        itemStyle: { color: meta.color, opacity: 0.72 },
        questionCount: qcount,
      });
      links.push({ source: `cat-${c.id}`, target: `sub-${s.id}` });
    }
  });

  return {
    backgroundColor: 'transparent',
    tooltip: {
      backgroundColor: 'rgba(20,24,43,0.92)',
      borderWidth: 0,
      textStyle: { color: '#e8ebf5' },
      formatter: (p: { dataType: string; data: GraphNode }) => {
        if (p.dataType !== 'node') return '';
        const n = p.data;
        return n.kind === 'category'
          ? `<b>${n.name}</b><br/>专题：${store.subcategoriesByCategory.get(Number(n.id.replace('cat-', '')))?.length ?? 0} 个<br/>面试题：${n.questionCount ?? 0} 道`
          : `<b>${n.name}</b><br/>知识点：${n.value} 个<br/>面试题：${n.questionCount ?? 0} 道<br/><span style="opacity:.6">点击查看详情</span>`;
      },
    },
    series: [
      {
        type: 'graph',
        layout: 'force',
        roam: true,
        draggable: true,
        data: nodes,
        links,
        force: {
          repulsion: 260,
          edgeLength: [40, 120],
          gravity: 0.08,
          friction: 0.2,
        },
        label: {
          show: true,
          position: 'right',
          color: textColor(),
          fontSize: 11,
        },
        lineStyle: {
          color: 'source',
          opacity: 0.18,
          curveness: 0.25,
          width: 1,
        },
        emphasis: {
          focus: 'adjacency',
          label: { show: true, fontWeight: 'bold' },
          lineStyle: { opacity: 0.6, width: 2 },
        },
        blur: { itemStyle: { opacity: 0.12 } },
      },
    ],
  };
}

function render() {
  if (!chart) return;
  chart.setOption(buildOption(), true);
}

function init() {
  if (!el.value) return;
  chart = echarts.init(el.value);
  chart.on('click', (params) => {
    const data = params.data as GraphNode | undefined;
    if (!data || params.dataType !== 'node') return;
    if (data.kind === 'category') router.push(`/category/${data.code}`);
    else router.push(`/subcategory/${data.code}`);
  });
  render();
}

onMounted(() => {
  init();
  window.addEventListener('resize', onResize);
  observer = new MutationObserver(() => render());
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize);
  observer?.disconnect();
  chart?.dispose();
  chart = null;
});

function onResize() {
  chart?.resize();
}

// 提示文案颜色
const hint = faintColor();
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
    <header class="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-black sm:text-3xl" style="color: var(--text)">知识图谱</h1>
        <p class="mt-1 text-sm" style="color: var(--text-muted)">
          大类与知识点的网状结构，滚轮缩放、拖拽平移、点击节点进入详情
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <span class="chip">{{ store.categories.length }} 大类</span>
        <span class="chip">{{ store.subcategories.length }} 专题</span>
        <span class="chip">{{ store.points.length }} 知识点</span>
        <span class="chip">{{ store.questions.length }} 面试题</span>
      </div>
    </header>

    <div
      ref="el"
      class="card w-full"
      style="height: calc(100vh - 180px); min-height: 480px; padding: 8px"
    ></div>

    <p class="mt-3 text-center text-xs" :style="{ color: hint }">
      提示：节点大小表示面试题数量，颜色对应所属大类
    </p>
  </div>
</template>
