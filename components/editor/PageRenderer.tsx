'use client'

import type { Spec } from '@json-render/core'
import {
  defineRegistry,
  JSONUIProvider,
  Renderer,
} from '@json-render/react'
import { pageCatalog } from '@/lib/page-catalog'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import EditableProp from './EditableProp'
import { usePageEditingContext } from './PageEditingContext'
import { useMemo } from 'react'

function getElementId(props: Record<string, unknown>){
  return typeof props.elementId === 'string' ? props.elementId : undefined
}

function EditableButton({elementId,label,variant}:{
  elementId?:string
  label: string
  variant: 'default' | 'outline' | 'secondary'
}){
  const {editable} = usePageEditingContext()
  if (editable) {
    return(
      <div className={buttonVariants({variant})}>
        <EditableProp elementId={elementId} prop="label" value={label} />
      </div>
    )
  }
  return <Button variant={variant}>{label}</Button>
}

// 把目录中的组件名称和属性映射到实际的 shadcn 组件。
const {registry} = defineRegistry(pageCatalog, {
  components:{
    Card: ({props, children}) => {
      const elementId = getElementId(props)
      return(
        <Card>
          <CardHeader>
            <CardTitle>
              <EditableProp elementId={elementId} prop="title" value={props.title}/>
            </CardTitle>
            <CardDescription>
              <EditableProp elementId={elementId} prop="description" value={props.description} />
            </CardDescription>
          </CardHeader>
          
          <CardContent className='flex flex-col items-start gap-4'>
            {children}
          </CardContent>
        </Card>
      )
    },
    Button:({props})=>(
      <EditableButton
        elementId={getElementId(props)}
        label={props.label}
        variant={props.variant}
      />
    )
  }
})

export default function PageRenderer({ spec }: { spec: Spec }) {
  // @json-render/react 不会把节点 key 透传给 registry 组件，在渲染前注入到 props。 
  const specWithIds = useMemo<Spec>(()=>{
    return {
      ...spec,
      elements: Object.fromEntries(
        Object.entries(spec.elements).map(([id, element])=>[
          id,
          {
            ...element,
            props:{
              ...element.props,
              elementId: id
            }
          }
        ])
      )
    }
  },[spec])

  return (
    <JSONUIProvider registry={registry}>
      <Renderer spec={specWithIds} registry={registry}/>
    </JSONUIProvider>
  )
}
