<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { api } from '@/api/client';
import { useKnowledgeStore } from '@/stores/knowledge';
import { difficultyLabel, metaOf } from '@/utils/categoryMeta';
import type {
  Category,
  InterviewQuestion,
  KnowledgePoint,
  Subcategory,
} from '@/api/types';

const store = useKnowledgeStore();

type Tab = 'categories' | 'subcategories' | 'points' | 'questions';
const activeTab = ref<Tab>('categories');

const showForm = ref(false);
const editingId = ref<number | null>(null);
const saving = ref(false);
const error = ref('');

const importanceLabel = ['', '一般', '重要', '核心'];

const form = reactive({
  // category
  name: '',
  code: '',
  description: '',
  icon: '',
  sort_order: 0,
  status: 1,
  // subcategory
  category_id: undefined as number | undefined,
  chapter_index: undefined as number | undefined,
  // point
  subcategory_id: undefined as number | undefined,
  title: '',
  summary: '',
  content: '',
  difficulty: 1,
  importance: 1,
  tags: '',
  heading_level: undefined as number | undefined,
  heading_path: '',
  // question
  knowledge_point_id: undefined as number | undefined,
  question: '',
  answer: '',
  frequency: 1,
  company: '',
});

const tabs: { key: Tab; label: string }[] = [
  { key: 'categories', label: '技术大类' },
  { key: 'subcategories', label: '技术小类' },
  { key: 'points', label: '知识点' },
  { key: 'questions', label: '面试题' },
];

const categories = computed(() => [...store.categories].sort((a, b) => a.sort_order - b.sort_order));
const subs = computed(() =>
  [...store.subcategories].sort((a, b) => a.category_id - b.category_id || a.sort_order - b.sort_order),
);
const points = computed(() =>
  [...store.points].sort(
    (a, b) => a.subcategory_id - b.subcategory_id || a.sort_order - b.sort_order || a.id - b.id,
  ),
);
const questions = computed(() =>
  [...store.questions].sort(
    (a, b) => a.knowledge_point_id - b.knowledge_point_id || a.sort_order - b.sort_order,
  ),
);

function catLabel(id: number) {
  const c = store.categories.find((x) => x.id === id);
  return c ? `${metaOf(c.code).icon} ${c.name}` : `#${id}`;
}
function subLabel(id: number) {
  return store.subcategories.find((s) => s.id === id)?.name ?? `#${id}`;
}
function pointSub(id: number) {
  return store.pointToSubcategory.get(id);
}
function pointCount(subId: number) {
  return store.pointsBySubcategory.get(subId)?.length ?? 0;
}
function questionCount(subId: number) {
  return store.questionsBySubcategory.get(subId)?.length ?? 0;
}

function resetForm() {
  Object.assign(form, {
    name: '', code: '', description: '', icon: '', sort_order: 0, status: 1,
    category_id: undefined, chapter_index: undefined,
    subcategory_id: undefined, title: '', summary: '', content: '',
    difficulty: 1, importance: 1, tags: '', heading_level: undefined, heading_path: '',
    knowledge_point_id: undefined, question: '', answer: '', frequency: 1, company: '',
  });
}

function openCreate() {
  editingId.value = null;
  resetForm();
  error.value = '';
  showForm.value = true;
}

function openEditCategory(c: Category) {
  editingId.value = c.id;
  resetForm();
  Object.assign(form, {
    name: c.name, code: c.code, description: c.description, icon: c.icon,
    sort_order: c.sort_order, status: c.status,
  });
  showForm.value = true;
}

function openEditSub(s: Subcategory) {
  editingId.value = s.id;
  resetForm();
  Object.assign(form, {
    category_id: s.category_id, name: s.name, code: s.code, description: s.description,
    sort_order: s.sort_order, status: s.status, chapter_index: s.chapter_index ?? undefined,
  });
  showForm.value = true;
}

function openEditPoint(p: KnowledgePoint) {
  editingId.value = p.id;
  resetForm();
  Object.assign(form, {
    subcategory_id: p.subcategory_id, title: p.title, summary: p.summary,
    content: p.content ?? '', difficulty: p.difficulty, importance: p.importance,
    tags: p.tags, sort_order: p.sort_order, status: p.status,
    heading_level: p.heading_level ?? undefined, heading_path: p.heading_path ?? '',
  });
  showForm.value = true;
}

function openEditQuestion(q: InterviewQuestion) {
  editingId.value = q.id;
  resetForm();
  Object.assign(form, {
    knowledge_point_id: q.knowledge_point_id, title: q.title, question: q.question,
    answer: q.answer ?? '', difficulty: q.difficulty, frequency: q.frequency,
    company: q.company, tags: q.tags, sort_order: q.sort_order, status: q.status,
  });
  showForm.value = true;
}

