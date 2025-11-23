'use client';

import { useState, useEffect } from 'react';
import { useCookies } from 'react-cookie';
import { recordConsent } from '@/lib/api/consent';

export function CookieBanner() {
  const [cookies, setCookie] = useCookies(['consent_essential', 'consent_analytics']);
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Show banner if no essential consent given
    if (!cookies.consent_essential) {
      setIsVisible(true);
    }
  }, [cookies]);

  const handleAcceptAll = async () => {
    await recordConsent('essential', true);
    await recordConsent('analytics', true);
    setCookie('consent_essential', 'true', { maxAge: 365 * 24 * 60 * 60 });
    setCookie('consent_analytics', 'true', { maxAge: 365 * 24 * 60 * 60 });
    setIsVisible(false);
  };

  const handleRejectAll = async () => {
    await recordConsent('essential', true); // Essential always required
    await recordConsent('analytics', false);
    setCookie('consent_essential', 'true', { maxAge: 365 * 24 * 60 * 60 });
    setCookie('consent_analytics', 'false', { maxAge: 365 * 24 * 60 * 60 });
    setIsVisible(false);
  };

  const handleCustomize = async (analytics: boolean) => {
    await recordConsent('essential', true);
    await recordConsent('analytics', analytics);
    setCookie('consent_essential', 'true', { maxAge: 365 * 24 * 60 * 60 });
    setCookie('consent_analytics', analytics.toString(), { maxAge: 365 * 24 * 60 * 60 });
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-6 z-50">
      <div className="max-w-6xl mx-auto">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold mb-2">
              Utilizzo dei Cookie 🍪
            </h3>
            <p className="text-sm text-gray-600">
              Utilizziamo cookie essenziali per il funzionamento del sito e cookie analitici 
              per migliorare l'esperienza utente. Puoi personalizzare le tue preferenze.
            </p>
          </div>

          {showDetails && (
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-gray-50 rounded">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked disabled className="rounded" />
                  <span className="font-medium">Cookie Essenziali</span>
                  <span className="text-gray-500">(Obbligatori)</span>
                </label>
                <p className="text-xs text-gray-600 mt-1 ml-6">
                  Necessari per autenticazione, sicurezza e conformità GDPR
                </p>
              </div>

              <div className="p-3 bg-gray-50 rounded">
                <label className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="analytics" 
                    className="rounded"
                  />
                  <span className="font-medium">Cookie Analitici</span>
                  <span className="text-gray-500">(Opzionali)</span>
                </label>
                <p className="text-xs text-gray-600 mt-1 ml-6">
                  Ci aiutano a capire come migliorare la piattaforma
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button onClick={handleAcceptAll} className="btn-primary">
              Accetta Tutti
            </button>
            <button onClick={handleRejectAll} className="btn-secondary">
              Solo Essenziali
            </button>
            <button 
              onClick={() => setShowDetails(!showDetails)} 
              className="btn-secondary"
            >
              {showDetails ? 'Nascondi' : 'Personalizza'}
            </button>
          </div>

          <p className="text-xs text-gray-500">
            Consultare la nostra{' '}
            <a href="/privacy-policy" className="text-primary underline">
              Informativa sulla Privacy
            </a>{' '}
            per maggiori dettagli. Policy versione: 1.0.0
          </p>
        </div>
      </div>
    </div>
  );
}
