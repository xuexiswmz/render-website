import { useState, type ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { ImageOff } from 'lucide-react'

const imageVariants = cva('block max-w-full', {
  variants: {
    fit: {
      cover: 'object-cover',
      contain: 'object-contain',
      fill: 'object-fill',
      none: 'object-none',
      'scale-down': 'object-scale-down',
    },
    radius: {
      none: 'rounded-none',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      full: 'rounded-full',
    },
  },
  defaultVariants: {
    fit: 'cover',
    radius: 'none',
  },
})

type ImageProps = Omit<ComponentProps<'img'>, 'width' | 'height'> &
  VariantProps<typeof imageVariants> & {
    alt: string
    width?: number
    height?: number
  }

function ImageContent({
  fit,
  radius,
  alt,
  width,
  height,
  className,
  style,
  onError,
  loading = 'lazy',
  decoding = 'async',
  ...props
}: ImageProps) {
  const [failed, setFailed] = useState(false)

  const imageClassName = cn(
    imageVariants({ fit, radius }),
    width === undefined && 'w-full'
  )

  const imageStyle = {
    width,
    height,
    ...style,
  }

  if (failed) {
    return (
      <span
        role={alt ? 'img' : undefined}
        aria-label={alt ? `${alt}（加载失败）` : undefined}
        aria-hidden={!alt || undefined}
        className={cn(
          imageClassName,
          'flex items-center justify-center',
          'bg-muted text-muted-foreground',
          height === undefined && 'aspect-video',
          className
        )}
        style={imageStyle}
      >
        <ImageOff className="size-5 shrink-0" />
      </span>
    )
  }

  return (
    <img
      {...props}
      alt={alt}
      width={width}
      height={height}
      className={cn(imageClassName, className)}
      style={imageStyle}
      loading={loading}
      decoding={decoding}
      onError={(event) => {
        setFailed(true)
        onError?.(event)
      }}
    />
  )
}

export function Image(props: ImageProps) {
  return (
    <ImageContent
      key={JSON.stringify([props.src, props.srcSet, props.sizes])}
      {...props}
    />
  )
}
