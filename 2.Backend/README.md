# Backend – Sistema de Evaluaciones SENA

Sin autenticación: no hay login, contraseñas, JWT ni roles (prototipo educativo).

API REST con **Java 21 + Spring Boot 3.3 + MySQL**.

## Requisitos
- JDK 21
- Maven 3.9+ (o el que trae tu IDE)
- MySQL 8 corriendo en `localhost:3306`

## Cómo ejecutar
1. Edita usuario y contraseña de MySQL en `src/main/resources/application.properties`.
2. La base de datos `bd_sistema_aprendices` y las 7 tablas se crean solas al arrancar.
3. (Opcional) El script SQL está en `database/bd_sistema_aprendices.sql`.
4. Ejecuta: `mvn spring-boot:run`
5. Swagger: http://localhost:8080/swagger-ui.html

## Tablas (7)
`usuarios`, `instructores`, `competencias`, `fichas`, `aprendices`, `evaluaciones`, `ficha_competencia`

## Endpoints (todos con GET, POST, PUT, DELETE)
| Módulo | Ruta base | Extras |
|---|---|---|
| Usuarios | `/api/usuarios` | |
| Aprendices | `/api/aprendices` | `GET /api/aprendices/ficha/{fichaId}` |
| Instructores | `/api/instructores` | |
| Fichas | `/api/fichas` | |
| Competencias | `/api/competencias` | |
| Evaluaciones | `/api/evaluaciones` | `GET /api/evaluaciones/aprendiz/{aprendizId}` |
| Dashboard | `/api/dashboard/resumen`, `/aprendices-por-ficha`, `/promedio-por-ficha`, `/ultimas-evaluaciones` | solo GET |

GET por id: `/api/{modulo}/{id}` · PUT: `/api/{modulo}/{id}` · DELETE: `/api/{modulo}/{id}` (responde 204).

## Orden recomendado para probar (por las relaciones)
1. Instructor → 2. Competencia → 3. Ficha → 4. Aprendiz → 5. Evaluación → 6. Dashboard

### JSON de ejemplo
**POST /api/usuarios**
```json
{ "nombres": "Laura", "apellidos": "Ramírez", "email": "laura@sena.edu.co", "tipoDocumento": "CC", "numeroDocumento": "1020304050", "telefono": "3001112233", "estado": "ACTIVO" }
```
**POST /api/instructores**
```json
{ "documento": "1001", "nombres": "Carlos", "apellidos": "Pérez", "email": "carlos@sena.edu.co", "telefono": "3001234567", "especialidad": "Programación" }
```
**POST /api/competencias**
```json
{ "codigo": "220501014", "nombre": "Desarrollar el sistema que cumpla con los requisitos", "descripcion": "Desarrollo de software", "horas": 120 }
```
**POST /api/fichas**
```json
{ "numero": "3314800", "programa": "Análisis y Desarrollo de Software", "jornada": "DIURNA", "estado": "ACTIVA", "instructorId": 1, "competenciaIds": [1] }
```
**POST /api/aprendices**
```json
{ "documento": "1234567890", "nombres": "Ana", "apellidos": "Gómez", "email": "ana@correo.com", "telefono": "3109876543", "estado": "ACTIVO", "fichaId": 1 }
```
**POST /api/evaluaciones**
```json
{ "aprendizId": 1, "competenciaId": 1, "instructorId": 1, "calificacion": 4.5, "observaciones": "Buen desempeño", "fecha": "2026-11-24" }
```

## Valores permitidos (enums)
- Usuario `tipoDocumento`: CC, TI, CE, PASAPORTE
- Usuario `estado`: ACTIVO, INACTIVO
- `jornada`: DIURNA, NOCTURNA, MIXTA
- Ficha `estado`: ACTIVA, FINALIZADA
- Aprendiz `estado`: ACTIVO, RETIRADO, EGRESADO

## Manejo de errores (formato JSON)
| Caso | Código |
|---|---|
| Registro inexistente (id, aprendiz, ficha, etc.) | 404 |
| Documento / correo / código / número de ficha duplicado | 409 |
| Campos obligatorios vacíos, correo inválido, JSON o enum inválido | 400 (con detalle en `errores`) |
| Calificación fuera de 0.0–5.0 | 400 |
| Eliminar un registro que tiene datos relacionados | 409 |

Ejemplo:
```json
{ "timestamp": "2026-11-24T10:00:00", "status": 404, "error": "Not Found", "mensaje": "Aprendiz con id 99 no encontrado" }
```

## CORS
Habilitado para `http://localhost:5173` (Vite) y `http://localhost:3000`.

## Estructura
```
src/main/java/com/sena/evaluaciones
├── config/        CORS
├── controller/    7 controladores REST
├── dto/           Requests y respuestas del Dashboard
├── exception/     Excepciones y manejador global
├── model/         Entidades JPA y enums
├── repository/    Repositorios Spring Data
└── service/       Lógica de negocio y validaciones
```
