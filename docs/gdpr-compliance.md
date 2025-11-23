# GDPR Compliance Guide

## Overview

Questa piattaforma implementa i principi GDPR by design:

## Data Minimization

- **Username invece di nome/cognome**: identificatore pseudonimo
- **Email opzionale**: solo per recovery, salvata come hash
- **IP hasherato**: negli audit log, mai IP in chiaro
- **Age verification token opaco**: nessun dato sensibile del documento

## Legal Basis

| Trattamento | Base Giuridica |
|-------------|----------------|
| Account utente | Esecuzione contratto (Art. 6.1.b) |
| Age verification | Obbligo legale (Art. 6.1.c - AGCOM) |
| Cookie essenziali | Interesse legittimo (Art. 6.1.f) |
| Cookie analytics | Consenso (Art. 6.1.a) |
| Audit log | Obbligo legale (Art. 30) |

## Data Subject Rights

Implementati nell endpoint `/api/v1/users/me`:

- ✅ **Right to access** (Art. 15)
- ✅ **Right to rectification** (Art. 16)
- ✅ **Right to erasure** (Art. 17)
- ✅ **Right to data portability** (Art. 20)
- ✅ **Right to object** (Art. 21)

## Retention Policies

- User data: 3 anni inattività → soft delete
- Audit logs: 12 mesi → hard delete
- Age verification: 12 mesi → re-verification required
- Video content: fino a cancellazione utente

## Security Measures (Art. 32)

- Argon2id password hashing
- JWT token authentication
- Encrypted data at rest (PostgreSQL)
- TLS in transit (production)
- Rate limiting & DDoS protection
- Regular security audits

## Data Processing Agreement

Necessario con provider Age Verification esterni (Yoti, Onfido, SPID).

## Privacy Impact Assessment

Raccomandato prima del deployment in produzione.

## DPO Contact

[Inserire contatto DPO se richiesto]
