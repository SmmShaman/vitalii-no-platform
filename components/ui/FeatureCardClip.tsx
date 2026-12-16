'use client'

import { useEffect, useRef } from 'react'

interface FeatureCardClipProps {
  src: string
  type?: string | null
  title?: string
}

/**
 * Card-sized demo clip that downloads and plays only while its card is near the
 * viewport. The /features hub lists 330+ clips; with plain `autoPlay` the
 * browser requested every one of them as soon as the page opened, because
 * `autoPlay` overrides `preload="none"`.
 */
export const FeatureCardClip = ({ src, type, title }: FeatureCardClipProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    // React does not reliably emit `muted` during SSR; unmuted play() is blocked.
    video.muted = true

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => undefined)
        else video.pause()
      },
      { rootMargin: '200px 0px' }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [src])

  return (
    <video
      ref={videoRef}
      muted
      loop
      playsInline
      preload="none"
      aria-label={title}
      // 16:9 is reserved until the clip's own size is known, so cards do not jump.
      className="w-full h-auto rounded-md mb-3 bg-black/20 [aspect-ratio:auto_16/9]"
    >
      <source src={src} type={type || 'video/mp4'} />
    </video>
  )
}
