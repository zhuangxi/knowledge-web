export interface CategoryMeta {
  icon: string;
  color: string;
}

/** 分类可视化元信息：图标 + 主题色（与知识图谱配色一致） */
export const categoryMeta: Record<string, CategoryMeta> = {
  html: { icon: '🏷️', color: '#f97316' },
  css: { icon: '🎨', color: '#ec4899' },
  javascript: { icon: '⚡', color: '#eab308' },
  typescript: { icon: '🔷', color: '#3b82f6' },
  framework: { icon: '🧩', color: '#06b6d4' },
  state: { icon: '🔀', color: '#8b5cf6' },
  build: { icon: '🛠️', color: '#22c55e' },
  package: { icon: '📦', color: '#14b8a6' },
  fullstack: { icon: '🚀', color: '#7c3aed' },
  network: { icon: '🌐', color: '#ef4444' },
  browser: { icon: '🔬', color: '#6366f1' },
  performance: { icon: '⚡', color: '#10b981' },
  testing: { icon: '🧪', color: '#f43f5e' },
  security: { icon: '🛡️', color: '#f59e0b' },
  engineering: { icon: '⚙️', color: '#64748b' },
  crossplatform: { icon: '📱', color: '#d946ef' },
};

export function metaOf(code: string): CategoryMeta {
  return categoryMeta[code] ?? { icon: '📚', color: '#6366f1' };
}

export const difficultyLabel = ['', '初级', '中级', '高级'];
export const frequencyLabel = ['', '低频', '中频', '高频'];
