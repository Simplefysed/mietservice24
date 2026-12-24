'use client'

import { useState } from 'react'
import { ArrowUpRight, Clock3, Menu, X, Phone, Mail } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { business } from '@/lib/business'

const navigation = [
  { name: 'Start', href: '/' },
  { name: 'Services', href: '/#services' },
  { name: 'Über uns', href: '/#about' },
  { name: 'Kontakt', href: '/#contact' },
]

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = usePathname()
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className="fixed top-0 z-50 w-full bg-white text-[#16332e] shadow-[0_1px_0_#122d2314]">
      <div className="bg-primary-700 text-white">
        <div className="flex items-center justify-between max-w-[1920px] mx-auto h-8 min-[960px]:h-9 px-[5%] min-[960px]:px-[min(5.75%,110px)] text-[clamp(10px,2.85vw,13px)]">
          <div className="flex w-full justify-between min-[720px]:justify-start items-center gap-2 min-[720px]:gap-6">
            <a href={business.phoneHref} className="inline-flex items-center gap-1.5 hover:underline">
              <Phone size={14} className="text-[#96e6c6]" aria-hidden />
              {business.phone}
            </a>
            <a href={`mailto:${business.email}`} className="inline-flex items-center gap-1.5 hover:underline">
              <Mail size={15} className="text-[#96e6c6]" aria-hidden />
              {business.email}
            </a>
          </div>
          <div className="hidden min-[720px]:flex items-center gap-2 whitespace-nowrap">
            <Clock3 size={14} className="text-[#96e6c6]" aria-hidden />
            {business.openingHours.map(({ label, opens, closes }) => (
              <span key={label} className="leading-3 [&+&]:ml-1 [&+&]:pl-3 [&+&]:border-l [&+&]:border-white/30">{label} {opens}–{closes}</span>
            ))}
          </div>
        </div>
      </div>
      <nav
        className="max-w-[1920px] mx-auto px-[5%] min-[960px]:px-[min(5.75%,110px)]"
        aria-label="Hauptnavigation"
        onKeyDown={event => { if (event.key === 'Escape') closeMenu() }}
      >
        <div className="flex justify-between items-center h-16 min-[960px]:h-20">
          <Link
            href="/"
            onClick={closeMenu}
            aria-label={business.name}
            className="inline-flex min-h-[44px] items-center"
          >
            <span className="whitespace-nowrap -skew-x-12 text-[clamp(15px,4.6vw,19px)] min-[960px]:text-[22px] font-[850] uppercase leading-none tracking-[.025em] text-primary-900">
              <span className="text-primary-700">Lück</span> Mietservice 24
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="min-[960px]:hidden grid place-items-center w-11 h-11 -mr-2"
            aria-label={isMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
            aria-expanded={isMenuOpen}
            aria-controls="navigation"
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
          <div
            id="navigation"
            className={`${isMenuOpen ? 'flex' : 'hidden'} absolute top-full left-0 w-full flex-col px-[5%] pb-5 bg-white shadow-lg min-[960px]:static min-[960px]:flex min-[960px]:w-auto min-[960px]:p-0 min-[960px]:flex-row min-[960px]:items-center min-[960px]:shadow-none min-[960px]:gap-6 text-[15px] font-medium`}
          >
            {navigation.map(({ href, name }) => (
              <Link
                key={href}
                href={href}
                onClick={closeMenu}
                className={`py-3 transition-colors hover:text-[#08745c] ${pathname === href ? 'text-[#08745c] font-semibold' : ''}`}
              >
                {name}
              </Link>
            ))}
            <Link
              href="/#contact"
              onClick={closeMenu}
              className="inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#086c56] rounded-[10px] text-white font-semibold hover:bg-[#064d3e] transition-colors"
            >
              Jetzt anfragen <ArrowUpRight size={17} aria-hidden />
            </Link>
          </div>
        </div>
      </nav>
    </header>
  )
}
