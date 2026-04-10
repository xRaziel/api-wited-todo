# API Wited To-Do - NestJS

API REST para gestión de tareas con autenticación JWT, PostgreSQL y
Redis.

------------------------------------------------------------------------

## 🛠️ Tecnologías

-   NestJS
-   TypeORM
-   PostgreSQL
-   Redis
-   JWT Auth

------------------------------------------------------------------------

## ⚙️ Instalación

``` bash
npm install
```

------------------------------------------------------------------------

## 🐳 Levantar servicios

``` bash
docker compose up -d
```

------------------------------------------------------------------------

## ▶️ Ejecutar proyecto

``` bash
npm run start:dev
```

------------------------------------------------------------------------

## 🔐 Autenticación

### Register

POST /auth/register

### Login

POST /auth/login

------------------------------------------------------------------------

## 📌 Endpoints

### Tasks (requieren JWT)

-   POST /tasks
-   GET /tasks
-   PATCH /tasks/:id
-   DELETE /tasks/:id

------------------------------------------------------------------------

## ⚡ Cache

-   Cache por usuario en Redis
-   Invalidación en create/update/delete
-   TTL: 60 segundos

------------------------------------------------------------------------

## 📄 Swagger

http://localhost:3000/api


