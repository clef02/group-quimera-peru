import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import gsap from 'gsap'
import footerLogo from '../assets/footer-logo85 1.png'

const PRIMARY = [
  { label: 'Inicio', to: '/' },
  { label: 'Servicios', to: '/services' },
  { label: 'Proyectos', to: '/proyectos' },
  { label: 'Nosotros', to: '/nosotros' },
  { label: 'Contacto', to: '/contacto' },
]

const ACTIONS = [
  { label: 'Agendar llamada', to: '/contacto' },
  { label: 'WhatsApp', to: '/contacto' },
  { label: 'Email', to: '/contacto' },
]

const SOCIALS = [
  { label: 'Instagram', href: '#' },
  { label: 'LinkedIn', href: '#' },
  { label: 'Facebook', href: '#' },
]

const LEGAL = [
  { label: 'Privacidad', href: '#' },
  { label: 'Términos', href: '#' },
  { label: 'Cookies', href: '#' },
]

const BG_COLORS = ['#C084FC', '#1A0B2E', '#4C1D95', '#A855F7']

export const Navbar = () => {
  const [open, setOpen] = useState(false)
  const isAnimating = useRef(false)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  const navBgsRef = useRef<HTMLDivElement[]>([])
  const navItemsRef = useRef<HTMLDivElement>(null)
  const linkLinesRef = useRef<HTMLSpanElement[]>([])

  const location = useLocation()

  const addBg = (el: HTMLDivElement | null) => {
    if (el && !navBgsRef.current.includes(el)) navBgsRef.current.push(el)
  }
  const addLine = (el: HTMLSpanElement | null) => {
    if (el && !linkLinesRef.current.includes(el)) linkLinesRef.current.push(el)
  }

  useLayoutEffect(() => {
    if (!navItemsRef.current || navBgsRef.current.length === 0) return

    gsap.set(navBgsRef.current, { scaleY: 0, transformOrigin: 'top' })
    gsap.set(navItemsRef.current, {
      clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
    })
    gsap.set(linkLinesRef.current, { y: '100%' })

    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        isAnimating.current = false
      },
      onReverseComplete: () => {
        gsap.set(linkLinesRef.current, { y: '100%' })
        isAnimating.current = false
      },
    })

    tl.to(navBgsRef.current, {
      scaleY: 1,
      duration: 0.75,
      stagger: 0.1,
      ease: 'power3.inOut',
    }).to(
      navItemsRef.current,
      {
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        duration: 0.75,
        ease: 'power3.inOut',
      },
      '-=0.6',
    )

    tlRef.current = tl

    return () => {
      tl.kill()
    }
  }, [])

  const toggleMenu = () => {
    if (isAnimating.current || !tlRef.current) return
    isAnimating.current = true

    if (!open) {
      tlRef.current.play()
      gsap.fromTo(
        linkLinesRef.current,
        { y: '100%' },
        {
          y: '0%',
          duration: 0.75,
          stagger: 0.05,
          ease: 'power3.out',
          delay: 0.85,
        },
      )
    } else {
      tlRef.current.reverse()
    }

    setOpen(!open)
  }

  // Lock scroll cuando está abierto
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Cerrar al cambiar de ruta (por seguridad si el componente persiste)
  useEffect(() => {
    if (open) {
      tlRef.current?.reverse()
      setOpen(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return (
    <header className='w-full absolute top-0 left-0 right-0 z-50'>
      {/* Top bar fixed */}
      <nav className='fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 md:px-8 py-3 md:py-4'>
        <Link
          to='/'
          className='flex items-center p-4'
          onClick={() => {
            if (open) toggleMenu()
          }}
        >
          <img src={footerLogo} alt='Quimera' className='h-9 md:h-10' />
        </Link>

        <button
          type='button'
          onClick={toggleMenu}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          className='p-4 flex flex-col items-center justify-center gap-1.25 cursor-pointer bg-transparent border-0 focus:outline-none'
        >
          <span
            className='block w-10 h-0.5 bg-white'
            style={{
              transition: 'transform 0.4s ease',
              transform: open ? 'translateY(3.5px) rotate(45deg) scaleX(0.75)' : 'none',
            }}
          />
          <span
            className='block w-10 h-0.5 bg-white'
            style={{
              transition: 'transform 0.4s ease',
              transform: open ? 'translateY(-3.5px) rotate(-45deg) scaleX(0.75)' : 'none',
            }}
          />
        </button>
      </nav>

      {/* Overlay content */}
      <div
        className='fixed top-0 left-0 w-full z-20'
        style={{ pointerEvents: open ? 'auto' : 'none' }}
      >
        {/* 4 capas de fondo */}
        {BG_COLORS.map((color, i) => (
          <div
            key={i}
            ref={addBg}
            className='absolute inset-0'
            style={{
              backgroundColor: color,
              zIndex: -1,
              transformOrigin: 'top',
              willChange: 'transform',
            }}
          />
        ))}

        {/* Menu items — 3 columnas: Col1 socials/legal, Col2 primary grande centrado, Col3 acciones */}
        <div
          ref={navItemsRef}
          className='relative flex flex-col md:flex-row md:justify-between gap-10 md:gap-16 px-8 pt-32 pb-16 md:px-16 md:pt-32 md:pb-16 min-h-[60vh] md:h-[60vh]'
          style={{
            backgroundColor: '#1A0B2E',
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
            willChange: 'clip-path',
          }}
        >
          {/* Col 1: Socials (top) + Legal (bottom) */}
          <div className='md:w-[18%] flex flex-col justify-between gap-12'>
            <div className='flex flex-col gap-1'>
              {SOCIALS.map((s) => (
                <a key={s.label} href={s.href} className='block py-1 group'>
                  <span className='block overflow-hidden'>
                    <span
                      ref={addLine}
                      className='block text-white text-base md:text-lg group-hover:opacity-70 transition-opacity'
                      style={{ willChange: 'transform', letterSpacing: '-0.02em' }}
                    >
                      {s.label}
                    </span>
                  </span>
                </a>
              ))}
            </div>

            <div className='hidden md:flex flex-col gap-1'>
              {LEGAL.map((l) => (
                <a key={l.label} href={l.href} className='block py-1 group'>
                  <span className='block overflow-hidden'>
                    <span
                      ref={addLine}
                      className='block text-sm group-hover:text-white transition-colors'
                      style={{
                        willChange: 'transform',
                        color: '#C084FC',
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {l.label}
                    </span>
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Col 2: Primary — lista vertical alineada a la izquierda dentro de su columna */}
          <div className='md:w-[40%] flex flex-col items-start justify-center gap-1'>
            {PRIMARY.map((p) => (
              <Link
                key={p.to}
                to={p.to}
                className='block group'
                onClick={() => {
                  if (open) toggleMenu()
                }}
              >
                <span className='block overflow-hidden'>
                  <span
                    ref={addLine}
                    className='block title text-white uppercase leading-[1.05] group-hover:opacity-70 transition-opacity'
                    style={{
                      willChange: 'transform',
                      fontSize: 'clamp(1.75rem, 3vw, 2.75rem)',
                      letterSpacing: '0.01em',
                    }}
                  >
                    {p.label}
                  </span>
                </span>
              </Link>
            ))}
          </div>

          {/* Col 3: Acciones (top-aligned) */}
          <div className='md:w-[18%] flex flex-col gap-1 md:items-end'>
            {ACTIONS.map((a) => (
              <Link
                key={a.label}
                to={a.to}
                className='block py-1 group'
                onClick={() => {
                  if (open) toggleMenu()
                }}
              >
                <span className='block overflow-hidden'>
                  <span
                    ref={addLine}
                    className='block text-white text-base md:text-lg group-hover:opacity-70 transition-opacity'
                    style={{ willChange: 'transform', letterSpacing: '-0.02em' }}
                  >
                    {a.label}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
