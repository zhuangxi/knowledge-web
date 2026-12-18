import { defineStore } from 'pinia';
import { api } from '@/api/client';
import type {
  Category,
  InterviewQuestion,
  KnowledgePoint,
  Subcategory,
} from '@/api/types';

export const useKnowledgeStore = defineStore('knowledge', {
  state: () => ({
    categories: [] as Category[],
    subcategories: [] as Subcategory[],
    points: [] as KnowledgePoint[],
    questions: [] as InterviewQuestion[],
    loading: false,
    loaded: false,
    error: '',
  }),

  getters: {
    categoryByCode: (s) => new Map(s.categories.map((c) => [c.code, c])),
    subcategoryByCode: (s) => new Map(s.subcategories.map((x) => [x.code, x])),
    subcategoriesByCategory: (s) => {
      const m = new Map<number, Subcategory[]>();
      for (const x of s.subcategories) {
        if (!m.has(x.category_id)) m.set(x.category_id, []);
        m.get(x.category_id)!.push(x);
      }
      return m;
    },
    /** 每个小类（章节/专题）下的所有知识点，按 sort_order 排序 */
    pointsBySubcategory: (s) => {
      const m = new Map<number, KnowledgePoint[]>();
      for (const p of s.points) {
        if (!m.has(p.subcategory_id)) m.set(p.subcategory_id, []);
        m.get(p.subcategory_id)!.push(p);
      }
      for (const arr of m.values()) {
        arr.sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      }
      return m;
    },
    /** 每个小类下最靠前的一个知识点（通常是章节引言） */
    firstPointBySubcategory: (s) => {
      const m = new Map<number, KnowledgePoint>();
      for (const p of s.points) {
        const cur = m.get(p.subcategory_id);
        if (!cur || p.sort_order < cur.sort_order || (p.sort_order === cur.sort_order && p.id < cur.id)) {
          m.set(p.subcategory_id, p);
        }
      }
      return m;
    },
    /** 知识点 id -> 所属小类 */
    pointToSubcategory: (s) => {
      const subById = new Map(s.subcategories.map((x) => [x.id, x]));
      const m = new Map<number, Subcategory>();
      for (const p of s.points) {
        const sub = subById.get(p.subcategory_id);
        if (sub) m.set(p.id, sub);
      }
      return m;
    },
    /** 每个知识点下的面试题 */
    questionsByPoint: (s) => {
      const m = new Map<number, InterviewQuestion[]>();
      for (const q of s.questions) {
        if (!m.has(q.knowledge_point_id)) m.set(q.knowledge_point_id, []);
        m.get(q.knowledge_point_id)!.push(q);
      }
      return m;
    },
    /** 每个小类下所有知识点汇总的面试题 */
    questionsBySubcategory: (s) => {
      const pointToSub = new Map(s.points.map((p) => [p.id, p.subcategory_id]));
      const m = new Map<number, InterviewQuestion[]>();
      for (const q of s.questions) {
        const subId = pointToSub.get(q.knowledge_point_id);
        if (subId === undefined) continue;
        if (!m.has(subId)) m.set(subId, []);
        m.get(subId)!.push(q);
      }
      return m;
    },
    /** 每个大类下的面试题总数 */
    questionCountByCategory: (s) => {
      const pointToSub = new Map(s.points.map((p) => [p.id, p.subcategory_id]));
      const subToCat = new Map(s.subcategories.map((x) => [x.id, x.category_id]));
      const m = new Map<number, number>();
      for (const q of s.questions) {
        const subId = pointToSub.get(q.knowledge_point_id);
        if (subId === undefined) continue;
        const cat = subToCat.get(subId);
        if (cat === undefined) continue;
        m.set(cat, (m.get(cat) ?? 0) + 1);
      }
      return m;
    },
  },

  actions: {
    async load(force = false) {
      if (this.loaded && !force) return;
      this.loading = true;
      this.error = '';
      try {
        const [categories, subcategories, points, questions] = await Promise.all([
          api.categories(),
          api.subcategories(),
          api.points(),
          api.questions(),
        ]);
        this.categories = categories;
        this.subcategories = subcategories;
        this.points = points;
        this.questions = questions;
        this.loaded = true;
      } catch (e) {
        this.error = e instanceof Error ? e.message : '加载数据失败';
      } finally {
        this.loading = false;
      }
    },
  },
});
