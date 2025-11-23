import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center space-y-8">
        <h1 className="text-5xl font-bold text-primary">
          Video Platform 18+
        </h1>

        <p className="text-xl text-gray-600">
          Piattaforma di condivisione video conforme GDPR, DSA e normativa AGCOM italiana.
        </p>

        <div className="flex gap-4 justify-center">
          <Link href="/auth/login" className="btn-primary px-8 py-3 text-lg">
            Accedi
          </Link>
          <Link href="/auth/register" className="btn-secondary px-8 py-3 text-lg">
            Registrati
          </Link>
        </div>

        <div className="pt-8 text-sm text-gray-500">
          <p>⚠️ Accesso riservato ai maggiorenni</p>
          <p>Verifica dell'età obbligatoria conforme al regolamento AGCOM 2025</p>
        </div>
      </div>
    </div>
  );
}
