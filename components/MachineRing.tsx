import Link from 'next/link'

// The icons are in public/machines. Their colours are fixed in the files (primary-700, -500,
// -300 and white).
const machines = [
  { name: 'Anhänger-Hebebühne', icon: 'anhaenger-hebebuehne', href: '/services/hebebuehnen' },
  { name: 'Kleinbus (9-Sitzer)', icon: 'kleinbus', href: '/services/kleinbus' },
  { name: 'Häcksler', icon: 'haecksler', href: '/services/haecksler' },
  { name: 'LKW-Hebebühne', icon: 'lkw-hebebuehne', href: '/services/hebebuehnen' },
  { name: 'Grabenfräse', icon: 'grabenfraese', href: '/services/grabenfraesen' },
  { name: 'LKW mit Kran', icon: 'lkw-mit-kran', href: '/services/lkw-mit-kran-und-kipper' },
]

// A flat ring with the machines travelling along it. The movement is plain CSS (see
// .machine-* in app/globals.css). All sizes are percentages of the outer square: the ring's
// centre line has a radius of 35 %, so the track is inset by 15 % and runs exactly along it.
export default function MachineRing() {
  return (
    <div className="machine-ring relative mx-auto aspect-square w-full max-w-[20rem] sm:max-w-[28rem] lg:max-w-[34rem]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full text-primary-200" aria-hidden="true">
        <circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" strokeWidth="6.5" />
      </svg>

      <ul className="machine-track pointer-events-none absolute inset-[15%]" aria-label="Unsere Mietgeräte">
        {machines.map(({ name, icon, href }, index) => {
          const angle = (360 / machines.length) * index
          return (
            <li key={icon} className="absolute inset-0 focus-within:z-10 hover:z-10" style={{ transform: `rotate(${angle}deg)` }}>
              <Link
                href={href}
                className="machine-link pointer-events-auto absolute left-1/2 top-0 aspect-square w-[42.86%] rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-primary-700"
                style={{ transform: `translate(-50%, -50%) rotate(${-angle}deg)` }}
              >
                <span className="machine-upright block h-full w-full">
                  <img src={`/machines/${icon}.svg`} alt={name} width={240} height={240} className="machine-icon h-full w-full" />
                </span>
              </Link>
              {/* On hover the name appears in the empty centre of the ring; the link itself is named by the image. */}
              <span className="machine-name absolute inset-0" style={{ transform: `rotate(${-angle}deg)` }} aria-hidden="true">
                <span className="machine-upright flex h-full w-full items-center justify-center">
                  <span className="max-w-[42%] text-center text-lg font-semibold leading-tight text-secondary-900 sm:text-xl lg:text-2xl">
                    {name}
                  </span>
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
