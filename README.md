# SIGA · Sistema Integral de Gestión de Aprendices

Aplicación web Full Stack para administrar la información de un centro de formación: usuarios, aprendices, instructores, fichas, competencias y evaluaciones, con un dashboard de indicadores calculados a partir de los datos reales almacenados en MySQL.

Proyecto del programa **Análisis y Desarrollo de Software (ADSO)**.

> ⚠️ **Prototipo educativo.** La aplicación no implementa autenticación, JWT ni roles. No debe exponerse públicamente ni usarse con información personal real sin agregar los controles de seguridad y privacidad necesarios.

---

## Tabla de contenido

1. [Características](#características)
2. [Tecnologías](#tecnologías)
3. [Arquitectura](#arquitectura)
4. [Estructura del repositorio](#estructura-del-repositorio)
5. [Requisitos previos](#requisitos-previos)
6. [Inicio rápido](#inicio-rápido)
7. [Configuración](#configuración)
8. [API REST](#api-rest)
9. [Reglas de negocio](#reglas-de-negocio)
10. [Modelo de datos](#modelo-de-datos)
11. [Pruebas y documentación de la API](#pruebas-y-documentación-de-la-api)
12. [Solución de problemas](#solución-de-problemas)
13. [Equipo](#equipo)

---

## Características

- CRUD completo de **usuarios, aprendices, instructores, fichas, competencias y evaluaciones**.
- Consulta de aprendices por ficha y de evaluaciones por aprendiz.
- **Dashboard** con totales, aprendices por ficha, promedio de calificaciones por ficha y últimas evaluaciones.
- Validaciones de campos obligatorios, duplicados y reglas de negocio, con mensajes de error claros en la interfaz.
- Persistencia real en **MySQL** (no se usan listas en memoria).
- Documentación interactiva de la API con **Swagger / OpenAPI**.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | React 18, Vite 5, lucide-react (iconos) |
| Backend | Java 21, Spring Boot 3.3.5, Spring Web, Spring Validation |
| Persistencia | Spring Data JPA / Hibernate, MySQL Connector/J |
| Base de datos | MySQL 8.4 LTS |
| Documentación | springdoc-openapi 2.6.0 (Swagger UI) |
| Pruebas | Postman |
| Control de versiones | Git y GitHub |

## Arquitectura

```
┌──────────────┐   HTTP / JSON   ┌───────────────────┐   JPA   ┌──────────┐
│  React+Vite  │ ──────────────► │   Spring Boot     │ ──────► │  MySQL   │
│  :5173       │ ◄────────────── │   API REST :8080  │ ◄────── │  :3306   │
└──────────────┘                 └───────────────────┘         └──────────┘
```

El backend sigue una **arquitectura por capas**:

| Capa | Responsabilidad |
|---|---|
| `controller` | Recibe las solicitudes HTTP y coordina la respuesta. |
| `service` | Ejecuta las operaciones y reglas de negocio. |
| `repository` | Accede a la información almacenada (Spring Data JPA). |
| `model` | Entidades JPA y enumeraciones. |
| `dto` | Objetos de entrada/salida de la API. |
| `exception` | Excepciones propias y `GlobalExceptionHandler`. |
| `config` | Configuración (CORS). |

## Estructura del repositorio

```
.
├── back/                       # API REST (Spring Boot)
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/sena/sistema_aprendices/
│       │   ├── controller/  service/  repository/  model/
│       │   ├── dto/  exception/  config/
│       │   └── Sistema_aprendices.java
│       └── resources/application.properties
└── front/                      # Interfaz web (React + Vite)
    ├── .env                    # VITE_API_URL
    ├── package.json
    └── src/
        ├── Views/              # Dashboard, Usuarios, Aprendices, Instructores,
        │                       # Fichas, Competencias, Evaluaciones, AcercaDe
        ├── Components/         # Navbar, Header, Tabla, Formulario, Card, ...
        ├── Services/           # api.js (cliente HTTP) y un servicio por módulo
        ├── Utils/  styles/
        └── App.jsx
```

## Requisitos previos

| Herramienta | Versión |
|---|---|
| JDK | 21 |
| Maven | 3.9+ (o usar el wrapper del proyecto si existe) |
| MySQL | 8.4 LTS |
| Node.js | 18 o superior (con npm) |
| Git | Cualquier versión reciente |

## Inicio rápido

### 1. Base de datos

Cree la base de datos `bd_sistema_aprendices` ejecutando el script SQL del proyecto (`bd_sistema_aprendices.sql`):

```bash
mysql -u root -p < bd_sistema_aprendices.sql
```

> Hibernate está configurado con `ddl-auto=none`: **no crea ni modifica las tablas**. El esquema debe existir antes de iniciar el backend.

### 2. Backend

```bash
cd back
mvn spring-boot:run
```

La API queda disponible en `http://localhost:8080`.

### 3. Frontend

```bash
cd front
npm install
npm run dev
```

La interfaz queda disponible en `http://localhost:5173`.

### Scripts del frontend

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo (puerto 5173) |
| `npm run build` | Compila para producción en `dist/` |
| `npm run preview` | Sirve localmente la compilación de producción |

## Configuración

### Backend · `back/src/main/resources/application.properties`

| Propiedad | Valor por defecto |
|---|---|
| `spring.datasource.url` | `jdbc:mysql://localhost:3306/bd_sistema_aprendices?...serverTimezone=America/Bogota` |
| `spring.datasource.username` | `root` |
| `spring.datasource.password` | *(marcador de posición; reemplácelo por su contraseña local)* |
| `spring.jpa.hibernate.ddl-auto` | `none` |
| `server.port` | `8080` |
| `springdoc.swagger-ui.path` | `/swagger-ui.html` |

> 🔒 **No publique sus credenciales en GitHub.** Antes de hacer *commit*, deje en el archivo un valor genérico o lea las credenciales desde variables de entorno, por ejemplo:
>
> ```properties
> spring.datasource.username=${DB_USER:root}
> spring.datasource.password=${DB_PASSWORD:}
> ```

### Frontend · `front/.env`

```env
VITE_API_URL=http://localhost:8080/api
```

Si la variable no existe, el frontend usa `http://localhost:8080/api`.

### CORS

El backend solo acepta peticiones desde `http://localhost:5173` y `http://127.0.0.1:5173`. Si cambia el puerto o el dominio del frontend, actualice `config/AppConfig.java`.

## API REST

URL base: `http://localhost:8080/api`

Convención: `GET` consulta · `POST` registra · `PUT` actualiza · `DELETE` elimina.

| Recurso | Endpoints |
|---|---|
| **Usuarios** | `GET /usuarios` · `GET /usuarios/{id}` · `POST /usuarios` · `PUT /usuarios/{id}` · `DELETE /usuarios/{id}` |
| **Aprendices** | `GET /aprendices` · `GET /aprendices/{id}` · `GET /aprendices/ficha/{fichaId}` · `POST /aprendices` · `PUT /aprendices/{id}` · `DELETE /aprendices/{id}` |
| **Instructores** | `GET /instructores` · `GET /instructores/{id}` · `POST /instructores` · `PUT /instructores/{id}` · `DELETE /instructores/{id}` |
| **Fichas** | `GET /fichas` · `GET /fichas/{id}` · `POST /fichas` · `PUT /fichas/{id}` · `DELETE /fichas/{id}` |
| **Competencias** | `GET /competencias` · `GET /competencias/{id}` · `POST /competencias` · `PUT /competencias/{id}` · `DELETE /competencias/{id}` |
| **Evaluaciones** | `GET /evaluaciones` · `GET /evaluaciones/{id}` · `GET /evaluaciones/aprendiz/{aprendizId}` · `POST /evaluaciones` · `PUT /evaluaciones/{id}` · `DELETE /evaluaciones/{id}` |
| **Dashboard** | `GET /dashboard/resumen` · `GET /dashboard/aprendices-por-ficha` · `GET /dashboard/promedio-por-ficha` · `GET /dashboard/ultimas-evaluaciones` |

### Formato de errores

Los errores se devuelven en JSON con un mensaje y, cuando aplica, el detalle por campo:

```json
{
  "mensaje": "Error de validación",
  "errores": { "calificacion": "La calificación máxima es 5.0" }
}
```

`DELETE` exitoso responde `204 No Content`.

### Valores permitidos (enumeraciones)

| Campo | Valores |
|---|---|
| Tipo de documento | `CC`, `TI`, `CE`, `PPT`, `PA`, `RC`, `OTRO` (`PASAPORTE` se conserva solo por compatibilidad con registros antiguos) |
| Estado de usuario | `ACTIVO`, `INACTIVO` |
| Estado de aprendiz | `ACTIVO`, `RETIRADO`, `EGRESADO` |
| Estado de ficha | `ACTIVA`, `FINALIZADA` |
| Estado de competencia | `ACTIVA`, `INACTIVA` |
| Jornada | `DIURNA`, `NOCTURNA`, `MIXTA` |

## Reglas de negocio

Al registrar una evaluación, el sistema valida que:

- La calificación esté entre **0.0 y 5.0** (nota mínima aprobatoria: **3.0**).
- El aprendiz esté en estado **ACTIVO**.
- El instructor evaluador esté **ACTIVO**, la competencia **ACTIVA** y la ficha no esté **FINALIZADA**.
- La competencia pertenezca a la **ficha del aprendiz**.
- Exista **una sola evaluación por aprendiz y competencia**.
- La fecha **no sea futura**.

Además: el número de ficha es único, y los registros duplicados o inexistentes devuelven un error controlado.

## Modelo de datos

Base de datos: `bd_sistema_aprendices`

| Tabla | Propósito |
|---|---|
| `usuarios` | Información básica de usuarios |
| `aprendices` | Aprendices y su ficha asociada |
| `instructores` | Instructores responsables de la formación |
| `fichas` | Grupos de formación (con instructor líder) |
| `competencias` | Competencias de los programas |
| `evaluaciones` | Resultado de un aprendiz en una competencia |
| `ficha_competencia` | Relación muchos a muchos entre fichas y competencias |

Relaciones principales:

- Una ficha tiene muchos aprendices; un instructor puede liderar varias fichas.
- Una ficha desarrolla varias competencias y una competencia puede estar en varias fichas.
- Un aprendiz y una competencia pueden tener varias evaluaciones (una por pareja aprendiz–competencia).

## Pruebas y documentación de la API

- **Swagger UI:** <http://localhost:8080/swagger-ui.html>
- **OpenAPI (JSON):** <http://localhost:8080/v3/api-docs>
- **Postman:** importe la colección de pruebas del proyecto y apúntela a `http://localhost:8080/api`.

Casos mínimos a verificar: registrar, consultar, actualizar y eliminar aprendiz; registrar ficha y asociar aprendices; registrar y consultar evaluaciones; dashboard con datos reales; y los casos de error (ID inexistente, campos vacíos, documento duplicado, calificación fuera de rango, evaluación con aprendiz inexistente).

## Solución de problemas

| Síntoma | Causa probable y solución |
|---|---|
| El frontend muestra *"No fue posible conectar con el backend"* | El backend no está corriendo o no está en el puerto 8080. Inícielo y revise `VITE_API_URL`. |
| `Access denied for user 'root'` al iniciar el backend | Usuario o contraseña incorrectos en `application.properties`. |
| `Table '...' doesn't exist` | No se ejecutó el script SQL. Hibernate no crea las tablas (`ddl-auto=none`). |
| Error de CORS en la consola del navegador | El frontend corre en un origen distinto a `localhost:5173`. Ajuste `AppConfig.java`. |
| El puerto 8080 o 5173 está ocupado | Cierre el proceso que lo usa o cambie `server.port` / `server.port` en `vite.config.js`. |


