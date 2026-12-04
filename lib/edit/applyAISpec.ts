import {
  applySpecPatch,
  formatSpecIssues,
  nestedToFlat,
  SPEC_DATA_PART_TYPE,
  validateSpec,
  type Spec,
  type SpecDataPart,
} from '@json-render/core'
import { pageCatalog } from '@/lib/page-catalog'

export type MessagePartLike = {
  type: string
  data?: unknown
}

export type ApplyAiSpecResult =
  /** 本次回复仅包含普通文本，没有产出页面变更。 */
  | { status: 'no-spec' }
  /** 变更已应用并通过 schema 与结构校验，可直接写入 store。 */
  | { status: 'ok'; spec: Spec }
  /** 应用 patch 失败或结果不合法，需保留原页面并提示错误。 */
  | { status: 'invalid'; reason: string }

/**
 * 校验 `data-spec` 消息分片的 `data` 是否为合法的 `SpecDataPart` 载荷
 *（支持单条 JSON Patch、完整平铺 Spec 或嵌套树状 Spec）。
 */
function isSpecDataPart(data: unknown): data is SpecDataPart {
  if (typeof data !== 'object' || data === null) return false
  const obj = data as Record<string, unknown>

  if (obj.type === 'patch') {
    return typeof obj.patch === 'object' && obj.patch !== null
  }
  if (obj.type === 'flat' || obj.type === 'nested') {
    return typeof obj.spec === 'object' && obj.spec !== null
  }
  return false
}

/**
 * 从单条 AI 回复的 `parts` 中提取 `json-render` 变更指令，基于请求发起时的
 * `baseSpec` 快照应用并校验，返回可直接落库的新 `Spec` 或失败原因。
 *
 * 注意：此函数保持纯函数语义，不直接修改传入的 `baseSpec` 与 store 状态。
 */
export function applyAIPartsToSpec(
  baseSpec: Spec | undefined,
  parts: readonly MessagePartLike[]
): ApplyAiSpecResult {
  const specPayloads: SpecDataPart[] = []
  for (const part of parts) {
    if (part.type === SPEC_DATA_PART_TYPE && isSpecDataPart(part.data)) {
      specPayloads.push(part.data)
    }
  }

  // AI 只进行普通对话、未输出 ```spec 代码块时，跳过页面更新。
  if (specPayloads.length === 0) {
    return { status: 'no-spec' }
  }

  // applySpecPatch 会原地修改对象，因此必须在深拷贝草稿上操作，
  // 避免校验失败时污染 store 里正在展示的原页面。
  const draft: Spec = baseSpec
    ? structuredClone(baseSpec)
    : { root: '', elements: {} }

  try {
    for (const payload of specPayloads) {
      if (payload.type === 'patch') {
        applySpecPatch(draft, payload.patch)
      } else if (payload.type === 'flat') {
        Object.assign(draft, payload.spec)
      } else if (payload.type === 'nested') {
        // 嵌套树需要先转为 root + elements 的平铺结构，才能被渲染器消费。
        Object.assign(draft, nestedToFlat(payload.spec))
      }
    }
  } catch (error) {
    return {
      status: 'invalid',
      reason: error instanceof Error ? error.message : '应用 patch 失败',
    }
  }

  // 第一层校验：确保组件名与 props 符合 pageCatalog 的 Zod 约束。
  const catalogResult = pageCatalog.validate(draft)
  if (!catalogResult.success) {
    return {
      status: 'invalid',
      reason:
        catalogResult.error?.issues[0]?.message ??
        '组件属性不符合 catalog 约束',
    }
  }

  // 第二层校验：确保 root 存在、children 引用没有悬空或断链。
  const structuralResult = validateSpec(draft)
  if (!structuralResult.valid) {
    return {
      status: 'invalid',
      reason: formatSpecIssues(structuralResult.issues),
    }
  }

  return { status: 'ok', spec: draft }
}
