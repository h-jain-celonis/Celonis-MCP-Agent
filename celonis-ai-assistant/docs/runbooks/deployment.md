# Deployment Runbook

## Docker Compose

Use Docker Compose for local integration:

```bash
docker compose up --build
```

Services:

- `frontend`: Next.js UI.
- `backend`: FastAPI and LangChain backend.
- `postgres`: PostgreSQL with pgvector.
- `redis`: session and short-term memory.

## Kubernetes

Apply manifests:

```bash
kubectl apply -f infra/k8s/namespace.yaml
kubectl apply -f infra/k8s/configmap.yaml
kubectl apply -f infra/k8s/secret.example.yaml
kubectl apply -f infra/k8s/backend.yaml
kubectl apply -f infra/k8s/frontend.yaml
```

## Production Checklist

- Replace example secrets with secret-manager references.
- Configure OIDC issuer, audience, and JWKS URL.
- Enable PostgreSQL backups.
- Enable Redis persistence or managed Redis.
- Configure ingress TLS.
- Add autoscaling based on CPU and active SSE streams.
- Configure model and Celonis rate limits.
