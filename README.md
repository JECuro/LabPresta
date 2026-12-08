# LabPresta

Sistema web para la gestión de préstamos de equipos de laboratorio del IST Horizonte.

## Estructura

```
LabPresta/
├── back/        # API REST — Java 17 + Spring Boot 3
├── front/       # SPA — Angular 17 + Angular Material
└── docker-compose.yml
```

## Tecnologías

| Capa | Tecnología |
|---|---|
| Backend | Java 17 + Spring Boot 3 (Spring Web, Spring Data JPA, Bean Validation) |
| Frontend | Angular 17 + Angular Material |
| Base de datos | PostgreSQL |
| Pruebas | JUnit 5, Mockito, JaCoCo, SonarQube, Postman |
| Infraestructura | Docker + AWS |
| Logging | Logback |

## Levantar en local

```bash
# 1. Base de datos
docker-compose up -d db

# 2. Backend (desde /back)
./mvnw spring-boot:run

# 3. Frontend (desde /front)
npm install
npm start
```

- API REST: `http://localhost:8080/api`
- Frontend: `http://localhost:4200`
