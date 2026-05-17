# GCP Setup — Single Free-Tier VM

All-in-one deployment on a **GCP Compute Engine e2-micro** instance (always-free tier).
PostgreSQL, the Express API, and the React frontend all run on one VM via Docker Compose.

**Free-tier eligibility:** e2-micro in `us-east1`, `us-west1`, or `us-central1` · 30 GB standard disk · 1 GB/month egress.

---

## Prerequisites

- GCP project created and `gcloud` CLI authenticated
- GitHub repo with Actions enabled
- Replace `PROJECT_ID`, `ZONE` (e.g. `us-east1-b`), and `GITHUB_ORG/REPO` below

---

## 1. Create the VM


```bash
# Create e2-micro instance (free tier — pick a free-tier zone)
gcloud compute instances create espresso-vm \
  --machine-type=e2-micro \
  --zone=us-east1-b \
  --image-family=debian-12 \
  --image-project=debian-cloud \
  --boot-disk-size=30GB \
  --boot-disk-type=pd-standard \
  --tags=http-server \
  --project=PROJECT_ID

# Allow HTTP traffic from the internet
gcloud compute firewall-rules create allow-http \
  --allow=tcp:80 \
  --target-tags=http-server \
  --description="Allow HTTP to espresso-vm" \
  --project=PROJECT_ID
```

## 2. Reserve a static external IP

```bash
gcloud compute addresses create espresso-ip \
  --region=us-east1 \
  --project=PROJECT_ID

# Get the allocated address
STATIC_IP=$(gcloud compute addresses describe espresso-ip \
  --region=us-east1 --format="value(address)" --project=PROJECT_ID)
echo "Static IP: $STATIC_IP"

# Swap the ephemeral IP for the static one
gcloud compute instances delete-access-config espresso-vm \
  --access-config-name="External NAT" --zone=us-east1-b --project=PROJECT_ID

gcloud compute instances add-access-config espresso-vm \
  --access-config-name="External NAT" \
  --address=$STATIC_IP \
  --zone=us-east1-b --project=PROJECT_ID
```

> **Note:** A static IP attached to a running instance is free. If you stop the VM while the IP is reserved but unattached, GCP charges a small fee (~$0.01/hr). Always stop the VM before releasing the IP if not in use.

## 3. Provision the VM

SSH in and install Docker:

```bash
gcloud compute ssh espresso-vm --zone=us-east1-b --project=PROJECT_ID
```

Inside the VM:

```bash
# Install Docker (official script — safe for Debian)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker   # apply group without logging out

# Verify
docker version

# Clone the repo
sudo git clone https://github.com/GITHUB_ORG/GITHUB_REPO.git /opt/espresso
sudo chown -R $USER:$USER /opt/espresso

# Create the production secrets file (never committed to git)
cat > /opt/espresso/.env.prod << 'EOF'
DB_PASSWORD=change-me-to-a-strong-password
EOF
chmod 600 /opt/espresso/.env.prod
```

## 4. First deploy

```bash
cd /opt/espresso
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

First build downloads base images and builds all layers (~5-10 min on e2-micro). Subsequent deploys are faster because Docker caches unchanged layers.

Verify it's up:

```bash
curl http://localhost/healthz
# → {"status":"ok"}
```

Open your browser at `http://STATIC_IP`.

## 5. Set up CI/CD (GitHub Actions SSH deploy)

### 5a. Generate a deploy key on the VM

```bash
# Run on the VM
ssh-keygen -t ed25519 -f ~/.ssh/github-deploy -N "" -C "github-actions-deploy"
cat ~/.ssh/github-deploy.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys

# Print private key — copy this for step 5b
cat ~/.ssh/github-deploy
```

### 5b. Add secrets / variables to GitHub

In your repo → **Settings → Secrets and variables → Actions**:

| Type | Name | Value |
|------|------|-------|
| Secret | `VM_SSH_KEY` | Private key from step 5a (entire content including `-----BEGIN...`) |
| Variable | `VM_IP` | Your static IP (e.g. `34.x.x.x`) |
| Variable | `VM_USER` | Your Linux username on the VM (e.g. `matan`) |

### 5c. Deploy workflow

The file `.github/workflows/deploy.yml` is already configured. On every push to `main`:
1. GitHub Actions SSHs into the VM
2. `git pull` the latest code
3. `docker compose ... up -d --build` rebuilds changed images and restarts containers
4. Prunes dangling images to free disk

## 6. Verify end-to-end

```bash
# Health
curl http://STATIC_IP/healthz

# Create an issue
curl -X POST http://STATIC_IP/api/v1/issues \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"VM is live","severity":"minor"}'

# Dashboard
curl http://STATIC_IP/api/v1/dashboard/summary
```

---

## Architecture on the VM

```
Browser
  │ HTTP :80
  ▼
┌─────────────────────────────────────────┐
│  Docker Compose (docker-compose.prod.yml)│
│                                         │
│  ┌──────────┐   proxy /api/*            │
│  │  nginx   │ ──────────────────────►   │
│  │  :80     │                           │
│  │ (web)    │   serve /usr/share/html   │
│  └──────────┘   (React SPA static files)│
│       │                                 │
│       ▼                                 │
│  ┌──────────┐   postgresql://db:5432    │
│  │  Express │ ──────────────────────►   │
│  │  API :3000│                          │
│  │  (api)   │   ┌──────────────────┐   │
│  └──────────┘   │  PostgreSQL :5432 │   │
│                 │  (db)             │   │
│                 │  volume: db-data  │   │
│                 └──────────────────┘   │
└─────────────────────────────────────────┘
       GCP Compute Engine e2-micro
       us-east1-b  ·  30 GB PD-standard
```

All three containers are on Docker's internal network. Only port 80 is exposed to the internet.

---

## Cost breakdown

| Resource | Free tier | Notes |
|---|---|---|
| e2-micro VM | 744 hrs/month | Must be in us-east1 / us-west1 / us-central1 |
| 30 GB standard disk | 30 GB/month | Covers OS + Docker images + DB data |
| Static external IP | Free while attached to running instance | Detach = small charge |
| Network egress | 1 GB/month | Well within limits for a reviewer demo |
| **Total** | **$0/month** | Stays free within GCP always-free limits |

---

## Maintenance notes

- **Logs:** `docker compose -f docker-compose.prod.yml logs -f api`
- **DB backup:** `docker compose -f docker-compose.prod.yml exec db pg_dump -U app issues > backup.sql`
- **Stop VM (saves disk I/O):** `sudo shutdown -h now` (keep IP reserved to avoid reassignment)
- **Optional HTTPS:** Point a domain at the static IP, then run Certbot in the nginx container or use Caddy as the web service instead of nginx.
