'use client'
import ChatHeader from '../aiChat/ChatHeader'
import ChatFooter from '../aiChat/ChatFooter'
import ChatMain from '../aiChat/ChatMain'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { toast } from '../ui/toast'
import { useCanvasStore } from '@/stores/canvasStore'
import { useRef } from 'react'
import { Spec } from '@json-render/core'
import { applyAIPartsToSpec } from '@/lib/edit/applyAISpec'

interface RightPanelProps {
  onClose: () => void
}

export default function RightPanel({ onClose }: RightPanelProps) {
  const targetPageId = 'page-1'
  const targetSpec = useCanvasStore(
    (state) => state.items.find((item) => item.id === 'page-1')?.spec
  )
  const updatePageSpec = useCanvasStore((s) => s.updatePageSpec)

  // 发送请求时锁定目标页和当时快照，避免流式结束前切换目标导致写错页面。
  const pendingTargetRef = useRef<{ pageId: string; baseSpec?: Spec } | null>(
    null
  )

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
    onFinish: ({ message, isError, isAbort }) => {
      const pending = pendingTargetRef.current
      pendingTargetRef.current = null
      if (isError || isAbort || !pending) return

      const result = applyAIPartsToSpec(pending.baseSpec, message.parts)

      if (result.status === 'no-spec') return
      if (result.status === 'invalid') {
        toast.add({
          type: 'error',
          title: '页面更新失败',
          description: result.reason,
        })
        return
      }

      updatePageSpec(pending.pageId, result.spec)
    },
    onError: () => {
      toast.add({
        type: 'error',
        title: '发送失败',
        description: '请稍后重试',
      })
    },
  })
  const busy = status === 'submitted' || status === 'streaming'
  return (
    <div
      className={`absolute inset-0 flex flex-col overflow-hidden items-center justify-between`}
    >
      <ChatHeader onClose={onClose} />
      <ChatMain messages={messages} />
      <ChatFooter
        busy={busy}
        onSend={(text) => {
          pendingTargetRef.current = {
            pageId: targetPageId,
            baseSpec: targetSpec,
          }
          void sendMessage(
            { text },
            { body: { currentSpec: targetSpec ?? null } }
          )
        }}
      />
    </div>
  )
}
