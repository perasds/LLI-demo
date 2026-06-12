import type { KnowledgeAsset, RetrievalResult } from '@/types/knowledge'

const STOP_WORDS = new Set([
  '的',
  '了',
  '和',
  '与',
  '及',
  '或',
  '吗',
  '呢',
  '是',
  '在',
  '怎么',
  '如何',
  '什么',
  '一下',
  '请问',
])

function normalizeText(text: string) {
  return text.toLowerCase().replace(/[，。！？、,.!?;；:：()[\]{}"'“”‘’]/g, ' ')
}

export function extractKeywords(question: string): string[] {
  const normalized = normalizeText(question)
  const chunks = normalized.split(/\s+/).filter(Boolean)
  const latinWords = chunks.filter((word) => /[a-z0-9]/.test(word) && word.length > 1)
  const chineseText = chunks.join('')
  const chineseTokens = chineseText.match(/[\u4e00-\u9fa5]{2,6}/g) ?? []
  const shortChineseTokens = Array.from(chineseText.matchAll(/[\u4e00-\u9fa5]{2}/g)).map((item) => item[0])

  return Array.from(new Set([...latinWords, ...chineseTokens, ...shortChineseTokens]))
    .map((word) => word.trim())
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word))
}

export function retrieveTopAssets(question: string, assets: KnowledgeAsset[], limit = 3): RetrievalResult[] {
  const keywords = extractKeywords(question)

  return assets
    .map((asset) => {
      const title = normalizeText(asset.title)
      const content = normalizeText(asset.content)
      const tags = asset.tags.map(normalizeText)
      const matchedKeywords = new Set<string>()
      let score = 0

      keywords.forEach((keyword) => {
        const normalizedKeyword = normalizeText(keyword).trim()

        if (!normalizedKeyword) {
          return
        }

        if (title.includes(normalizedKeyword)) {
          score += 6
          matchedKeywords.add(keyword)
        }

        if (tags.some((tag) => tag.includes(normalizedKeyword))) {
          score += 5
          matchedKeywords.add(keyword)
        }

        if (content.includes(normalizedKeyword)) {
          score += 2
          matchedKeywords.add(keyword)
        }
      })

      const fullText = `${title} ${content} ${tags.join(' ')}`
      if (question && fullText.includes(normalizeText(question).trim())) {
        score += 4
      }

      return {
        asset,
        score,
        matchedKeywords: Array.from(matchedKeywords),
      }
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}
