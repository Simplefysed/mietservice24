import type { Service } from '@/lib/services'

interface Props {
  machines: Service['machines']
  className: string
  // "eager" for drawings at the top of a page
  loading?: 'eager' | 'lazy'
}

// The drawings of one service. They stand on the lower edge of the parent if that is "flex items-end".
export default function MachineDrawings({ machines, className, loading = 'lazy' }: Props) {
  return (
    <>
      {machines.map(({ name, icon, ground }) => (
        <img
          key={icon}
          src={`/machines/${icon}.svg`}
          alt={`Zeichnung: ${name}`}
          loading={loading}
          className={`min-w-0 object-cover object-top ${className}`}
          style={{ aspectRatio: `240 / ${ground}` }}
        />
      ))}
    </>
  )
}
