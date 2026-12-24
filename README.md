# Mietservice24 - Equipment Rental Service

Eine moderne Next.js Web-Anwendung für Lück Mietservice 24 in Fichtenwalde.

## 🚀 Features

- **Service-Katalog**: LKW mit Kran, Hebebühnen, Grabenfräsen, Häcksler, Kleinbus
- **Kalender-Buchungssystem**: Interaktive Terminauswahl mit Verfügbarkeitsanzeige
- **Responsive Design**: Optimiert für Desktop, Tablet und Mobile
- **Moderne UI**: Tailwind CSS mit ansprechendem Design
- **TypeScript**: Vollständig typisiert für bessere Entwicklererfahrung

## 🛠️ Technologie-Stack

- **Framework**: Next.js 14 (App Router)
- **Sprache**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Deployment**: Vercel-ready

## 📦 Installation

```bash
# Dependencies installieren
npm install

# Entwicklungsserver starten
npm run dev

# Production Build
npm run build

# Production Server starten
npm start
```

## 🎯 Verfügbare Routen

- **Landing Page**: `/`
- **Mietgeräte** (`/services`): Alle Geräte, Ablauf und Mietbedingungen
- **Service-Buchungen**:
  - `/services/lkw-mit-kran-und-kipper`
  - `/services/hebebuehnen`
  - `/services/grabenfraesen`
  - `/services/haecksler`
  - `/services/kleinbus`

## 🔎 Texte und Suchmaschinen

- `lib/business.ts`: Adresse, Telefon und Öffnungszeiten für Kopfzeile, Fußzeile, Kontakt und Google
- `lib/services.ts`: Geräte für Karten, Kalender und Formulare
- `lib/service-pages.ts`: Titel, Texte und technische Daten der Geräteseiten; jedes Gerät braucht hier einen Eintrag
- `lib/seo.ts`: Seitentitel, Vorschaubild und strukturierte Daten
- `docs/seo/`: Messwerte vor und nach dem Umbau, mit Anleitung zum Nachmessen (nur lokal, nicht im öffentlichen Repository)

## 🛡️ Schutz vor Massenversand

Beide Formulare schicken eine Eingangsbestätigung an die eingetragene Adresse. `lib/form-limits.ts` begrenzt die Anfragen: 5 je Anschluss und Stunde, 5 je E-Mail-Adresse und Tag, je Formular insgesamt 15 pro Stunde und 40 pro Tag. Darüber zeigt das Formular die Telefonnummer. Die automatische Mail wiederholt nichts, was im Formular eingetippt wurde.

## 🎨 Design-System

### Hauptfarbe
- **Primary**: `#5ca594` (Grün-Türkis)
- **Secondary**: Grau-Töne für Text und UI-Elemente

### Komponenten
- **Header**: Navigation mit Service-Links
- **Hero**: Landing-Sektion mit CTA-Buttons
- **Services**: Service-Übersicht mit Buchungslinks
- **Calendar**: Interaktive Terminbuchung
- **About**: Unternehmensinfo und Vorteile
- **Contact**: Kontaktformular und Firmendetails
- **Footer**: Footer mit Firmeninfos

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🚀 Deployment

Das Projekt ist bereit für Deployment auf:
- Vercel
- Netlify
- Docker
- Statische Hosting-Services

## 📞 Kontakt

**Lück Mietservice 24**
- Telefon: +49 (0) 33206 21 935
- E-Mail: info@lueckmietservice24.de
- Öffnungszeiten: Mo-Fr: 07:00-18:00 | Sa: 08:00-16:00

## 📄 Lizenz

Dieses Projekt wurde für Lück Mietservice 24 entwickelt.