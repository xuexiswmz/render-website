'use client'

import { useRef, useState } from "react"

type EditableTextProps = {
    value: string
    editable: boolean
    onChange: (value: string) => void
}

export default function EditableText({
    value, editable, onChange
}:EditableTextProps) {
    const [editing, setEditing] = useState(false)
    const cancelledRef = useRef(false)

    if(editing && editable){
        return (
            <input
                autoFocus
                defaultValue={value}
                aria-label="编辑文字"   
                className="min-w-0 w-full rounded border bg-background px-1 text-inherit"
                onFocus={(event) => event.currentTarget.select()}
                onMouseDown={(event) => event.stopPropagation()}
                onDoubleClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => {
                    event.stopPropagation()

                    // 中文输入法确认候选词时，不结束编辑
                    if(event.nativeEvent.isComposing) return

                    if(event.key === 'Enter'){
                        event.preventDefault()
                        event.currentTarget.blur()
                    }
                    if(event.key === 'Escape'){
                        event.preventDefault()
                        cancelledRef.current = true
                        event.currentTarget.blur()
                    }
                }}
                onBlur={(event) => {
                    const newValue = event.currentTarget.value
                    setEditing(false)
                    // 取消或内容未变时不提交
                    if(!cancelledRef.current && newValue !== value){
                        onChange(newValue)
                    }
                }}
            />
        )
    }

    return (
        <span 
            onDoubleClick={(event) => {
                if(!editable) return

                event.stopPropagation()
                cancelledRef.current = false
                setEditing(true)
            }}
        >
            {value || (editable ? '双击编辑' : '')}
        </span>
    )
}