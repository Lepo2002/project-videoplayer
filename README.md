# 🎥 Piattaforma Video-Sharing 18+ - GDPR & AGCOM Compliant

## 📋 Overview

Piattaforma di video-sharing per maggiorenni conforme a:
- **GDPR** (Regolamento UE 2016/679)
- **Digital Services Act (DSA)** (Regolamento UE 2022/2065)
- **Regolamento AGCOM** verifica età (Italia, Nov 2025)

### Stack Tecnologico

**Backend:**
- Node.js 20+ / TypeScript
- NestJS (framework enterprise-grade)
- PostgreSQL 15+ (database principale)
- Redis (cache & sessioni)
- MinIO (object storage)

**Frontend:**
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Video.js (player)

**DevOps:**
- Docker & Docker Compose
- Nginx (reverse proxy)
- Prometheus + Grafana (monitoring)

---

## 🚀 Quick Start

### Prerequisiti

- Docker & Docker Compose
- Node.js 20+
- pnpm (o npm/yarn)

### 1. Clona e Setup

```bash
git clone <repo-url>
cd video-platform-18plus

# Copia configurazione
cp .env.example .env

# Modifica .env con le tue credenziali
nano .env
```

### 2. Avvio con Docker

```bash
# Build e avvio tutti i servizi
docker-compose up -d

# Verifica status
docker-compose ps

# Logs
docker-compose logs -f backend
```

### 3. Inizializza Database

```bash
# Entra nel container backend
docker-compose exec backend sh

# Esegui migrations
npm run migration:run

# Seed dati di test (opzionale)
npm run seed
```

### 4. Accesso

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **MinIO Console**: http://localhost:9001
- **Grafana**: http://localhost:3001 (admin/admin)

---

## 📁 Struttura Progetto

```
.
├── backend/              # NestJS API
│   ├── src/
│   │   ├── auth/        # Autenticazione & JWT
│   │   ├── users/       # Gestione utenti
│   │   ├── age-verification/  # Integrazione provider esterni
│   │   ├── videos/      # Upload & streaming
│   │   ├── consent/     # Gestione consensi GDPR
│   │   ├── moderation/  # Content moderation
│   │   ├── audit/       # Audit logging
│   │   └── common/      # Utilities condivise
│   ├── migrations/      # Database migrations
│   └── test/
├── frontend/            # Next.js App
│   ├── app/
│   │   ├── (auth)/     # Login, Registrazione
│   │   ├── (platform)/ # Dashboard, Video
│   │   └── api/        # API routes
│   ├── components/
│   │   ├── age-gate/   # Age verification flow
│   │   ├── consent/    # Cookie banner
│   │   └── video/      # Player & upload
│   └── lib/
├── shared/              # Codice condiviso (DTO, types)
├── docker/              # Dockerfile & configs
├── k8s/                 # Kubernetes manifests (prod)
└── docs/                # Documentazione aggiuntiva
```

---

## 🔐 Sicurezza & Privacy

### Principi Implementati

✅ **Privacy by Design**
- Minimizzazione dati personali
- Pseudonimizzazione (username, no nome/cognome)
- Email hashedata per recovery opzionale
- IP hasherato negli audit log

✅ **Age Verification**
- Integrazione provider esterni (Yoti, Onfido, SPID)
- Token opachi (no documento identità salvato)
- Verifica scadenza ogni 12 mesi

✅ **Gestione Consensi**
- Cookie banner conforme GDPR
- Consenso granulare (essential, analytics, marketing)
- Versioning privacy policy
- Tracciamento consensi con timestamp

✅ **Data Retention**
- Auto-delete account inattivi (3 anni)
- Log audit conservati 12 mesi
- Cleanup automatico dati scaduti

✅ **Audit & Transparency**
- Logging tutte le azioni sensibili
- Export dati utente (GDPR Art. 20)
- Diritto all'oblio implementato

---

## 🧩 Funzionalità Principali

### Per Utenti

- [x] Registrazione con verifica età obbligatoria
- [x] Login sicuro (JWT + refresh token)
- [x] Upload video (max 2GB, formati: MP4, WebM, AVI)
- [x] Streaming adattivo (HLS)
- [x] Ricerca e filtri
- [x] Commenti opzionali
- [x] Gestione privacy & consensi

