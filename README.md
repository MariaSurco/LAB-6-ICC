# Admin de Usuarios — FastAPI + React + AWS

## 1. Descripción del proyecto

Aplicación web de administración de usuarios con arquitectura de 3 capas. Permite a un
administrador autenticado crear, listar, buscar, editar y eliminar usuarios, incluyendo
la gestión de su foto de perfil almacenada en AWS S3. Los datos de usuarios y
administradores se persisten en AWS DynamoDB. La interfaz utiliza un sistema de diseño
cálido en paleta terracota inspirado en cerámica artesanal.

## 2. Arquitectura

```
┌──────────────────────────────────────────────────────────────────┐
│                         CAPA DE PRESENTACIÓN                     │
│  React (Vite) — Sidebar / TopBar / Páginas / Componentes UI      │
│  Axios + interceptor JWT  →  consume API REST                    │
└───────────────────────────────┬────────────────────────────────--┘
                                 │ HTTPS / JSON / multipart
┌───────────────────────────────▼────────────────────────────────--┐
│                         CAPA DE NEGOCIO                           │
│  FastAPI (Python)                                                  │
│  routers/  →  services/  →  repositories/                          │
│  auth_service · user_service · image_service                       │
│  JWT (python-jose) · bcrypt (passlib) · validación Pydantic        │
└───────────┬───────────────────────────────────────┬──────────────┘
            │ boto3                                  │ boto3
┌───────────▼───────────────┐            ┌───────────▼──────────────┐
│      CAPA DE DATOS         │            │     ALMACENAMIENTO        │
│   AWS DynamoDB              │            │     AWS S3                │
│   - tabla users (+ GSI)     │            │   - bucket fotos perfil    │
│   - tabla admin_users       │            │   - acceso público solo    │
│                              │            │     a objetos (lectura)   │
└──────────────────────────────┘            └────────────────────────--┘
```

## 3. Stack tecnológico

- **Backend:** FastAPI, boto3, PyJWT vía python-jose, passlib[bcrypt], Pillow, pydantic-settings
- **Frontend:** React 18 + Vite, react-router-dom, axios, react-hot-toast, lucide-react
- **AWS:** DynamoDB (On-Demand), S3, IAM Role (EC2), EC2 Ubuntu 22.04
- **Contenedores:** Docker + docker-compose, Nginx (servir frontend estático)

## 4. Prerequisitos AWS

1. **Bucket S3**
   - Crear un bucket (ej. `sise-lab06-users`) en la región configurada.
   - Activar **Block Public Access** a nivel de bucket, EXCEPTO permitir lectura de
     objetos individuales mediante una bucket policy de solo `s3:GetObject` para
     `arn:aws:s3:::<bucket>/*` (el bucket en sí no debe ser listable públicamente).
   - Habilitar CORS si se necesita acceso directo desde el navegador.

2. **IAM Role para EC2**
   - Crear un rol con políticas `AmazonDynamoDBFullAccess` y `AmazonS3FullAccess`
     (en producción, reemplazar por políticas más restrictivas limitadas a las
     tablas y al bucket específicos).
   - No se deben usar Access Keys hardcodeadas: boto3 toma las credenciales
     automáticamente del rol de la instancia EC2.

3. **Instancia EC2**
   - Lanzar una instancia Ubuntu 22.04 t2.micro con el IAM Role asignado.
   - **Security Group:** abrir puertos 22 (SSH, restringido a tu IP), 80 (HTTP) y
     8000 (API, opcional si solo se accede via Nginx/puerto 80).

## 5. Instalación local

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # En Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Configura tus credenciales AWS locales en ~/.aws/credentials (perfil con permisos
# sobre DynamoDB y S3) y ajusta los valores en .env
python scripts/create_tables.py
python scripts/seed_admin.py
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp ../.env.example .env   # o crea uno con VITE_API_URL=http://localhost:8000
npm run dev
```

La app queda disponible en `http://localhost:5173`.

### Con Docker (todo el stack)

```bash
cp .env.example .env
# Edita .env con tus valores (region, bucket, tablas, JWT_SECRET, etc.)
docker compose up --build
```

Esto levanta el backend en el puerto 8000 y el frontend (Nginx) en el puerto 80.
Las credenciales AWS se toman del perfil local (`~/.aws/credentials` montado en el
entorno) o, en EC2, del IAM Role asignado a la instancia.

## 6. Despliegue en EC2

```bash
# 1. Conectarse a la instancia
ssh -i mi-llave.pem ubuntu@<IP_PUBLICA_EC2>

# 2. Instalar Docker y docker-compose plugin
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
newgrp docker

# 3. Clonar el proyecto
git clone <url-del-repositorio>
cd admin-users-app

# 4. Configurar variables de entorno
cp .env.example .env
nano .env   # ajustar AWS_REGION, S3_BUCKET_NAME, JWT_SECRET, FRONTEND_ORIGIN, etc.
# FRONTEND_ORIGIN debe ser http://<IP_PUBLICA_EC2>
# VITE_API_URL debe ser http://<IP_PUBLICA_EC2>:8000

# 5. Levantar el stack (las tablas DynamoDB y el admin se crean automaticamente)
docker compose up --build -d

# 6. Verificar
curl http://localhost:8000/api/health
```

La app queda accesible en `http://<IP_PUBLICA_EC2>`. Las credenciales AWS las toma
automáticamente boto3 desde el IAM Role asignado a la instancia EC2; no es necesario
configurar Access Keys.

## 7. Credenciales admin iniciales

| Usuario | Contraseña   |
|---------|--------------|
| admin   | Admin2026!   |

Se crean automáticamente al ejecutar `scripts/seed_admin.py` (o al iniciar el
contenedor backend por primera vez). Se recomienda cambiar la contraseña después
del primer despliegue.

## 8. Capturas de evidencia recomendadas

1. Login exitoso con las credenciales de administrador.
2. Dashboard con las estadísticas de usuarios.
3. Listado de usuarios con búsqueda y paginación funcionando.
4. Creación de un usuario nuevo con foto de perfil subida a S3.
5. Edición de un usuario existente (cambio de rol/estado).
6. Eliminación de un usuario con el modal de confirmación.
7. Consola AWS: tablas `users` y `admin_users` en DynamoDB con datos.
8. Consola AWS: bucket S3 mostrando los objetos `profiles/<user_id>/...`.
9. Consola AWS: IAM Role asociado a la instancia EC2 (sin Access Keys en el `.env`).
