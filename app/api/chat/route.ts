import {
  streamText,
  type UIMessage,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
} from 'ai'
import { models } from '@/lib/models'
import { isNonEmptySpec, pipeJsonRender, Spec } from '@json-render/core'
import { pageCatalog } from '@/lib/page-catalog'

export async function POST(req: Request) {
  const {
    messages,
    modelId = 'deepseek-flash',
    currentSpec,
  }: {
    messages: UIMessage[]
    modelId?: string
    currentSpec: Spec | null
  } = await req.json()

  const model = models.get(modelId)

  if (!model) {
    return new Response('不支持的模型', { status: 400 })
  }

  const baseSystem = pageCatalog.prompt({
    mode: 'inline',
    editModes: ['patch'],
  })
  const system = isNonEmptySpec(currentSpec)
    ? `${baseSystem}\n\nCURRENT UI STATE (update using RFC 6902 JSON Patch ops):\n${JSON.stringify(currentSpec, null, 2)}`
    : baseSystem

  const result = streamText({
    model,
    system,
    messages: await convertToModelMessages(messages),
    providerOptions: {
      deepseek: {
        thinking: { type: 'enabled' },
      },
    },
  })

  return createUIMessageStreamResponse({
    stream: pipeJsonRender(toUIMessageStream({ stream: result.stream })),
  })
}
