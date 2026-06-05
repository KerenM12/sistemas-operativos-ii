# Atlas Flight Hub - Sistemas Operativos II

Proyecto listo para el repositorio `KerenM12/sistemas-operativos-ii`.

Se mantiene el stack original del proyecto: backend Java 21 Spring Boot 3, frontend Angular 19 standalone + Angular Material, Oracle Database 23ai Free, Docker, Kubernetes/K3s, NGINX Ingress, Prometheus, Grafana, HPA, probes y scripts operativos para VPS.

## Cambios principales de UI/UX

- Nueva identidad visual: `Atlas Flight Hub`.
- Nueva navegacion tipo barra de comando.
- Home convertido en centro de itinerarios con rutas rapidas, busqueda compacta y listado operativo.
- Login redisenado como acceso seguro por panel.
- Registro redisenado como formulario transaccional.
- Checkout redisenado como flujo por pasos con resumen lateral, mapa de asientos y pago demo.
- Panel cliente y admin rebrandeados a Atlas.
- Seeds de vuelos usan aerolinea Atlas y codigos `AT`.
- Imagenes Kubernetes y workflow apuntan a GHCR del repo nuevo.

## Credenciales demo

- Admin email: `admin@airport.local`
- Admin password: `Admin12345!`

## Imagenes esperadas en GHCR

El workflow publica:

```text
ghcr.io/KerenM12/sistemas-operativos-ii-backend:latest
ghcr.io/KerenM12/sistemas-operativos-ii-frontend:latest
```

Los manifests Kubernetes ya apuntan a:

```text
ghcr.io/kerenm12/sistemas-operativos-ii-backend:latest
ghcr.io/kerenm12/sistemas-operativos-ii-frontend:latest
```

Si GHCR exige minusculas, mantener `kerenm12` en los manifests.

## Despliegue en dos VPS

Topologia:

- VPS master: K3s control-plane, NGINX Ingress, frontend, backend, Prometheus y Grafana.
- VPS worker: nodo worker para ejecutar cargas, Oracle DB con PVC local o storage persistente.

### 1. Preparar ambos VPS

```bash
chmod +x scripts/*.sh
./scripts/bootstrap-oracle-linux.sh
```

### 2. Instalar K3s en master

```bash
./scripts/install-k3s-control-plane.sh
```

Copiar el token que muestra el script.

### 3. Unir worker

```bash
./scripts/install-k3s-worker.sh https://MASTER_IP:6443 NODE_TOKEN
```

### 4. Instalar Ingress

```bash
./scripts/install-nginx-ingress.sh
```

### 5. Configurar secretos

Editar `k8s/secrets.yaml` antes de produccion:

```text
ORACLE_PASSWORD
DB_PASSWORD
JWT_SECRET
ADMIN_PASSWORD
GRAFANA_ADMIN_PASSWORD
```

### 6. Desplegar manualmente desde master

```bash
./scripts/deploy.sh
./scripts/health-check.sh
kubectl -n airport get pods -o wide
kubectl -n airport get ingress
```

## CI/CD

El workflow `.github/workflows/ci-cd.yml` construye backend, frontend, imagenes Docker y publica a GHCR.

Para deploy desde GitHub Actions, crear el secret `KUBE_CONFIG_B64` con el kubeconfig del master:

```bash
mkdir -p ~/.kube
sudo cp /etc/rancher/k3s/k3s.yaml ~/.kube/config
sudo chown "$USER:$USER" ~/.kube/config
sed -i "s|https://127.0.0.1:6443|https://MASTER_PUBLIC_OR_PRIVATE_IP:6443|g" ~/.kube/config
base64 -w0 ~/.kube/config
```

Luego en GitHub Actions ejecutar `Atlas Flight Hub CI/CD` con `deploy=true`.

## Servicios

- Frontend: Ingress `/`
- Backend: Ingress `/api`
- Swagger: `/swagger-ui.html`
- Prometheus: `prometheus.umg.kyrosoftgs.com`
- Grafana: `grafana.umg.kyrosoftgs.com`

Cambiar hosts en `k8s/ingress.yaml` si el dominio final es diferente.
