# Dockerfile
# Stage 1: Build y dependencias
FROM python:3.11-alpine AS builder

WORKDIR /app

# Instalar dependencias necesarias del sistema para compilar paquetes como asyncpg, bcrypt y cryptography
RUN apk add --no-cache build-base libffi-dev gcc musl-dev python3-dev postgresql-dev

# Instalar los requerimientos
COPY requirements.txt .
# Generamos "wheels" (precompilados) en lugar de instalar directamente para un contenedor final más limpio
RUN pip wheel --no-cache-dir --no-deps --wheel-dir /app/wheels -r requirements.txt

# Stage 2: Producción
FROM python:3.11-alpine

WORKDIR /app

# Instalar librería del sistema requerida para que PostgreSQL funncione en tiempo de ejecución
RUN apk add --no-cache libpq

# Copiar wheels compilados desde el stage 1 e instalar
COPY --from=builder /app/wheels /wheels
COPY --from=builder /app/requirements.txt .
RUN pip install --no-cache /wheels/*

# Crear usuario sin privilegios por seguridad
RUN adduser --disabled-password --no-create-home appuser
USER appuser

# Copiar configuración y código de la app
COPY ./app ./app

# Exponer el puerto
EXPOSE 8000

# Comando para ejecutar con Uvicorn
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
