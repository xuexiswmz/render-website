import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const textVariants = cva('', {
  variants: {
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
    },
    weight: {
      normal: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
    },
    variant: {
      default: 'text-foreground',
      muted: 'text-muted-foreground',
      destructive: 'text-destructive',
    },
  },
  defaultVariants: {
    size: 'sm',
    weight: 'normal',
    variant: 'default',
  },
})

type TextProps = ComponentProps<'p'> &
  VariantProps<typeof textVariants> & {
    as?: 'p' | 'span' | 'div'
  }

export function Text({
  as: Tag = 'p',
  size,
  weight,
  variant,
  className,
  ...props
}: TextProps) {
  return (
    <Tag
      className={cn(textVariants({ size, weight, variant }), className)}
      {...props}
    />
  )
}
