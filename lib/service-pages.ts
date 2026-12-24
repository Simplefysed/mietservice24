// Texts of the detail pages (/services/[slug]), kept apart from lib/services.ts so that they do not
// end up in the JavaScript of the booking form.
//
// Sources: machine data from Lück's own ads on Kleinanzeigen (3164375854, 3568648291 of 11.11.2026,
// 3164375944), rental terms from the AGB. Please change facts only after asking Monty Lück.

export interface Machine {
  name: string
  // Working height in metres; drawn as a bar where several machines are compared
  height?: { metres: number; label: string }
  text?: string
  specs: [label: string, value: string][]
}

export interface Topic {
  title: string
  text: string
  link?: { href: string; label: string }
}

export interface ServicePage {
  title: string
  description: string
  heading: string
  intro: string
  // One line for the list on /services
  summary: string
  // Machine data: a height comparison for several machines, a short list for one. Bus and truck have none.
  overview?: { heading: string; machines: Machine[] }
  uses: { heading: string; topics: Topic[] }
}

const pages: Record<string, ServicePage> = {
  hebebuehnen: {
    title: 'Hebebühne & Arbeitsbühne mieten in Beelitz, Potsdam | Lück',
    description:
      'Fünf Arbeitsbühnen von 6 bis rund 27 m Höhe mieten: Scherenbühne, DINO, ESDA, LKW-Bühne. Ab einem Tag, mit Lieferung in Beelitz, Potsdam und Umgebung.',
    heading: 'Hebebühne mieten in Beelitz, Potsdam und Umgebung',
    intro:
      'Fünf Arbeitsbühnen von 6 bis rund 27 Metern Höhe: für Hallen und Innenausbau, für Dach und Fassade, für Baumschnitt auf engen Grundstücken. Wir bringen die Bühne zu Ihnen und weisen Sie kostenlos ein.',
    summary:
      'Fünf Arbeitsbühnen von 6 bis rund 27 m Höhe: Scherenbühne, Renault Master Versalift, LKW-Bühne, DINO und ESDA.',
    overview: {
      heading: 'Unsere Arbeitsbühnen im Vergleich',
      machines: [
        {
          name: 'Scherenbühne',
          height: { metres: 6, label: '6 m' },
          text: 'Für Hallen und Innenräume. Fährt elektrisch mit Allradantrieb.',
          specs: [
            ['Korb', 'bis 3 m ausziehbar'],
            ['Breite', '0,77 m'],
            ['Eingefahren', '1,94 m hoch'],
            ['Antrieb', 'elektrisch'],
          ],
        },
        {
          name: 'Renault Master Versalift',
          height: { metres: 12.5, label: '12,5 m' },
          text: 'Arbeitsbühne auf einem Transporter, für Einsätze an mehreren Stellen.',
          specs: [
            ['Korb', '1 Person, 120 kg'],
            ['Gewicht', '3.500 kg'],
          ],
        },
        {
          name: 'LKW-Arbeitsbühne',
          height: { metres: 21, label: '21 m' },
          text: 'Mit der größten seitlichen Reichweite, zum Beispiel über einen Anbau hinweg.',
          specs: [
            ['Reichweite', '12,8 m'],
            ['Korb', '2 Personen, 300 kg'],
            ['Breite', '2,55 m'],
            ['Gewicht', '5,5 t'],
            ['Antrieb', 'Diesel'],
          ],
        },
        {
          name: 'DINO Hubarbeitsbühne',
          height: { metres: 25, label: '25 m' },
          text: 'Läuft mit Diesel oder Strom und fährt am Einsatzort mit eigenem Antrieb.',
          specs: [
            ['Reichweite', '11,5 m'],
            ['Korb', '2 Personen, 215 kg'],
            ['Breite', '1,85 m'],
            ['Gewicht', '3.000 kg'],
            ['Antrieb', 'Diesel und 230 V'],
          ],
        },
        {
          name: 'ESDA Hubarbeitsbühne',
          height: { metres: 27, label: 'rund 27 m' },
          text: 'Unsere höchste Bühne. Elektrisch und mit 1,70 m schmal genug für viele Einfahrten.',
          specs: [
            ['Reichweite', '12 m'],
            ['Korb', '2 Personen, 200 kg'],
            ['Breite', '1,70 m'],
            ['Gewicht', '2.800 kg'],
            ['Antrieb', '230 V'],
          ],
        },
      ],
    },
    uses: {
      heading: 'Welche Arbeitsbühne passt zu Ihrem Vorhaben?',
      topics: [
        {
          title: 'Innenausbau, Halle, Beleuchtung',
          text: 'Die Scherenbühne arbeitet ohne Abgase. Eingefahren passt sie durch Türen, die mindestens 80 cm breit und 2 m hoch sind.',
        },
        {
          title: 'Dachrinne, Fassade, Dach',
          text: 'Bis 12,5 m reicht die Bühne auf dem Renault Master, bis 21 m die LKW-Bühne. Steht ein Vordach oder Anbau im Weg, zählt vor allem die seitliche Reichweite.',
        },
        {
          title: 'Baumschnitt',
          text: 'DINO und ESDA sind schmaler als 1,90 m und fahren selbst auf das Grundstück. Die Äste zerkleinern Sie danach mit unserem Häcksler.',
          link: { href: '/services/haecksler', label: 'Häcksler mieten' },
        },
      ],
    },
  },

  haecksler: {
    title: 'Häcksler mieten in Beelitz & Potsdam, Äste bis 16 cm | Lück',
    description:
      'Först-Häcksler mit 40-PS-Diesel mieten: Äste bis 16 cm, 7 bis 8 m³ pro Stunde. Auf Wunsch mit BigBags oder Anhänger. Ab einem Tag, auch in Potsdam.',
    heading: 'Häcksler mieten in Beelitz, Potsdam und Umgebung',
    intro:
      'Der Först-Häcksler zerkleinert Äste und Stämme bis 16 cm Durchmesser und schafft 7 bis 8 Kubikmeter in der Stunde. So wird aus Baumschnitt, Hecken und Rodungsholz schnell Häckselgut.',
    summary:
      'Först-Häcksler mit 40-PS-Diesel für Äste bis 16 cm Durchmesser, auf Wunsch mit BigBags oder Anhänger.',
    overview: {
      heading: 'Der Häcksler im Überblick',
      machines: [
        {
          name: 'Först-Häcksler',
          specs: [
            ['Holz', 'bis 16 cm Durchmesser'],
            ['Leistung', '7 bis 8 m³ pro Stunde'],
            ['Motor', 'Diesel, 40 PS'],
          ],
        },
      ],
    },
    uses: {
      heading: 'Wohin mit dem Häckselgut?',
      topics: [
        {
          title: 'Im Garten behalten',
          text: 'Häckselgut eignet sich als Mulch für Beete und als Belag für Gartenwege.',
        },
        {
          title: 'In BigBags füllen',
          text: 'Auf Wunsch bringen wir Säcke für je 1.000 kg mit. Den Inhalt entsorgen wir gegen Aufpreis, wenn wir den Häcksler abholen.',
        },
        {
          title: 'Auf den Anhänger häckseln',
          text: 'Wir stellen Ihnen auf Wunsch einen Anhänger mit 10 m³ dazu. Dann häckseln Sie direkt hinein.',
        },
      ],
    },
  },

  grabenfraesen: {
    title: 'Grabenfräse mieten in Beelitz & Potsdam, bis 60 cm | Lück',
    description:
      'Lumag-Grabenfräse mieten: 10 cm breite Gräben bis 60 cm Tiefe für Stromkabel, Wasserleitung und Bewässerung. Ab einem Tag in Beelitz, Potsdam und Umgebung.',
    heading: 'Grabenfräse mieten in Beelitz, Potsdam und Umgebung',
    intro:
      'Die Grabenfräse von Lumag zieht 10 cm breite Gräben bis 60 cm Tiefe. Das erspart Ihnen den Spaten, wenn Sie Stromkabel, Wasserleitungen oder eine Bewässerung im Garten verlegen.',
    summary:
      'Fräse von Lumag für 10 cm breite Gräben bis 60 cm Tiefe: Stromkabel, Wasserleitung, Bewässerung.',
    overview: {
      heading: 'Die Grabenfräse im Überblick',
      machines: [
        {
          name: 'Grabenfräse von Lumag',
          specs: [
            ['Grabentiefe', 'bis 60 cm'],
            ['Einstellung', 'in 4 Stufen'],
            ['Grabenbreite', '10 cm'],
          ],
        },
      ],
    },
    uses: {
      heading: 'Wofür sich die Grabenfräse eignet',
      topics: [
        {
          title: 'Stromkabel',
          text: 'Für Gartenhaus, Garage, Wallbox oder Außenlicht. Fragen Sie Ihren Elektrobetrieb vorher, wie tief das Kabel liegen muss.',
        },
        {
          title: 'Bewässerung',
          text: 'Rohre für Regner und Tropfschläuche brauchen nur einen schmalen Graben. Er ist schnell wieder verfüllt, der Rasen bleibt weitgehend heil.',
        },
        {
          title: 'Drainage und Wasserleitung',
          text: 'Für Drainagerohre und Leitungen, die Sie im Winter entleeren. Führt eine Leitung auch im Winter Wasser, muss sie meist tiefer als 60 cm liegen.',
        },
      ],
    },
  },

  'lkw-mit-kran-und-kipper': {
    title: 'LKW mit Kran mieten in Beelitz & Potsdam, mit Fahrer | Lück',
    description:
      '7,5-Tonner mit Ladekran und Dreiseitenkipper samt Fahrer mieten: Baustoffe, Erde und schwere Lasten laden, fahren, abkippen. In Beelitz, Potsdam und Umgebung.',
    heading: 'LKW mit Kran mieten in Beelitz, Potsdam und Umgebung',
    intro:
      'Unser 7,5-Tonner lädt mit dem eigenen Kran und kippt nach drei Seiten ab. Wir fahren selbst: Sie mieten LKW, Kran und Fahrer zusammen und brauchen keinen LKW-Führerschein.',
    summary:
      '7,5-Tonner mit Ladekran und Dreiseitenkipper. Der Fahrer gehört dazu, Sie brauchen keinen LKW-Führerschein.',
    uses: {
      heading: 'Was wir für Sie laden und fahren',
      topics: [
        {
          title: 'Baustoffe',
          text: 'Sand, Kies, Pflastersteine oder Holz: Der Kran lädt auf und setzt die Last am Ziel wieder ab.',
        },
        {
          title: 'Erde, Wurzeln, Grünschnitt',
          text: 'Aushub, Wurzelstöcke und Schnittgut laden wir auf Ihrem Grundstück und fahren sie zum vereinbarten Ziel.',
        },
        {
          title: 'Schwere Einzelstücke',
          text: 'Was für zwei Leute zu schwer ist, hebt der Kran. Dafür muss der LKW nah genug heranfahren können.',
        },
      ],
    },
  },

  kleinbus: {
    title: '9-Sitzer Kleinbus mieten in Beelitz & Potsdam | Lück',
    description:
      'VW Crafter mit 9 Sitzplätzen mieten: Klimaanlage, Standheizung, Anhängerkupplung, großer Kofferraum. Abholung in Beelitz-Fichtenwalde bei Potsdam.',
    heading: 'Kleinbus mieten in Beelitz, Potsdam und Umgebung',
    intro:
      'Im VW Crafter fahren Verein, Firma oder Familie gemeinsam in einem Wagen. Der 9-Sitzer hat Klimaanlage, Standheizung und einen großen Kofferraum. Sie holen ihn bei uns in Beelitz-Fichtenwalde ab.',
    summary:
      'VW Crafter mit 9 Sitzplätzen, Klimaanlage, Standheizung, großem Kofferraum und Anhängerkupplung.',
    uses: {
      heading: 'Für diese Fahrten eignet sich der Bus',
      topics: [
        {
          title: 'Vereine und Gruppen',
          text: 'Auswärtsspiel, Trainingslager oder Chorfahrt: Alle sitzen zusammen, Taschen und Ausrüstung kommen in den Kofferraum.',
        },
        {
          title: 'Firmen',
          text: 'Mit dem Team zur Baustelle, zur Messe oder zum Betriebsausflug. Material nehmen Sie im Anhänger mit.',
        },
        {
          title: 'Familien',
          text: 'Urlaub, Hochzeit oder Flughafen: Großeltern, Kinder und Gepäck passen in ein Auto.',
        },
      ],
    },
  },
}

export const getServicePage = (slug: string): ServicePage => pages[slug]