async function save() {
  saving.value = true;
  error.value = '';
  try {
    if (activeTab.value === 'categories') {
      const data = {
        name: form.name, code: form.code, description: form.description, icon: form.icon,
        sort_order: Number(form.sort_order) || 0, status: form.status,
      };
      if (editingId.value) await api.update<Category>('/categories', editingId.value, data);
      else await api.create<Category>('/categories', data);
    } else if (activeTab.value === 'subcategories') {
      const data = {
        category_id: form.category_id, name: form.name, code: form.code,
        description: form.description, sort_order: Number(form.sort_order) || 0,
        status: form.status, chapter_index: form.chapter_index ?? null,
      };
      if (editingId.value) await api.update<Subcategory>('/subcategories', editingId.value, data);
      else await api.create<Subcategory>('/subcategories', data);
    } else if (activeTab.value === 'points') {
      const data = {
        subcategory_id: form.subcategory_id, title: form.title, summary: form.summary,
        content: form.content, difficulty: Number(form.difficulty), importance: Number(form.importance),
        tags: form.tags, sort_order: Number(form.sort_order) || 0, status: form.status,
        heading_level: form.heading_level ?? null, heading_path: form.heading_path,
      };
      if (editingId.value) await api.update<KnowledgePoint>('/points', editingId.value, data);
      else await api.create<KnowledgePoint>('/points', data);
    } else {
      const data = {
        knowledge_point_id: form.knowledge_point_id, title: form.title, question: form.question,
        answer: form.answer, difficulty: Number(form.difficulty), frequency: Number(form.frequency),
        company: form.company, tags: form.tags, sort_order: Number(form.sort_order) || 0, status: form.status,
      };
      if (editingId.value) await api.update<InterviewQuestion>('/questions', editingId.value, data);
      else await api.create<InterviewQuestion>('/questions', data);
    }
    showForm.value = false;
    await store.load(true);
  } catch (e) {
    error.value = e instanceof Error ? e.message : '保存失败';
  } finally {
    saving.value = false;
  }
}

