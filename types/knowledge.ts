export interface KnowledgeAsset {
  id: string
  title: string
  content: string
  tags: string[]
  createdAt: string
}

export interface RetrievalResult {
  asset: KnowledgeAsset
  score: number
  matchedKeywords: string[]
}

export interface QaResult {
  question: string
  results: RetrievalResult[]
  answer: string
  createdAt: string
}
