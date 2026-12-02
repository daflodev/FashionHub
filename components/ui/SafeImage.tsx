"use client"

import Image, { type ImageProps } from "next/image"
import { useEffect, useState } from "react"
import { ImageOff } from "lucide-react"

interface SafeImageProps extends Omit<ImageProps, "src" | "onError"> {
  src?: string | null
  fallbackLabel?: string
}

export function SafeImage({
  src,
  alt,
  fallbackLabel,
  className,
  fill,
  width,
  height,
  ...props
}: SafeImageProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [src])

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || "Imagen no disponible"}
        className={`flex items-center justify-center bg-gradient-to-br from-[#fffaf2] via-[#f2e9dc] to-[#e6dac8] text-[#927650] ${fill ? "absolute inset-0" : ""} ${className ?? ""}`}
        style={!fill && width && height ? { width, height } : undefined}
      >
        <span className="flex flex-col items-center gap-1 px-2 text-center">
          <ImageOff className="h-5 w-5" aria-hidden="true" />
          {fallbackLabel && <span className="line-clamp-2 text-[10px]">{fallbackLabel}</span>}
        </span>
      </div>
    )
  }

  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      className={className}
      fill={fill}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      onError={() => setFailed(true)}
    />
  )
}