async function removeItem(path: string, id: number, label: string) {
  if (!window.confirm(`确定删除「${label}」？此操作不可恢复。`)) return;
  try {
    await api.remove(path, id);
    await store.load(true);
  } catch (e) {
    window.alert(e instanceof Error ? e.message : '删除失败');
  }
}
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-8 sm:px-6">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-black sm:text-3xl" style="color: var(--text)">后台管理</h1>
        <p class="mt-1 text-sm" style="color: var(--text-muted)">对大类、小类、知识点、面试题进行增删改</p>
      </div>
      <button class="btn btn-primary" @click="openCreate">＋ 新增{{ tabs.find((t) => t.key === activeTab)?.label }}</button>
    </div>

    <!-- 标签页 -->
    <div class="mb-6 flex gap-2 rounded-xl border p-1" style="border-color: var(--border); background: var(--surface)">
      <button
        v-for="t in tabs"
        :key="t.key"
        class="flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors"
        :style="{
          background: activeTab === t.key ? 'var(--accent)' : 'transparent',
          color: activeTab === t.key ? '#fff' : 'var(--text-muted)',
        }"
        @click="activeTab = t.key"
      >
        {{ t.label }}
      </button>
    </div>

    <!-- 大类列表 -->
    <div v-if="activeTab === 'categories'" class="flex flex-col gap-3">
      <div v-for="c in categories" :key="c.id" class="card flex flex-wrap items-center gap-3 p-4">
        <span class="text-2xl">{{ metaOf(c.code).icon }}</span>
        <div class="min-w-0 flex-1">
          <p class="font-semibold" style="color: var(--text)">{{ c.name }}</p>
          <p class="truncate text-xs" style="color: var(--text-faint)">
            {{ c.code }} · {{ c.description }}
          </p>
        </div>
        <span class="chip">{{ store.subcategoriesByCategory.get(c.id)?.length ?? 0 }} 专题</span>
        <span class="chip">{{ store.questionCountByCategory.get(c.id) ?? 0 }} 题</span>
        <span :class="['chip', c.status ? '' : 'opacity-50']">{{ c.status ? '启用' : '停用' }}</span>
        <div class="flex gap-2">
          <button class="btn btn-sm" @click="openEditCategory(c)">编辑</button>
          <button class="btn btn-sm btn-danger" @click="removeItem('/categories', c.id, c.name)">删除</button>
        </div>
      </div>
    </div>

    <!-- 小类列表 -->
    <div v-else-if="activeTab === 'subcategories'" class="flex flex-col gap-3">
      <div v-for="s in subs" :key="s.id" class="card flex flex-wrap items-center gap-3 p-4">
        <div class="min-w-0 flex-1">
          <p class="font-semibold" style="color: var(--text)">{{ s.name }}</p>
          <p class="truncate text-xs" style="color: var(--text-faint)">
            {{ catLabel(s.category_id) }} · {{ s.code }}
            <template v-if="s.chapter_index"> · 第 {{ s.chapter_index }} 章</template>
          </p>
        </div>
        <span class="chip">{{ pointCount(s.id) }} 节</span>
        <span class="chip">{{ questionCount(s.id) }} 题</span>
        <div class="flex gap-2">
          <button class="btn btn-sm" @click="openEditSub(s)">编辑</button>
          <button class="btn btn-sm btn-danger" @click="removeItem('/subcategories', s.id, s.name)">删除</button>
        </div>
      </div>
    </div>

    <!-- 知识点列表 -->
    <div v-else-if="activeTab === 'points'" class="flex flex-col gap-3">
      <div v-for="p in points" :key="p.id" class="card flex flex-wrap items-center gap-3 p-4">
        <div class="min-w-0 flex-1">
          <p class="font-semibold" style="color: var(--text)">{{ p.title }}</p>
          <p class="truncate text-xs" style="color: var(--text-faint)">
            {{ catLabel(pointSub(p.id)?.category_id ?? 0) }} / {{ subLabel(p.subcategory_id) }}
            <template v-if="p.heading_path"> · {{ p.heading_path }}</template>
          </p>
        </div>
        <span class="chip">{{ difficultyLabel[p.difficulty] }}</span>
        <span class="chip">{{ importanceLabel[p.importance] }}</span>
        <div class="flex gap-2">
          <button class="btn btn-sm" @click="openEditPoint(p)">编辑</button>
          <button class="btn btn-sm btn-danger" @click="removeItem('/points', p.id, p.title)">删除</button>
        </div>
      </div>
    </div>

    <!-- 面试题列表 -->
    <div v-else class="flex flex-col gap-3">
      <div v-for="q in questions" :key="q.id" class="card flex flex-wrap items-center gap-3 p-4">
        <div class="min-w-0 flex-1">
          <p class="font-semibold" style="color: var(--text)">{{ q.title }}</p>
          <p class="truncate text-xs" style="color: var(--text-faint)">
            {{ subLabel(pointSub(q.knowledge_point_id)?.id ?? 0) }} · {{ difficultyLabel[q.difficulty] }} · {{ q.company }}
          </p>
        </div>
        <div class="flex gap-2">
          <button class="btn btn-sm" @click="openEditQuestion(q)">编辑</button>
          <button class="btn btn-sm btn-danger" @click="removeItem('/questions', q.id, q.title)">删除</button>
        </div>
      </div>
    </div>

    <!-- 表单弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showForm"
          class="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-10"
          @click.self="showForm = false"
        >
          <div class="card w-full max-w-lg p-6">
            <h2 class="mb-4 text-lg font-bold" style="color: var(--text)">
              {{ editingId ? '编辑' : '新增' }}{{ tabs.find((t) => t.key === activeTab)?.label }}
            </h2>

            <!-- 大类表单 -->
            <div v-if="activeTab === 'categories'" class="flex flex-col gap-4">
              <div class="field"><label>名称 *</label><input v-model="form.name" class="input" placeholder="如 JavaScript" /></div>
              <div class="field"><label>编码（英文标识）*</label><input v-model="form.code" class="input" placeholder="如 javascript" /></div>
              <div class="field"><label>图标</label><input v-model="form.icon" class="input" placeholder="如 ⚡" /></div>
              <div class="field"><label>描述</label><input v-model="form.description" class="input" /></div>
              <div class="grid grid-cols-2 gap-4">
                <div class="field"><label>排序值</label><input v-model.number="form.sort_order" type="number" class="input" /></div>
                <div class="field"><label>状态</label>
                  <select v-model.number="form.status" class="select">
                    <option :value="1">启用</option>
                    <option :value="0">停用</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 小类表单 -->
            <div v-else-if="activeTab === 'subcategories'" class="flex flex-col gap-4">
              <div class="field"><label>所属大类 *</label>
                <select v-model.number="form.category_id" class="select">
                  <option :value="undefined" disabled>选择大类</option>
                  <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                </select>
              </div>
              <div class="field"><label>名称 *</label><input v-model="form.name" class="input" placeholder="如 解构赋值" /></div>
              <div class="field"><label>编码 *</label><input v-model="form.code" class="input" placeholder="如 javascript-destructuring" /></div>
              <div class="field"><label>描述</label><input v-model="form.description" class="input" /></div>
              <div class="grid grid-cols-2 gap-4">
                <div class="field"><label>排序值</label><input v-model.number="form.sort_order" type="number" class="input" /></div>
                <div class="field"><label>章序号</label><input v-model.number="form.chapter_index" type="number" class="input" /></div>
              </div>
              <div class="field"><label>状态</label>
                <select v-model.number="form.status" class="select">
                  <option :value="1">启用</option>
                  <option :value="0">停用</option>
                </select>
              </div>
            </div>

            <!-- 知识点表单 -->
            <div v-else-if="activeTab === 'points'" class="flex flex-col gap-4">
              <div class="field"><label>所属小类 *</label>
                <select v-model.number="form.subcategory_id" class="select">
                  <option :value="undefined" disabled>选择小类</option>
                  <option v-for="s in subs" :key="s.id" :value="s.id">{{ catLabel(s.category_id) }} / {{ s.name }}</option>
                </select>
              </div>
              <div class="field"><label>标题 *</label><input v-model="form.title" class="input" placeholder="如 let 和 const 命令" /></div>
              <div class="field"><label>摘要</label><input v-model="form.summary" class="input" /></div>
              <div class="field"><label>详细内容（Markdown）</label><textarea v-model="form.content" class="textarea" placeholder="支持 Markdown 语法"></textarea></div>
              <div class="grid grid-cols-2 gap-4">
                <div class="field"><label>难度</label>
                  <select v-model.number="form.difficulty" class="select">
                    <option :value="1">初级</option><option :value="2">中级</option><option :value="3">高级</option>
                  </select>
                </div>
                <div class="field"><label>重要程度</label>
                  <select v-model.number="form.importance" class="select">
                    <option :value="1">一般</option><option :value="2">重要</option><option :value="3">核心</option>
                  </select>
                </div>
              </div>
              <div class="field"><label>标签（逗号分隔）</label><input v-model="form.tags" class="input" placeholder="ES6,解构" /></div>
              <div class="grid grid-cols-2 gap-4">
                <div class="field"><label>标题级别</label><input v-model.number="form.heading_level" type="number" min="1" max="6" class="input" /></div>
                <div class="field"><label>排序值</label><input v-model.number="form.sort_order" type="number" class="input" /></div>
              </div>
              <div class="field"><label>标题路径</label><input v-model="form.heading_path" class="input" placeholder="如 let 和 const 命令 > let 命令" /></div>
              <div class="field"><label>状态</label>
                <select v-model.number="form.status" class="select">
                  <option :value="1">启用</option>
                  <option :value="0">停用</option>
                </select>
              </div>
            </div>

            <!-- 面试题表单 -->
            <div v-else class="flex flex-col gap-4">
              <div class="field"><label>所属知识点 *</label>
                <select v-model.number="form.knowledge_point_id" class="select">
                  <option :value="undefined" disabled>选择知识点</option>
                  <option v-for="p in points" :key="p.id" :value="p.id">{{ subLabel(p.subcategory_id) }} / {{ p.title }}</option>
                </select>
              </div>
              <div class="field"><label>题目标题 *</label><input v-model="form.title" class="input" /></div>
              <div class="field"><label>题目内容</label><textarea v-model="form.question" class="textarea" rows="3"></textarea></div>
              <div class="field"><label>参考答案（Markdown）</label><textarea v-model="form.answer" class="textarea"></textarea></div>
              <div class="grid grid-cols-2 gap-4">
                <div class="field"><label>难度</label>
                  <select v-model.number="form.difficulty" class="select">
                    <option :value="1">初级</option><option :value="2">中级</option><option :value="3">高级</option>
                  </select>
                </div>
                <div class="field"><label>出现频率</label>
                  <select v-model.number="form.frequency" class="select">
                    <option :value="1">低频</option><option :value="2">中频</option><option :value="3">高频</option>
                  </select>
                </div>
              </div>
              <div class="field"><label>考察公司（逗号分隔）</label><input v-model="form.company" class="input" placeholder="字节,阿里,腾讯" /></div>
              <div class="field"><label>标签（逗号分隔）</label><input v-model="form.tags" class="input" placeholder="原型,继承" /></div>
              <div class="grid grid-cols-2 gap-4">
                <div class="field"><label>排序值</label><input v-model.number="form.sort_order" type="number" class="input" /></div>
                <div class="field"><label>状态</label>
                  <select v-model.number="form.status" class="select">
                    <option :value="1">启用</option>
                    <option :value="0">停用</option>
                  </select>
                </div>
              </div>
            </div>

            <p v-if="error" class="mt-4 text-sm" style="color: #ef4444">{{ error }}</p>

            <div class="mt-6 flex justify-end gap-3">
              <button class="btn" @click="showForm = false">取消</button>
              <button class="btn btn-primary" :disabled="saving" @click="save">
                {{ saving ? '保存中…' : '保存' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
