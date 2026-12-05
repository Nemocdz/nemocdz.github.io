// 栏目定义单独放，content.config.ts 也要引用，不能依赖 astro:content
export const CATEGORY_KEYS = ['agent', 'data', 'tools', 'photo'] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const CATEGORIES: Record<CategoryKey, { num: string; title: string; description: string }> = {
  agent: { num: '01', title: 'Agent 工程', description: '多 Agent 协作、验证与评审、上下文与缓存、工具调用。' },
  data: { num: '02', title: '数据与口径', description: '一个指标为什么变了、统计口径的坑、广告投放的数据分析。' },
  tools: { num: '03', title: '工具与工作流', description: '自建命令行工具、自动化、终端与效率工具。' },
  photo: { num: '04', title: '摄影与数码', description: '器材取舍、工作流、实拍判断。' },
};
