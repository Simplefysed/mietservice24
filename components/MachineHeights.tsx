import type { Machine } from '@/lib/service-pages'

// Compares machines by height. The bars are to scale: upright and side by side on large screens,
// lying below the name on phones.
export default function MachineHeights({ machines }: { machines: Machine[] }) {
  const tallest = Math.max(...machines.map(({ height }) => height?.metres ?? 0))

  return (
    <>
      <p className="mt-3">Die Balken zeigen die maximale Höhe im gleichen Maßstab, Reichweite meint den Abstand zur Seite.</p>
      <ul className="mt-8 grid gap-y-10 gap-x-6 lg:grid-flow-col lg:auto-cols-fr lg:grid-rows-[20rem_auto_auto_auto] lg:gap-y-0">
        {machines.map(({ name, height, text, specs }) => (
          <li key={name} className="flex flex-col lg:grid lg:row-span-4 lg:[grid-template-rows:subgrid]">
            <h3 className="text-lg font-semibold text-primary-900 lg:order-1 lg:pt-5">{name}</h3>
            {height && (
              <div
                className="mt-2 flex items-center gap-3 lg:mt-0 lg:-mx-3 lg:px-3 lg:flex-col lg:items-start lg:justify-end lg:gap-2 lg:border-b-2 lg:border-primary-900"
                style={{ '--share': height.metres / tallest } as React.CSSProperties}
              >
                <span className="order-1 lg:order-none text-2xl font-bold text-primary-900 whitespace-nowrap">{height.label}</span>
                <span className="h-4 w-[calc(var(--share)*60%)] rounded-r bg-primary-700 lg:w-6 lg:h-[calc(var(--share)*17rem)] lg:rounded-r-none lg:rounded-t" />
              </div>
            )}
            <p className="mt-2 leading-relaxed lg:order-2">{text}</p>
            <dl className="mt-4 space-y-2 lg:order-3">
              {specs.map(([label, value]) => (
                <div key={label}>
                  <dt className="inline text-secondary-500">{label}: </dt>
                  <dd className="inline font-medium text-primary-900 whitespace-nowrap">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  )
}
