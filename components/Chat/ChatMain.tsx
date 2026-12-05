'use client'
import type { UIMessage } from 'ai'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '../ui/message-scroller'
import { Message, MessageContent } from '../ui/message'
import { Bubble, BubbleContent } from '../ui/bubble'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceLine,
  TraceTitle,
} from '../ui/trace'
import { Streamdown } from 'streamdown'
import { useEffect, useState } from 'react'

interface ChatMainProps {
  messages: UIMessage[]
}

function ReasoningTrace({
  text,
  streaming,
}: {
  text: string
  streaming: boolean
}) {
  // null 表示跟随 streaming（思考中展开、结束后自动收起）；用户点过之后听用户的。
  const [manualOpen, setManualOpen] = useState<boolean | null>(false)
  const open = manualOpen ?? streaming

  return (
    <Trace className="mb-2">
      <TraceCollapsible
        open={open}
        onOpenChange={(nextOpen) => setManualOpen(nextOpen)}
      >
        <TraceCollapsibleTrigger>
          <TraceLine status={streaming ? 'running' : undefined}>
            <TraceTitle>{streaming ? '思考中...' : '思考结果'}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Streamdown className="chat-markdown min-w-0 text-xs">
            {text}
          </Streamdown>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}

export default function ChatMain({ messages }: ChatMainProps) {
  return (
    <main className="flex-1 min-h-0 w-full overflow-hidden">
      <MessageScrollerProvider autoScroll>
        <MessageScroller>
          <MessageScrollerViewport>
            <MessageScrollerContent className="p-3">
              {messages.map((message) => {
                const isUser = message.role === 'user'
                const align = isUser ? 'end' : 'start'
                return (
                  <MessageScrollerItem
                    key={message.id}
                    messageId={message.id}
                    scrollAnchor={isUser}
                  >
                    <Message align={align}>
                      <MessageContent>
                        <Bubble
                          align={align}
                          variant={isUser ? 'muted' : 'ghost'}
                        >
                          <BubbleContent
                            className={
                              isUser
                                ? 'whitespace-pre-wrap'
                                : 'whitespace-normal'
                            }
                          >
                            {message.parts.map((part, index) => {
                              if (part.type === 'reasoning') {
                                if (
                                  !part.text.trim() &&
                                  part.state !== 'streaming'
                                )
                                  return null
                                const streaming = part.state === 'streaming'

                                return (
                                  <ReasoningTrace
                                    key={index}
                                    text={part.text}
                                    streaming={streaming}
                                  />
                                )
                              }
                              if (part.type !== 'text') return null
                              return isUser ? (
                                <span key={index}>{part.text}</span>
                              ) : (
                                <Streamdown
                                  key={index}
                                  className="chat-markdown min-w-0"
                                >
                                  {part.text}
                                </Streamdown>
                              )
                            })}
                          </BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                )
              })}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
    </main>
  )
}
