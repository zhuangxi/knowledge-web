import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';

export interface Heading {
  id: string;
  text: string;
  level: number;
}

const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      if (lang && hljs.getLanguage(lang)) {
        return hljs.highlight(code, { language: lang }).value;
      }
      return hljs.highlightAuto(code).value;
    },
  }),
);

/** 去除 HTML 标签，得到纯文本 */
function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, '');
}

/**
 * 渲染 Markdown 为 HTML，并：
 * 1. 高亮代码块；
 * 2. 为 h1~h4 标题生成锚点 id，返回标题列表用于目录。
 */
export function renderMarkdown(text: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  if (!text) return { html: '', headings };

  const raw = marked.parse(text) as string;
  let i = 0;
  const html = raw.replace(/<h([1-4])>(.*?)<\/h\1>/g, (_m, level: string, inner: string) => {
    i += 1;
    const id = `heading-${i}`;
    headings.push({ id, text: stripTags(inner).trim(), level: Number(level) });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });

  return { html, headings };
}
