export interface Category {
  id: number;
  name: string;
  code: string;
  description: string;
  icon: string;
  sort_order: number;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface Subcategory {
  id: number;
  category_id: number;
  name: string;
  code: string;
  description: string;
  sort_order: number;
  status: number;
  document_section_id?: number | null;
  chapter_index?: number | null;
  source_format?: string;
  content_hash?: string | null;
}

export interface KnowledgePoint {
  id: number;
  subcategory_id: number;
  title: string;
  summary: string;
  content: string;
  difficulty: number;
  importance: number;
  tags: string;
  sort_order: number;
  status: number;
  document_id?: number | null;
  document_section_id?: number | null;
  heading_level?: number | null;
  heading_path?: string | null;
  source_format?: string;
  content_hash?: string | null;
}

export interface InterviewQuestion {
  id: number;
  knowledge_point_id: number;
  title: string;
  question: string;
  answer: string;
  difficulty: number;
  frequency: number;
  company: string;
  tags: string;
  sort_order: number;
  status: number;
}
