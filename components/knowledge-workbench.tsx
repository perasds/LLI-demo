'use client'

import type { FormEvent, ReactNode } from 'react'
import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import { createMockAnswer } from '@/lib/mock-answer'
import { retrieveTopAssets } from '@/lib/retrieval'
import { loadKnowledgeAssets, saveKnowledgeAssets } from '@/lib/storage'
import type { KnowledgeAsset, QaResult } from '@/types/knowledge'

const emptyForm = {
  title: '',
  content: '',
  tags: '',
}

type FormErrors = Partial<Record<keyof typeof emptyForm, string>>

function parseTags(value: string) {
  return Array.from(
    new Set(
      value
        .split(/[,，\s]+/)
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  )
}

export function KnowledgeWorkbench() {
  const [assets, setAssets] = useState<KnowledgeAsset[]>([])
  const [qaResult, setQaResult] = useState<QaResult | null>(null)
  const [question, setQuestion] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isAsking, setIsAsking] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [toast, setToast] = useState('')

  const assetCountLabel = useMemo(() => `${assets.length} 条知识资产`, [assets.length])
  const previewTags = useMemo(() => parseTags(form.tags), [form.tags])
  const canSubmitAsset = form.title.trim().length > 0 && form.content.trim().length > 0

  useEffect(() => {
    setAssets(loadKnowledgeAssets())
  }, [])

  useEffect(() => {
    if (!toast) {
      return
    }

    const timer = window.setTimeout(() => setToast(''), 1800)
    return () => window.clearTimeout(timer)
  }, [toast])

  function updateForm(field: keyof typeof emptyForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setFormErrors((current) => ({ ...current, [field]: undefined }))
  }

  function closeAssetModal() {
    setIsModalOpen(false)
    setForm(emptyForm)
    setFormErrors({})
  }

  function handleAddAsset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const title = form.title.trim()
    const content = form.content.trim()
    const tags = parseTags(form.tags)
    const nextErrors: FormErrors = {}

    if (!title) {
      nextErrors.title = '请填写标题'
    }

    if (title.length > 40) {
      nextErrors.title = '标题建议控制在 40 个字以内'
    }

    if (assets.some((asset) => asset.title.trim() === title)) {
      nextErrors.title = '已存在同名知识资产'
    }

    if (!content) {
      nextErrors.content = '请填写内容'
    }

    if (content.length < 12) {
      nextErrors.content = '内容稍微再具体一点，方便检索和引用'
    }

    if (tags.length > 8) {
      nextErrors.tags = '标签最多填写 8 个'
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors)
      setToast('请检查新增表单')
      return
    }

    const newAsset: KnowledgeAsset = {
      id: `asset-${Date.now()}`,
      title,
      content,
      tags,
      createdAt: new Date().toISOString(),
    }

    const nextAssets = [newAsset, ...assets]
    setAssets(nextAssets)
    saveKnowledgeAssets(nextAssets)
    setForm(emptyForm)
    setFormErrors({})
    setIsModalOpen(false)
    setToast('知识资产已保存')
  }

  function handleAsk() {
    const value = question.trim()

    if (!value) {
      setToast('请先输入问题')
      return
    }

    setIsAsking(true)

    window.setTimeout(() => {
      const results = retrieveTopAssets(value, assets)
      const answer = createMockAnswer(value, results)

      setQaResult({
        question: value,
        results,
        answer,
        createdAt: new Date().toISOString(),
      })
      setIsAsking(false)
    }, 300)
  }

  return (
    <main className="flex h-screen overflow-hidden bg-[#f6f8fc] flex-col">
      <header className="flex h-16 items-center justify-between border-b border-[#dfe8f4] bg-white/95 px-6 shadow-[0_1px_16px_rgb(42_68_112_/_6%)] backdrop-blur">
        <div className="flex h-full min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white shadow-[0_8px_18px_rgb(59_130_246_/_14%)] ring-1 ring-[#dbe8ff]">
            <Image alt="知识资产问答工作台 Logo" className="h-7 w-7 object-contain" height={28} src="/logo.png" width={28} priority />
          </div>
          <div className="flex h-11 min-w-0 flex-col justify-center">
            <h1 className="truncate text-lg font-bold leading-6 text-[#172033]">知识资产问答工作台</h1>
            <p className="truncate text-xs leading-4 text-slate-500">
              本地知识资产检索、Mock 回答、引用来源与 Agent Trace 一体化演示
            </p>
          </div>
        </div>
        <span className="rounded-full border border-[#c7ddff] bg-[#eff6ff] px-3 py-1 text-xs font-bold text-[#2563eb]">
          {assetCountLabel}
        </span>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="scroll-smooth-panel w-80 shrink-0 overflow-y-auto border-r border-[#e5edf7] bg-white/85 p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">Knowledge Assets</div>
              <h2 className="text-[17px] font-bold text-ink">知识资产</h2>
            </div>
            <button
              className="rounded-full bg-[#3b82f6] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_18px_rgb(59_130_246_/_18%)] transition hover:bg-[#2563eb]"
              type="button"
              onClick={() => setIsModalOpen(true)}
            >
              + 新增
            </button>
          </div>

          <div className="space-y-3">
            {assets.map((asset) => (
              <article
                className="rounded-xl border border-[#e7edf6] bg-white p-4 shadow-[0_8px_22px_rgb(42_68_112_/_4%)] transition hover:-translate-y-0.5 hover:border-[#bfd7ff] hover:shadow-[0_14px_28px_rgb(59_130_246_/_10%)]"
                key={asset.id}
              >
                <h3 className="text-sm font-bold text-ink">{asset.title}</h3>
                <p className="mt-2 line-clamp-3 text-[13px] leading-6 text-slate-600">{asset.content}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {asset.tags.map((tag) => (
                    <span className="rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2 py-0.5 text-xs text-[#2563eb]" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col overflow-hidden p-5">
          <section className="shrink-0 rounded-2xl border border-[#e5edf7] bg-white p-5 shadow-[0_12px_34px_rgb(42_68_112_/_5%)]">
            <div className="mb-4">
              <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">Question</div>
              <h2 className="text-[17px] font-bold text-ink">提出问题</h2>
            </div>
            <textarea
              className="h-28 w-full rounded-xl border border-[#d8e2ee] bg-[#fbfdff] px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-[#8bbcff] focus:bg-white focus:ring-4 focus:ring-[#3b82f6]/10"
              placeholder="例如：风险客户应该如何跟进？退款审批一般要多久？"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.ctrlKey && event.key === 'Enter') {
                  handleAsk()
                }
              }}
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[13px] text-slate-500">Ctrl + Enter 快速提问</span>
              <button
                className="rounded-full bg-[#3b82f6] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_18px_rgb(59_130_246_/_18%)] transition hover:bg-[#2563eb] disabled:cursor-not-allowed disabled:opacity-60"
                type="button"
                disabled={isAsking}
                onClick={handleAsk}
              >
                {isAsking ? '检索中...' : '▷ 提问'}
              </button>
            </div>
          </section>

          <div className="mt-4 grid min-h-0 flex-1 grid-cols-[minmax(0,1.12fr)_minmax(360px,0.88fr)] gap-4 overflow-hidden max-[1100px]:grid-cols-1 max-[1100px]:overflow-y-auto">
            <AnswerPanel qaResult={qaResult} />
            <AgentTrace qaResult={qaResult} />
          </div>
        </section>
      </div>

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/25 px-4 backdrop-blur-sm">
          <form className="w-full max-w-2xl rounded-2xl border border-[#e5edf7] bg-white p-6 shadow-[0_24px_70px_rgb(42_68_112_/_18%)]" onSubmit={handleAddAsset}>
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-ink">新增知识资产</h2>
                <p className="mt-1 text-sm text-slate-500">建议写清楚业务场景、规则和适用范围，后续检索会更准确。</p>
              </div>
              <button
                className="rounded-full px-3 py-1.5 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                type="button"
                onClick={closeAssetModal}
              >
                关闭
              </button>
            </div>
            <label className="mb-4 block">
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <span className="block text-sm font-semibold text-slate-700">标题</span>
                <span className="text-xs text-slate-400">{form.title.trim().length}/40</span>
              </div>
              <input
                className={`w-full rounded-xl border bg-[#fbfdff] px-3 py-2.5 outline-none transition focus:bg-white focus:ring-4 focus:ring-[#3b82f6]/10 ${
                  formErrors.title ? 'border-rose-300 focus:border-rose-400' : 'border-[#d8e2ee] focus:border-[#8bbcff]'
                }`}
                maxLength={60}
                placeholder="例如：客户续费判断规则"
                value={form.title}
                onChange={(event) => updateForm('title', event.target.value)}
              />
              {formErrors.title ? <p className="mt-1.5 text-xs text-rose-500">{formErrors.title}</p> : null}
            </label>
            <label className="mb-4 block">
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <span className="block text-sm font-semibold text-slate-700">内容</span>
                <span className="text-xs text-slate-400">{form.content.trim().length} 字</span>
              </div>
              <textarea
                className={`h-36 w-full rounded-xl border bg-[#fbfdff] px-3 py-2.5 leading-6 outline-none transition focus:bg-white focus:ring-4 focus:ring-[#3b82f6]/10 ${
                  formErrors.content ? 'border-rose-300 focus:border-rose-400' : 'border-[#d8e2ee] focus:border-[#8bbcff]'
                }`}
                placeholder="输入知识资产正文，建议包含业务背景、规则或处理流程"
                value={form.content}
                onChange={(event) => updateForm('content', event.target.value)}
              />
              {formErrors.content ? <p className="mt-1.5 text-xs text-rose-500">{formErrors.content}</p> : null}
            </label>
            <label className="mb-6 block">
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <span className="block text-sm font-semibold text-slate-700">标签</span>
                <span className="text-xs text-slate-400">{previewTags.length}/8</span>
              </div>
              <input
                className={`w-full rounded-xl border bg-[#fbfdff] px-3 py-2.5 outline-none transition focus:bg-white focus:ring-4 focus:ring-[#3b82f6]/10 ${
                  formErrors.tags ? 'border-rose-300 focus:border-rose-400' : 'border-[#d8e2ee] focus:border-[#8bbcff]'
                }`}
                placeholder="多个标签可用逗号或空格分隔，例如：续费，客户成功"
                value={form.tags}
                onChange={(event) => updateForm('tags', event.target.value)}
              />
              {previewTags.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {previewTags.map((tag) => (
                    <span className="rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2 py-0.5 text-xs text-[#2563eb]" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-slate-400">不填标签也可以保存，但标签能提升检索命中率。</p>
              )}
              {formErrors.tags ? <p className="mt-1.5 text-xs text-rose-500">{formErrors.tags}</p> : null}
            </label>
            <div className="flex justify-end gap-3">
              <button
                className="rounded-full border border-[#d8e2ee] px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                type="button"
                onClick={closeAssetModal}
              >
                取消
              </button>
              <button
                className="rounded-full bg-[#3b82f6] px-5 py-2 text-sm font-semibold text-white shadow-[0_8px_18px_rgb(59_130_246_/_18%)] transition hover:bg-[#2563eb] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!canSubmitAsset}
                type="submit"
              >
                保存
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {toast ? (
        <div className="fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      ) : null}
    </main>
  )
}

function AnswerPanel({ qaResult }: { qaResult: QaResult | null }) {
  return (
    <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-[#e5edf7] bg-white shadow-[0_12px_34px_rgb(42_68_112_/_5%)]">
      <div className="shrink-0 p-5 pb-3">
        <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">Answer</div>
        <h2 className="text-[17px] font-bold text-ink">回答与引用</h2>
      </div>

      {!qaResult ? (
        <EmptyState text="输入问题后，这里会展示 mock 回答和引用来源" />
      ) : (
        <div className="scroll-smooth-panel min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-5">
          <div className="mt-4 whitespace-pre-wrap break-words rounded-xl border border-[#e5edf7] bg-[#fbfdff] p-4 text-sm leading-7 text-slate-700">
            {qaResult.answer}
          </div>
          <div className="my-4 h-px bg-[#edf2f8]" />
          <div className="mb-3 font-bold text-ink">引用来源</div>
          {qaResult.results.length ? (
            <div className="divide-y divide-[#edf2f8]">
              {qaResult.results.map((result, index) => (
                <article className="flex min-w-0 gap-3 py-3" key={result.asset.id}>
                  <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#eff6ff] text-sm font-bold text-[#2563eb]">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="break-words font-bold text-ink">{result.asset.title}</div>
                    <p className="mt-1 break-words text-[13px] leading-6 text-slate-600">{result.asset.content}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {result.asset.tags.map((tag) => (
                        <span className="rounded-full border border-slate-200 px-2 py-0.5 text-xs text-slate-600" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className="h-fit shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    分数 {result.score}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-[#d8e2ee] bg-[#fbfdff] px-3 py-2 text-sm text-slate-600">暂无引用来源</div>
          )}
        </div>
      )}
    </section>
  )
}

function AgentTrace({ qaResult }: { qaResult: QaResult | null }) {
  return (
    <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-[#e5edf7] bg-white shadow-[0_12px_34px_rgb(42_68_112_/_5%)]">
      <div className="shrink-0 p-5 pb-3">
        <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">Agent Trace</div>
        <h2 className="text-[17px] font-bold text-ink">执行链路</h2>
      </div>

      {!qaResult ? (
        <EmptyState text="提问后展示检索和回答生成过程" />
      ) : (
        <div className="scroll-smooth-panel min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pb-5">
          <div className="space-y-5 border-l-2 border-[#dce8f5] pl-5">
          <TraceStep color="bg-[#3b82f6]" title="用户问题">
            <div className="break-words rounded-xl border border-[#e5edf7] bg-[#fbfdff] p-3 text-sm leading-6 text-slate-700">{qaResult.question}</div>
          </TraceStep>
          <TraceStep color="bg-purple-500" title="命中的知识资产">
            {qaResult.results.length ? (
              <div className="space-y-2">
                {qaResult.results.map((result) => (
                  <div className="min-w-0 rounded-xl border border-[#e5edf7] bg-[#fbfdff] p-3" key={result.asset.id}>
                    <div className="flex items-center justify-between gap-3">
                      <strong className="min-w-0 break-words text-sm text-ink">{result.asset.title}</strong>
                      <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
                        score {result.score}
                      </span>
                    </div>
                    <div className="mt-1 break-words text-[13px] leading-5 text-slate-500">匹配词：{result.matchedKeywords.join('、') || '无'}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="break-words rounded-xl border border-[#d8e2ee] bg-[#fbfdff] px-3 py-2 text-sm text-slate-600">没有检索到相关资产</div>
            )}
          </TraceStep>
          <TraceStep color="bg-emerald-500" title="最终回答">
            <div className="whitespace-pre-wrap break-words rounded-xl border border-[#e5edf7] bg-[#fbfdff] p-3 text-sm leading-6 text-slate-700">
              {qaResult.answer}
            </div>
          </TraceStep>
          </div>
        </div>
      )}
    </section>
  )
}

function TraceStep({
  title,
  color,
  children,
}: {
  title: string
  color: string
  children: ReactNode
}) {
  return (
    <div className="relative min-w-0">
      <span className={`absolute -left-[27px] top-1.5 h-3 w-3 rounded-full ring-4 ring-white ${color}`} />
      <div className="mb-2 font-bold text-ink">{title}</div>
      {children}
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="grid min-h-[180px] place-items-center text-center">
      <div>
        <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-[#f1f6fd] text-3xl text-[#b8c7da]">▤</div>
        <p className="text-sm text-slate-600">{text}</p>
      </div>
    </div>
  )
}
