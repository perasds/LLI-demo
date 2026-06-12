import type { RetrievalResult } from '@/types/knowledge'

export function createMockAnswer(question: string, results: RetrievalResult[]) {
  if (results.length === 0) {
    return `针对“${question}”，当前知识资产中没有检索到高度相关的内容。建议补充更明确的业务关键词，或新增对应的知识资产后再次提问。`
  }

  const primary = results[0]
  const evidence = results
    .map((result, index) => `${index + 1}. ${result.asset.title}：${result.asset.content}`)
    .join('\n')

  return `根据已检索到的知识资产，优先参考《${primary.asset.title}》。\n\n综合判断：${primary.asset.content}\n\n补充依据：\n${evidence}\n\n以上为基于本地知识资产生成的 mock 回答，可用于验证问答、引用来源和 Agent Trace 的完整流程。`
}
