# Age Verification Integration

## Overview

La piattaforma richiede verifica dell'età conforme al regolamento AGCOM (Nov 2025).

## Provider Supportati

### 1. Yoti (Consigliato)

**Setup:**
```bash
# 1. Registra account Yoti: https://www.yoti.com/business/
# 2. Crea applicazione Age Verification
# 3. Scarica SDK key file
# 4. Configura .env

YOTI_CLIENT_SDK_ID=your-sdk-id
YOTI_KEY_FILE_PATH=./secrets/yoti-key.pem
YOTI_SCENARIO_ID=AGE_VERIFICATION_18_PLUS
```

**Flow:**
1. User clicca "Verifica Età"
2. Backend chiama `/age-verification/init`
3. Yoti restituisce `verificationUrl`
4. User completa verifica su Yoti
5. Callback a `/age-verification/callback`
6. Account attivato se 18+

### 2. Onfido

Implementazione simile, vedi documentazione Onfido.

### 3. SPID (Italia)

Integrazione con identità digitale italiana tramite SAML.

### 4. Mock Provider (Solo Dev)

```bash
AGE_PROVIDER=mock
AGE_MOCK_APPROVAL_RATE=0.9  # 90% approval
```

## Re-Verification

Ogni 12 mesi l'utente deve ri-verificare l'età.

## Data Retention

- **Token opaco**: salvato in DB
- **Nessun documento**: mai salvato nella piattaforma
- **Metadata minimali**: solo timestamp e provider
