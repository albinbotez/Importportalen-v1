import Link from 'next/link';
import { Wine, Calculator, FileText, Shield } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wine className="w-7 h-7 text-accent" />
            <span className="text-xl font-bold">Avgiftsportalen</span>
          </div>
          <Link
            href="/login"
            className="bg-accent hover:bg-accent-hover text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Logg inn
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">
          Alkoholavgift{' '}
          <span className="text-accent">enklere enn noensinne</span>
        </h1>
        <p className="text-text-secondary text-lg max-w-2xl mx-auto mb-10">
          Registrer ukentlig salg, få automatisk beregning av særavgift, og
          generer rapporter klare for Skatteetaten. Alt samlet i én enkel portal.
        </p>
        <a
          href="mailto:kontakt@avgiftsportalen.no"
          className="bg-accent hover:bg-accent-hover text-white px-8 py-3 rounded-lg text-base font-medium transition-colors inline-block"
        >
          Kontakt oss for tilgang
        </a>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-bg-card border border-border rounded-xl p-6">
            <Calculator className="w-10 h-10 text-accent mb-4" />
            <h3 className="text-lg font-semibold mb-2">Automatisk avgiftsberegning</h3>
            <p className="text-text-secondary text-sm">
              Registrer antall liter solgt per produkt — vi beregner særavgiften
              automatisk basert på gjeldende satser for 2026.
            </p>
          </div>
          <div className="bg-bg-card border border-border rounded-xl p-6">
            <FileText className="w-10 h-10 text-accent mb-4" />
            <h3 className="text-lg font-semibold mb-2">Ferdige rapporter</h3>
            <p className="text-text-secondary text-sm">
              Generer ukentlige rapporter med alle avgiftsberegninger. Eksporter
              til CSV klar for innrapportering til Skatteetaten.
            </p>
          </div>
          <div className="bg-bg-card border border-border rounded-xl p-6">
            <Shield className="w-10 h-10 text-accent mb-4" />
            <h3 className="text-lg font-semibold mb-2">Sikker tilgangskontroll</h3>
            <p className="text-text-secondary text-sm">
              Hver bar ser kun sine egne data. Sikker innlogging og
              rollebasert tilgang beskytter dine tall.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center text-text-muted text-sm">
        &copy; {new Date().getFullYear()} Avgiftsportalen. Alle rettigheter reservert.
      </footer>
    </div>
  );
}
