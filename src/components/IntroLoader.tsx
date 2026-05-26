import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

interface IntroLoaderProps {
  onComplete?: () => void
  fast?: boolean
}

export const IntroLoader = ({ onComplete, fast = false }: IntroLoaderProps) => {
  const [count, setCount] = useState(0)
  const [visible, setVisible] = useState(true)
  const preloaderRef = useRef<HTMLDivElement>(null)
  const revealerRef = useRef<HTMLDivElement>(null)
  const lineRefs = useRef<HTMLDivElement[]>([])
  const counterLineRef = useRef<HTMLDivElement>(null)

  const addLine = (el: HTMLDivElement | null) => {
    if (el && !lineRefs.current.includes(el)) lineRefs.current.push(el)
  }

  useEffect(() => {
    const lines = [...lineRefs.current, counterLineRef.current].filter(Boolean) as HTMLDivElement[]
    if (!preloaderRef.current || !revealerRef.current || lines.length === 0) return

    gsap.set(lines, { y: '100%' })

    // Counter — sube de 00 a 100 con saltos aleatorios
    const counterDurationMs = (fast ? 2 : 4.5) * 1000
    const counterDelayMs = (fast ? 0.8 : 2) * 1000
    let currentValue = 0
    let counterTick: ReturnType<typeof setTimeout> | null = null

    const runCounter = () => {
      const startTime = Date.now()
      const tick = () => {
        const elapsed = Date.now() - startTime
        const progress = elapsed / counterDurationMs
        if (currentValue < 100 && elapsed < counterDurationMs) {
          const target = Math.floor(progress * 100)
          const jump = Math.floor(Math.random() * 25) + 5
          currentValue = Math.min(currentValue + jump, target, 100)
          setCount(currentValue)
          counterTick = setTimeout(tick, 200 + Math.random() * 100)
        } else {
          setCount(100)
        }
      }
      tick()
    }
    const startCounterTimer = setTimeout(runCounter, counterDelayMs)

    // Timeline principal — el revealer crece en pulsos, después clip-path revela el sitio
    const tl = gsap.timeline()
    const baseDelay = fast ? 0.4 : 1

    tl.to(lines, {
      y: '0%',
      duration: fast ? 0.6 : 1,
      stagger: fast ? 0.05 : 0.075,
      ease: 'power3.out',
      delay: baseDelay,
    })
      .to(
        revealerRef.current,
        { scale: 0.1, duration: fast ? 0.5 : 0.75, ease: 'power2.out' },
        '<',
      )
      .to(revealerRef.current, { scale: 0.25, duration: fast ? 0.6 : 1, ease: 'power3.out' })
      .to(revealerRef.current, { scale: 0.5, duration: fast ? 0.5 : 0.75, ease: 'power3.out' })
      .to(revealerRef.current, { scale: 0.75, duration: fast ? 0.35 : 0.5, ease: 'power2.out' })
      .to(revealerRef.current, { scale: 1, duration: fast ? 0.6 : 1, ease: 'power3.out' })
      .to(
        preloaderRef.current,
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
          duration: fast ? 0.85 : 1.25,
          ease: 'power3.out',
          onComplete: () => {
            setVisible(false)
            onComplete?.()
          },
        },
        '-=1',
      )

    return () => {
      tl.kill()
      clearTimeout(startCounterTimer)
      if (counterTick) clearTimeout(counterTick)
    }
  }, [fast, onComplete])

  if (!visible) return null

  const col1 = ['Marketing, automatización y', 'desarrollo en un solo sistema.']
  const col2 = ['Resultados medibles para PyMEs', 'que quieren escalar sin caos.']

  const lineStyle = {
    fontSize: '0.8rem',
    letterSpacing: '-0.0125em',
    willChange: 'transform',
  } as const

  return (
    <div
      ref={preloaderRef}
      className='fixed inset-0 flex flex-col md:flex-row items-stretch md:items-center gap-6 md:gap-8 p-8 overflow-hidden'
      style={{
        backgroundColor: '#050505',
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        willChange: 'clip-path',
        zIndex: 100000,
      }}
    >
      {/* Revealer — cuadrado morado que crece desde el centro */}
      <div
        ref={revealerRef}
        className='absolute top-1/2 left-1/2 aspect-square w-[200%] md:w-full pointer-events-none'
        style={{
          backgroundColor: '#A855F7',
          transform: 'translate(-50%, -50%) scale(0)',
          transformOrigin: 'center',
          zIndex: 2,
          willChange: 'transform',
        }}
      />

      {/* Copy col 1 — 2 líneas con stagger */}
      <div className='flex-1 flex md:items-center relative z-10'>
        <div className='flex flex-col gap-1 w-full md:w-3/4'>
          {col1.map((text, i) => (
            <div key={i} className='overflow-hidden'>
              <div
                ref={addLine}
                className='font-geist-mono text-white uppercase leading-none'
                style={lineStyle}
              >
                {text}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Copy col 2 — 2 líneas con stagger */}
      <div className='flex-1 flex md:items-center relative z-10'>
        <div className='flex flex-col gap-1 w-full md:w-3/4'>
          {col2.map((text, i) => (
            <div key={i} className='overflow-hidden'>
              <div
                ref={addLine}
                className='font-geist-mono text-white uppercase leading-none'
                style={lineStyle}
              >
                {text}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Counter */}
      <div className='flex-1 flex md:justify-end md:items-center relative z-10'>
        <div className='overflow-hidden'>
          <div
            ref={counterLineRef}
            className='font-geist-mono text-white uppercase leading-none tabular-nums'
            style={lineStyle}
          >
            {String(count).padStart(2, '0')}
          </div>
        </div>
      </div>
    </div>
  )
}
