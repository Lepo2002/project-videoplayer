# Production Deployment Guide

## Prerequisites

- Domain con SSL/TLS certificate
- Server con Docker & Docker Compose
- PostgreSQL production instance
- Redis production instance
- S3-compatible object storage (AWS S3, MinIO, Backblaze B2)

## Environment Setup

1. **Clone repository**
```bash
git clone <repo>
cd video-platform-18plus
```

2. **Configure production .env**
```bash
cp .env.example .env
nano .env

# Key changes for production:
NODE_ENV=production
DATABASE_URL=postgresql://...  # Production DB
REDIS_URL=redis://...  # Production Redis
JWT_SECRET=<generate-with-openssl-rand-hex-32>
AGE_PROVIDER=yoti  # NOT mock!
S3_ENDPOINT=https://s3.amazonaws.com
COOKIE_SECURE=true
```

3. **SSL Certificate (Let's Encrypt)**
```bash
# Install certbot
apt install certbot python3-certbot-nginx

# Get certificate
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

4. **Deploy with Docker Compose**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

## Database Migration

```bash
docker-compose exec backend npm run migration:run
```

## Monitoring

- Grafana: https://yourdomain.com/monitoring
- Prometheus: Internal only
- Sentry: Configure DSN for error tracking

## Backup Strategy

```bash
# Automated PostgreSQL backup
0 2 * * * pg_dump videodb > /backups/videodb_$(date +\%Y\%m\%d).sql

# S3 video backup via rclone
0 3 * * * rclone sync s3:videos /backups/videos/
```

## Scaling Considerations

- Use Kubernetes for horizontal scaling
- CDN for video delivery (CloudFlare, Fastly)
- Read replicas for PostgreSQL
- Redis Cluster for cache
- Queue workers for video processing

## Security Checklist

- [ ] SSL/TLS enabled
- [ ] Firewall configured (ufw/iptables)
- [ ] Database credentials rotated
- [ ] JWT secrets unique and strong
- [ ] Rate limiting active
- [ ] DDoS protection (CloudFlare)
- [ ] Regular security audits
- [ ] Backup & disaster recovery tested
