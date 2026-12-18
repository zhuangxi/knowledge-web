import axios from 'axios';
import type {
  Category,
  InterviewQuestion,
  KnowledgePoint,
  Subcategory,
} from './types';

const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

http.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err?.response?.data?.message || err.message || '请求失败';
    return Promise.reject(new Error(msg));
  },
);

interface ListResponse<T> {
  success: boolean;
  data: { list: T[]; total: number; page: number; pageSize: number };
}

/** 分页拉取全量数据（pageSize 上限 100，自动翻页） */
async function fetchAll<T>(path: string, params: Record<string, unknown> = {}): Promise<T[]> {
  const all: T[] = [];
  let page = 1;
  const pageSize = 100;
  for (;;) {
    const { data } = await http.get<ListResponse<T>>(path, {
      params: { ...params, page, pageSize },
    });
    all.push(...data.data.list);
    if (all.length >= data.data.total || data.data.list.length === 0) break;
    page += 1;
  }
  return all;
}

export const api = {
  categories: () => fetchAll<Category>('/categories'),
  subcategories: () => fetchAll<Subcategory>('/subcategories'),
  points: () => fetchAll<KnowledgePoint>('/points'),
  questions: () => fetchAll<InterviewQuestion>('/questions'),

  create: <T>(path: string, data: Partial<T>) =>
    http.post(path, data).then((r) => r.data.data as T),
  update: <T>(path: string, id: number, data: Partial<T>) =>
    http.put(`${path}/${id}`, data).then((r) => r.data.data as T),
  remove: (path: string, id: number) =>
    http.delete(`${path}/${id}`).then((r) => r.data),
};
