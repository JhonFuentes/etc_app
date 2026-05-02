# ERP Institute - Sistema de Gestión Académica

Un sistema integral de gestión de recursos empresariales (ERP) diseñado específicamente para instituciones educativas. Este proyecto permite la gestión de sedes, aulas, carreras, materias, grupos, alumnos y personal administrativo.

## 🚀 Tecnologías Utilizadas

### Backend
- **FastAPI**: Framework moderno de Python para construir APIs de alto rendimiento.
- **SQLAlchemy**: ORM para la interacción con la base de datos.
- **PostgreSQL**: Sistema de gestión de bases de datos relacional robusto.

### Frontend
- **React**: Biblioteca de JavaScript para construir interfaces de usuario.
- **Vite**: Herramienta de construcción rápida para proyectos modernos.
- **Vanilla CSS**: Estilizado personalizado y flexible.

### Infraestructura
- **Docker & Docker Compose**: Contenedores para asegurar la consistencia en el entorno de desarrollo y despliegue.

## 📁 Estructura del Proyecto

```text
├── backend/          # Código fuente del servidor (Python/FastAPI)
├── frontend/         # Código fuente del cliente (React/Vite)
├── database/         # Scripts SQL de esquema, lógica y semillas
├── docker-compose.yml # Orquestación de contenedores
└── README.md         # Documentación del proyecto
```

## 🛠️ Requisitos Previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y funcionando.
- [Node.js](https://nodejs.org/) (opcional, para desarrollo local del frontend sin Docker).
- [Python 3.10+](https://www.python.org/) (opcional, para desarrollo local del backend sin Docker).

## 🏃 Cómo Ejecutar el Proyecto

La forma más sencilla de iniciar todo el ecosistema es utilizando Docker Compose:

1. Clona este repositorio (o descarga los archivos).
2. Abre una terminal en la carpeta raíz del proyecto.
3. Ejecuta el siguiente comando:

   ```bash
   docker-compose up --build
   ```

4. Una vez que los contenedores estén en funcionamiento:
   - **Frontend**: Accede a `http://localhost:5173` (o el puerto indicado por Vite).
   - **Backend API**: Accede a `http://localhost:8000/docs` para ver la documentación interactiva (Swagger).
   - **Base de Datos**: Disponible en `localhost:5433`.

## ✨ Características Principales

- **Gestión Administrativa**: Control total sobre sedes, aulas y recursos físicos.
- **Control Académico**: Manejo de carreras, materias, cohortes y grupos.
- **Autenticación y Roles**: Sistema seguro de inicio de sesión con diferentes niveles de acceso.
- **Modo Oscuro**: Interfaz moderna con soporte para tema claro y oscuro.
- **Diseño Responsivo**: Adaptable a diferentes tamaños de pantalla.

---

Desarrollado con ❤️ para la gestión educativa moderna.
