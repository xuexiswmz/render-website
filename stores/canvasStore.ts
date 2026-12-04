import { create } from 'zustand'
import { CanvasItem, CanvasItemPatch, CanvasPosition } from "@/components/editor/types"
import { demoPageSpec } from "@/lib/demo-page"
import { Spec } from '@json-render/core'

const initialItems: CanvasItem[] = [
  { id: 'page-1', x: 100, y: 100, width: 600, height: 400, spec: demoPageSpec },
  { id: 'page-2', x: 850, y: 100, width: 400, height: 400, spec: demoPageSpec },
]

type CanvasStore = {
    items: CanvasItem[]
    updateItem:(id:string, patch: CanvasItemPatch) => void
    updatePositions: (positions: CanvasPosition[]) => void
    updateElementProps : (
        pageId: string,
        elementId: string,
        patch: Record<string, unknown>
    ) => void
    updatePageSpec: (pageId: string, spec: Spec) => void
}
export const useCanvasStore = create<CanvasStore>()((set) => ({
    items: initialItems,

    updateItem: (id, patch)=> set((state)=>({
        items: state.items.map((item)=>
            item.id === id ? {...item, ...patch}: item
        )
    })),

    updatePositions: (positions)=> set((state)=>{
        const positionsById = new Map(
            positions.map((position)=> [position.id, position])
        )
        return {
            items: state.items.map((item)=>{
                const position = positionsById.get(item.id)
                return position ? {...item, x:position.x, y:position.y}:item
            })
        }
    }),
    updateElementProps:(pageId, elementId, patch)=>set((state)=>({
        items: state.items.map((item)=>{
            if(item.id !== pageId) return item
            const element = item.spec.elements[elementId]
            if(!element) return item

            return{
                ...item,
                spec:{
                    ...item.spec,
                    elements:{
                        ...item.spec.elements,
                        [elementId]:{
                            ...element,
                            props:{...element.props, ...patch}
                        }
                    }
                }
            }
        })
    })),
    updatePageSpec: (pageId: string, spec: Spec)=> set((state)=>({
        items: state.items.map((item)=> item.id === pageId ? {...item, spec}: item)
    }))
}))