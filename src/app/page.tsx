import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-text-dark">
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-lg font-bold">Vinimport & Avgiftskalkulator</span>
          <Link
            href="/login"
            className="bg-brand hover:bg-brand-hover text-white px-5 py-2 rounded-md text-sm font-medium transition-colors"
          >
            Logg inn
          </Link>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-6 py-20 text-center">
        <h1 className="text-4xl font-bold mb-4">Administrasjonssystem for vinimport og særavgiftsberegning</h1>
        <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
          Registrer produkter, logg salg, og generer automatiske avgiftsrapporter klare for Skatteetaten.
        </p>
        <Link
          href="/login"
          className="bg-brand hover:bg-brand-hover text-white px-8 py-3 rounded-md text-base font-medium transition-colors inline-block"
        >
          Kom i gang
        </Link>
      </section>

      <footer className="border-t border-border py-6 text-center text-text-muted text-sm">
        &copy; {new Date().getFullYear()} Vinimport & Avgiftskalkulator
      </footer>
    </div>
  );
}
