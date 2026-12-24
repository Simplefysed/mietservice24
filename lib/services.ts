export interface Service {
  id: string
  // Address of the detail page. Its texts are in lib/service-pages.ts, where every service needs an entry.
  slug: string
  // The drawings from the hero ring (public/machines). `ground` is the line the machine stands on
  // in its 240 × 240 file; the service cards cut off the blank space below it.
  machines: { name: string; icon: string; ground: number }[]
  title: string
  // Link text of the detail page, in the words people search for
  rentLabel: string
  description: string
  features: string[]
  priceRange: string
  category: string
  availability: {
    minDays: number
    maxDays: number
  }
}

export const services: Service[] = [
  {
    id: '1',
    slug: 'lkw-mit-kran-und-kipper',
    machines: [{ name: 'LKW mit Kran', icon: 'lkw-mit-kran', ground: 208 }],
    title: 'LKW mit Kran und Kipper',
    rentLabel: 'LKW mit Kran mieten',
    description: 'Speziell für den Transport schwerer Materialien auf Baustellen, bei Gartenprojekten sowie bei Renovierungen.',
    features: [
      'Transport schwerer Materialien',
      'Sicherer Umschlag von Baustoffen',
      'Für Baustellen & Gartenprojekte',
      'Kran- und Kipperfunktion'
    ],
    priceRange: 'Preis auf Anfrage',
    category: 'Transport',
    availability: {
      minDays: 1,
      maxDays: 30
    }
  },
  {
    id: '2',
    slug: 'hebebuehnen',
    machines: [
      { name: 'Anhänger-Hebebühne', icon: 'anhaenger-hebebuehne', ground: 233 },
      { name: 'LKW-Hebebühne', icon: 'lkw-hebebuehne', ground: 225 }
    ],
    title: 'Hebebühnen',
    rentLabel: 'Hebebühne mieten',
    description: 'Ermöglichen sicheres Arbeiten in der Höhe für Fassadenarbeiten, Dacharbeiten, Baumschnitt oder Montage technischer Ausstattungen.',
    features: [
      'Sicheres Arbeiten in der Höhe',
      'Für Fassaden- & Dacharbeiten',
      'Baumschnitt & Montagearbeiten',
      'Verschiedene Höhen verfügbar'
    ],
    priceRange: 'Preis auf Anfrage',
    category: 'Höhenarbeit',
    availability: {
      minDays: 1,
      maxDays: 14
    }
  },
  {
    id: '3',
    slug: 'grabenfraesen',
    machines: [{ name: 'Grabenfräse', icon: 'grabenfraese', ground: 190 }],
    title: 'Grabenfräsen',
    rentLabel: 'Grabenfräse mieten',
    description: 'Ideal für den Garten- und Landschaftsbau. Zum Ziehen schmaler und tiefer Gräben für Kabelverlegung und Drainagearbeiten.',
    features: [
      'Für Garten- & Landschaftsbau',
      'Schmale und tiefe Gräben',
      'Kabelverlegung & Drainage',
      'Bewässerungssystem-Installation'
    ],
    priceRange: 'Preis auf Anfrage',
    category: 'Erdarbeiten',
    availability: {
      minDays: 1,
      maxDays: 7
    }
  },
  {
    id: '4',
    slug: 'haecksler',
    machines: [{ name: 'Häcksler', icon: 'haecksler', ground: 204 }],
    title: 'Häcksler',
    rentLabel: 'Häcksler mieten',
    description: 'Für das effiziente Zerkleinern von Holz, Ästen und Grünabfall auf Baustellen oder bei Gartenprojekten.',
    features: [
      'Effizientes Zerkleinern',
      'Holz, Äste & Grünabfall',
      'Erleichterte Entsorgung',
      'Für Bau- & Gartenprojekte'
    ],
    priceRange: 'Preis auf Anfrage',
    category: 'Gartengeräte',
    availability: {
      minDays: 1,
      maxDays: 7
    }
  },
  {
    id: '5',
    slug: 'kleinbus',
    machines: [{ name: 'Kleinbus (9-Sitzer)', icon: 'kleinbus', ground: 168 }],
    // \u2011 is a non-breaking hyphen: headings must not wrap after "9-".
    title: 'Kleinbus (9\u2011Sitzer)',
    rentLabel: 'Kleinbus mieten',
    description: 'VW Crafter für Fahrten mit der ganzen Gruppe. Ideal für Ausflüge, Firmenfahrten und Familienreisen.',
    features: [
      '9 Sitzplätze',
      'Klimaanlage & Standheizung',
      'Schiebetür mit Trittstufe',
      'Anhängerkupplung'
    ],
    priceRange: 'Preis auf Anfrage',
    category: 'Personentransport',
    availability: {
      minDays: 1,
      maxDays: 30
    }
  }
]

// Machines are used somewhere, the minibus is driven somewhere. Labels the `location` field
// in both forms and in all e-mails.
export function getLocationLabel(serviceId: string): string {
  return serviceId === 'kleinbus' ? 'Fahrtziel' : 'Einsatzort'
}

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find(service => service.slug === slug)
}

export function getAllServices(): Service[] {
  return services
}

export function getServicesByCategory(category: string): Service[] {
  return services.filter(service => service.category === category)
}
