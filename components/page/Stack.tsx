import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

interface StackProps extends ComponentProps<'div'> {
  direction?: 'row' | 'column'
  gap?: number | string
  align?: 'start' | 'center' | 'end' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'between'
  wrap?: boolean
}

export function Stack({
  direction = 'column',
  gap = 8,
  align = 'stretch',
  justify = 'start',
  wrap = false,
  style,
  className,
  ...props
}: StackProps) {
  return (
    <div
      {...props}
      className={cn('flex', className)}
      style={{
        flexDirection: direction,
        gap,
        alignItems: align,
        justifyContent: justify === 'between' ? 'space-between' : justify,
        flexWrap: wrap ? 'wrap' : 'nowrap',
        ...style,
      }}
    />
  )
}
