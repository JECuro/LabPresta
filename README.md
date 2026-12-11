# LabPresta

Sistema web para la gestión de préstamos de equipos del laboratorio del IST Horizonte.
Permite registrar equipos y estudiantes, registrar préstamos y devoluciones, controlar el stock
y los plazos, y consultar préstamos activos, vencidos e historial por estudiante.

## Estructura

```
LabPresta/
├── back/                # API REST: Java 17 + Spring Boot 3
├── front/               # SPA: Angular 17 + Angular Material
└── docker-compose.yml   # front (nginx), back y PostgreSQL
```

## Tecnologías

| Capa | Tecnología |
|---|---|
| Backend | Java 17, Spring Boot 3 (Spring Web, Spring Data JPA, Bean Validation) |
| Frontend | Angular 17, Angular Material |
| Base de datos | PostgreSQL 15 |
| Pruebas | JUnit 5, Mockito, MockMvc, JaCoCo, Postman |
| Logging | Logback (consola y `logs/labpresta.log` diario) |
| Infraestructura | Docker Compose, AWS EC2 |

## Ejecutar con Docker (recomendado)

Requisitos: Docker con el plugin Compose. El puerto 5432 debe estar libre
(ver [Solución de problemas](#solución-de-problemas)).

```bash
docker compose up -d --build
```

| Contenedor | Contenido | Puerto |
|---|---|---|
| labpresta-front | Angular compilado y servido por nginx | 80 |
| labpresta-back | API REST Spring Boot | 8080 |
| labpresta-db | PostgreSQL 15 con volumen persistente | 5432 |

- Aplicación: http://localhost
- API REST: http://localhost/api (nginx redirige `/api` al backend)

Comandos útiles:

```bash
docker compose ps                 # estado de los contenedores
docker compose logs -f backend    # logs del backend
docker compose down               # detener (los datos se conservan)
docker compose down -v            # detener y BORRAR los datos
```

## Ejecutar en modo desarrollo

Requisitos: JDK 17, Node.js 20 y Docker (solo para la base de datos).

```bash
# 1. Base de datos
docker compose up -d db

# 2. Backend (desde back/)
./mvnw spring-boot:run

# 3. Frontend (desde front/)
npm install
npm start
```

- Frontend: http://localhost:4200 (el proxy de Angular redirige `/api` al backend)
- API REST: http://localhost:8080/api

El backend toma la conexión de las variables `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`
y `SPRING_DATASOURCE_PASSWORD`; si no existen usa `localhost:5432` con el usuario de `docker-compose.yml`.

## Pruebas

```bash
cd back
./mvnw verify
```

Ejecuta 36 pruebas unitarias (capa de negocio con Mockito y capa REST con MockMvc) y la regla de
JaCoCo, que hace fallar la construcción si la capa de negocio (`com.labpresta.service`) baja de
95% de líneas o de ramas.

Reporte de cobertura: `back/target/site/jacoco/index.html`.

## API REST

| Método | Endpoint | Descripción | HU |
|---|---|---|---|
| GET | `/api/equipos?q=` | Listar y buscar por código, nombre o categoría | HU02 |
| POST | `/api/equipos` | Registrar equipo | HU01 |
| PUT | `/api/equipos/{id}` | Editar equipo (el código no cambia) | HU03 |
| PATCH | `/api/equipos/{id}/baja` | Dar de baja | HU04 |
| GET | `/api/estudiantes?q=` | Listar y buscar por código, nombres o apellidos | HU06 |
| POST | `/api/estudiantes` | Registrar estudiante | HU05 |
| PUT | `/api/estudiantes/{id}` | Editar estudiante (el código no cambia) | HU06 |
| GET | `/api/estudiantes/{id}/prestamos` | Historial del estudiante, del más reciente al más antiguo | HU11 |
| GET | `/api/prestamos?estado=ACTIVO\|VENCIDO\|DEVUELTO` | Listar préstamos por estado (sin parámetro: todos) | HU09, HU10 |
| POST | `/api/prestamos` | Registrar préstamo: `{"estudianteId": 1, "equipoId": 1}` | HU07 |
| PATCH | `/api/prestamos/{id}/devolucion` | Registrar devolución | HU08 |
| GET | `/api/panel/resumen` | Indicadores del panel | HU12 |

Los errores siempre tienen el formato `{"error": "mensaje"}`:

| Código | Caso |
|---|---|
| 400 | Datos inválidos o mal formados |
| 404 | Recurso inexistente |
| 422 | Incumplimiento de una regla de negocio |
| 500 | Error inesperado |

## Reglas de negocio

| ID | Regla |
|---|---|
| RN01 | El código del equipo y el código del estudiante son únicos. |
| RN02 | No se presta un equipo sin stock disponible o dado de baja. |
| RN03 | Un estudiante puede tener como máximo 2 préstamos activos. |
| RN04 | Un estudiante con un préstamo vencido no puede solicitar otro. |
| RN05 | El plazo máximo de un préstamo es de 3 días. |
| RN06 | Al prestar, el stock disponible disminuye en 1; al devolver, aumenta en 1. |
| RN07 | No se puede dar de baja un equipo con préstamos sin devolver. |
| RN08 | Un préstamo activo cuya fecha límite ya pasó se considera vencido. |

Los vencimientos (RN08) se actualizan en cada consulta, al iniciar el backend y todos los días a las
00:05 (hora de Lima).

## Despliegue en AWS EC2

1. Crear una instancia **Ubuntu 24.04** de al menos 2 GB de RAM (por ejemplo `t3.small`; con 1 GB
   la compilación de Angular puede quedarse sin memoria).
2. En el Security Group abrir solo el puerto **22** (SSH, desde su IP) y el **80** (HTTP).
   No abrir 5432 ni 8080: la base de datos y la API solo se usan dentro de Docker.
3. Conectarse por SSH e instalar Docker:

   ```bash
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker ubuntu
   exit   # volver a conectarse para aplicar el grupo
   ```

4. Clonar el repositorio y levantar la solución:

   ```bash
   git clone https://github.com/JECuro/LabPresta.git
   cd LabPresta
   docker compose up -d --build
   ```

5. Abrir `http://<IP-pública-de-la-instancia>` en el navegador.

Para actualizar después de nuevos cambios: `git pull && docker compose up -d --build`.

## Solución de problemas

- **`port 5432 is already allocated` o `address already in use`**: hay un PostgreSQL instalado en
  la máquina usando el puerto. Detenerlo con `sudo systemctl stop postgresql` (y, si no se usa,
  `sudo systemctl disable postgresql` para que no arranque al iniciar el equipo).
- **`Cannot connect to the Docker daemon at unix:///home/.../.docker/desktop/docker.sock`**: el
  contexto activo es Docker Desktop y está apagado. Abrir Docker Desktop o usar el Docker del
  sistema con `docker context use default`.
- **`UnsupportedClassVersionError` al ejecutar el backend**: se está usando una versión de Java
  anterior a 17. Ejecutar con `JAVA_HOME=/ruta/al/jdk-17 ./mvnw ...`.
- **`npm install` se queda detenido sin avanzar**: algunas redes tienen problemas con IPv6 y
  Node 20. Ejecutar `NODE_OPTIONS=--dns-result-order=ipv4first npm install`.
