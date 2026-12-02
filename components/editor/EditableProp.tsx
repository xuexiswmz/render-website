'use client'
import { usePageEditingContext } from './PageEditingContext'
import EditableText from './EditableText'

type EditablePropProps= {
    elementId?:string
    prop: string
    value: string
}

export default function EditableProp({elementId, prop, value}: EditablePropProps) {
    const {editable, updateElementProps} = usePageEditingContext()
      return (
          <EditableText
            value={value}
            editable={editable && Boolean(elementId)}
            onChange={(nextValue)=> {
                if(!elementId) return
                updateElementProps(elementId, {[prop]: nextValue})
            }}
          />
      )
}
