import type { KnowledgeAsset } from '@/types/knowledge'

const STORAGE_KEY = 'knowledge-assets-workbench'

const createdAt = '2026-01-01T00:00:00.000Z'

export const defaultKnowledgeAssets: KnowledgeAsset[] = [
  {
    id: 'asset-customer-segmentation',
    title: '客户分层规则',
    content:
      '根据客户近 90 天活跃度、合同金额、续费意向将客户分为高价值、成长型和风险客户。高价值客户需要客户成功经理每周跟进，风险客户需要建立专项挽回计划。',
    tags: ['客户成功', '分层', '续费'],
    createdAt,
  },
  {
    id: 'asset-refund-process',
    title: '退款处理流程',
    content:
      '当客户提交退款申请后，运营需要核验订单状态、服务使用情况，并在 3 个工作日内完成审批。超过审批时限的工单需要升级给运营负责人。',
    tags: ['退款', '工单', '运营流程'],
    createdAt,
  },
  {
    id: 'asset-knowledge-base-guideline',
    title: '企业知识库使用规范',
    content:
      '知识资产应包含清晰标题、业务背景、适用场景和维护人，避免上传重复或过期内容。重要制度类文档需要每季度复核一次。',
    tags: ['知识库', '规范', '资产管理'],
    createdAt,
  },
]

export function loadKnowledgeAssets(): KnowledgeAsset[] {
  if (typeof window === 'undefined') {
    return defaultKnowledgeAssets
  }

  const raw = window.localStorage.getItem(STORAGE_KEY)

  if (!raw) {
    saveKnowledgeAssets(defaultKnowledgeAssets)
    return defaultKnowledgeAssets
  }

  try {
    const parsed = JSON.parse(raw) as KnowledgeAsset[]
    return Array.isArray(parsed) ? parsed : defaultKnowledgeAssets
  } catch {
    saveKnowledgeAssets(defaultKnowledgeAssets)
    return defaultKnowledgeAssets
  }
}

export function saveKnowledgeAssets(assets: KnowledgeAsset[]) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(assets))
}
