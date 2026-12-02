import type { MouseEventHandler } from 'react'
import PageRenderer from './PageRenderer'
import type { CanvasItem } from './types'
import { PageEditingProvider } from './PageEditingContext'

type CanvasPageProps = {
  item: CanvasItem
  interactive: boolean
  onMouseDown: MouseEventHandler<HTMLDivElement>
  onUpdateElementProps: (elementId: string, patch: Record<string, unknown>) => void
}

export default function CanvasPage({ item, interactive, onMouseDown, onUpdateElementProps }: CanvasPageProps) {
  // 外壳负责画布上的位置和尺寸，内部交给 PageRenderer 渲染页面内容。
  return (
    <div
      data-id={item.id}
      className="canvas-object absolute left-0 top-0"
      style={{
        width: item.width,
        height: item.height,
        transform: `translate(${item.x}px, ${item.y}px)`,
      }}
      onMouseDown={(event) => {
        const target = event.target
        if (!(target instanceof Element)) return

        // 只有页面标题条可以启动整页选择与拖动。
        if (!target.closest('[data-page-handle]')) return
        onMouseDown(event)
      }}
    >
      {!interactive && (
        <div
          data-page-handle
          className="absolute bottom-full left-0 mb-1 cursor-move select-none rounded bg-muted px-2 py-1 text-xs text-muted-foreground"
        >
          {item.id}
        </div>
      )}
      <div
        className="h-full w-full overflow-auto bg-background p-6 text-foreground"
      >
        <PageEditingProvider value={{
          editable: !interactive,
          updateElementProps: onUpdateElementProps,
        }}>
          <PageRenderer spec={item.spec} />
        </PageEditingProvider>
      </div>
    </div>
  )
}