### Per Moderatori

- [x] Dashboard segnalazioni (DSA)
- [x] Review contenuti flagged
- [x] Azioni moderation (approve, reject, ban)
- [x] Audit log completo

### Compliance

- [x] Segnalazione contenuti illeciti (DSA Art. 16)
- [x] Notice & takedown procedure
- [x] Transparency reporting
- [x] GDPR data subject rights (accesso, cancellazione, portabilità)

---

## 🔌 API Endpoints Principali

### Auth & Age Verification

```http
POST   /api/v1/auth/register              # Registrazione utente
POST   /api/v1/auth/login                 # Login
POST   /api/v1/auth/refresh               # Refresh JWT token
POST   /api/v1/age-verification/init      # Inizia verifica età
POST   /api/v1/age-verification/callback  # Callback provider
GET    /api/v1/age-verification/status    # Check status verifica
```

### Consent Management

```http
POST   /api/v1/consent                    # Salva consenso
GET    /api/v1/consent/me                 # Consensi utente corrente
PUT    /api/v1/consent/:id                # Aggiorna consenso
DELETE /api/v1/consent/:id                # Revoca consenso
```

### Videos

```http
POST   /api/v1/videos                     # Upload video
GET    /api/v1/videos                     # Lista video pubblici
GET    /api/v1/videos/:id                 # Dettaglio video
GET    /api/v1/videos/:id/stream          # Stream video (HLS)
PATCH  /api/v1/videos/:id                 # Modifica metadata
DELETE /api/v1/videos/:id                 # Elimina video
```

### Moderation

```http
POST   /api/v1/reports                    # Crea segnalazione
GET    /api/v1/reports                    # Lista segnalazioni (mod only)
PATCH  /api/v1/reports/:id/review         # Review segnalazione
POST   /api/v1/moderation/action          # Azione moderazione
```

### User Data (GDPR)

```http
GET    /api/v1/users/me/data              # Export dati personali
DELETE /api/v1/users/me                   # Diritto all'oblio
```

---

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

---

## 📊 Monitoring & Logging

### Prometheus Metrics

- Request rate & latency
- Error rate per endpoint
- Active users
- Video processing queue
- Database connection pool

### Logs Structured (JSON)

```json
{
  "timestamp": "2025-11-23T10:00:00Z",
  "level": "info",
  "service": "backend",
  "action": "user.login",
  "user_id": "uuid",
  "ip_hash": "sha256...",
  "success": true
}
```

---

## 🌍 Environment Variables

Vedi `.env.example` per lista completa.

### Critiche

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/videodb

# Redis
REDIS_URL=redis://localhost:6379

# JWT Secret (genera con: openssl rand -hex 32)
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret

# Age Verification Provider
AGE_PROVIDER=yoti  # yoti | onfido | spid
YOTI_CLIENT_SDK_ID=your-yoti-sdk-id
YOTI_KEY_FILE_PATH=/path/to/yoti-key.pem

# MinIO/S3
S3_ENDPOINT=http://minio:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=videos

# Frontend URL (per CORS)
FRONTEND_URL=http://localhost:3000
```

---

## 📚 Documentazione Aggiuntiva

- [Architecture Decision Records](docs/adr/)
- [API Documentation](docs/api/swagger.yaml)
- [GDPR Compliance Guide](docs/gdpr-compliance.md)
- [Age Verification Integration](docs/age-verification.md)
- [Deployment Guide](docs/deployment.md)

---

## 🤝 Contributing

1. Fork il repository
2. Crea feature branch (`git checkout -b feature/amazing-feature`)
3. Commit (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing-feature`)
5. Apri Pull Request

---

## 📄 License

MIT License - vedi [LICENSE](LICENSE)

---

## ⚠️ Disclaimer

Questo progetto è un template/starter kit. Prima del deployment in produzione:

1. **Consulta un legale** specializzato in privacy/GDPR
2. **Security audit** completo
3. **Penetration testing**
4. **DPO** (Data Protection Officer) se richiesto
5. **Registrazione trattamenti** nel registro GDPR
6. **Contratto DPA** con provider age verification
7. **Assicurazione cyber risk**

---

## 📞 Support

Per domande: [support@example.com](mailto:support@example.com)
