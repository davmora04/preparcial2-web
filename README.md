# API REST - Planificación de Viajes

**Nombre:** David Mora Ramirez
**Materia:** Desarrollo Web  
**Fecha:** Noviembre 21 de 2025

---

## Descripción General del Proyecto

Sistema modular NestJS para gestión de países y planes de viaje, con integración a RestCountries API y sistema de caché local SQLite. El proyecto se desarrolló en dos fases: Preparcial implementando funcionalidad básica de consulta y CRUD, y Parcial extendiendo con eliminación protegida y logging de actividad.

**Módulos principales:**
- **CountriesModule**: Gestión de países con caché local y eliminación controlada
- **TravelPlansModule**: CRUD completo de planes de viaje asociados a países por código alpha-3

**Objetivo:** API REST eficiente para consultar países, gestionar itinerarios y mantener integridad referencial, con sistema de autenticación por token y registro de actividad.

---

## Parcial- Extensión de Funcionalidad

### Explicación de la Extensión Realizada

En este parcial se extendió la aplicación del preparcial agregando tres componentes críticos que mejoran la seguridad y observabilidad del sistema. Se implementó un endpoint DELETE para eliminar países de la base de datos local, protegido mediante un guard de autenticación basado en tokens que valida el header `x-api-token`. Este endpoint incluye validaciones de integridad referencial que impiden la eliminación de países que tengan planes de viaje asociados, retornando códigos HTTP apropiados según cada escenario (401 para acceso no autorizado, 404 para países inexistentes, 409 para conflictos de integridad, y 204 para eliminaciones exitosas).

Adicionalmente, se desarrolló un middleware de logging que registra automáticamente todas las peticiones HTTP realizadas a las rutas `/countries` y `/travel-plans`, capturando información relevante como el método HTTP utilizado, la ruta solicitada, el código de estado de la respuesta y el tiempo total de procesamiento en milisegundos. Este middleware permite monitorear la actividad del sistema en tiempo real mediante la consola del servidor, facilitando la depuración y el análisis de rendimiento. La arquitectura modular del preparcial se respetó completamente, manteniendo la separación de responsabilidades entre controladores, servicios, guards y middleware.

---

## Funcionalidades Implementadas en el Parcial

### Parte A: Endpoint DELETE Protegidoo

**Ruta:** `DELETE /countries/:alpha3Code`

**Descripción:**  
Elimina un país de la base de datos local si cumple con todas las validaciones de seguridad e integridad. Requiere autenticación mediante token y verifica que no existan dependencias antes de proceder con la eliminación.

**Validaciones implementadas:**

1. **Autenticación (Guard):**
   - Verifica la presencia del header `x-api-token`
   - Valida que el token sea igual a `secret-token-2025`
   - Retorna **401 Unauthorized** si el token es inválido o está ausente

2. **Existencia del País:**
   - Busca el país en la base de datos local
   - Retorna **404 Not Found** si el país no existe

3. **Integridad Referencial:**
   - Verifica que no existan planes de viaje asociados al país
   - Retorna **409 Conflict** si hay planes de viaje relacionados

4. **Eliminación Exitosa:**
   - Elimina el país de la base de datos
   - Retorna **204 No Content** sin cuerpo en la respuesta


**Cómo funciona el Guard:**

El `AuthGuard` implementa la interfaz `CanActivate` de NestJS. Cuando una petición llega al endpoint DELETE, el guard intercepta la solicitud antes de que llegue al controlador, extrae el header `x-api-token`, lo compara con el valor esperado (`secret-token-2025`), y si no coincide o está ausente, lanza una excepción `UnauthorizedException` que NestJS convierte automáticamente en una respuesta HTTP 401. Solo si el token es válido, la ejecución continúa hacia el controlador.

**Cómo validar el endpoint protegido:**

```powershell
# TEST 1: Sin token - debe retornar 401 Unauthorized
Invoke-RestMethod -Uri "http://localhost:3000/countries/COL" -Method DELETE

# TEST 2: Con token válido pero país inexistente - debe retornar 404 Not Found
$headers = @{ "x-api-token" = "secret-token-2025" }
Invoke-RestMethod -Uri "http://localhost:3000/countries/XYZ" -Method DELETE -Headers $headers

# TEST 3: Con token válido pero país con planes de viaje - debe retornar 409 Conflict
$headers = @{ "x-api-token" = "secret-token-2025" }
Invoke-RestMethod -Uri "http://localhost:3000/countries/COL" -Method DELETE -Headers $headers

# TEST 4: Con token válido y país sin planes de viaje - debe retornar 204 No Content
$headers = @{ "x-api-token" = "secret-token-2025" }
Invoke-RestMethod -Uri "http://localhost:3000/countries/ESP" -Method DELETE -Headers $headers

# TEST 5: Verificar que el país fue eliminado - debe retornar 404 Not Found
Invoke-RestMethod -Uri "http://localhost:3000/countries/ESP" -Method GET
```

---

### Parte B: Middleware de Logging

**Descripción:**  
Middleware que intercepta todas las peticiones HTTP dirigidas a las rutas `/countries` y `/travel-plans`, registrando información detallada de cada solicitud en la consola del servidor para facilitar el monitoreo y depuración.

**Rutas monitoreadas:**
- `/countries` (GET, DELETE)
- `/travel-plans` (GET, POST, PUT, DELETE)

**Información registrada por cada petición:**
- **Timestamp:** Fecha y hora ISO 8601 de la petición
- **Método HTTP:** GET, POST, PUT, DELETE
- **Ruta solicitada:** URL completa del endpoint
- **Código de estado:** Status code HTTP de la respuesta (200, 201, 401, 404, 409, etc.)
- **Tiempo de procesamiento:** Duración en milisegundos desde la recepción hasta el envío de la respuesta

**Formato del log:**
```
[2025-11-21T15:35:46.786Z] GET /countries 200 28ms
[2025-11-21T15:35:47.310Z] GET /countries/COL 200 9ms
[2025-11-21T15:35:47.858Z] GET /travel-plans 200 5ms
[2025-11-21T15:36:12.450Z] POST /travel-plans 201 42ms
[2025-11-21T15:36:25.123Z] DELETE /countries/ESP 401 3ms
```

**Cómo funciona el middleware:**

El `LoggingMiddleware` implementa la interfaz `NestMiddleware` de NestJS. Cuando una petición entra al sistema, el middleware captura el timestamp de inicio, el método HTTP y la URL. Luego, se suscribe al evento `finish` de la respuesta para capturar el código de estado y calcular el tiempo transcurrido. Finalmente, imprime toda la información en la consola del servidor usando `console.log()`. Este patrón no bloquea la ejecución y permite registrar incluso las respuestas con error.

**Cómo validar el middleware:**

1. **Iniciar el servidor en modo desarrollo:**
```bash
npm run start:dev
```

2. **Ejecutar peticiones de prueba:**
```powershell
# Prueba 1: GET a países
Invoke-RestMethod -Uri "http://localhost:3000/countries" -Method GET

# Prueba 2: GET a país específico
Invoke-RestMethod -Uri "http://localhost:3000/countries/COL" -Method GET

# Prueba 3: GET a planes de viaje
Invoke-RestMethod -Uri "http://localhost:3000/travel-plans" -Method GET

# Prueba 4: POST a planes de viaje
$body = @{
    countryCode = "ESP"
    title = "Viaje de prueba"
    startDate = "2026-07-01"
    endDate = "2026-07-10"
    notes = "Testing middleware"
} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/travel-plans" -Method POST -Body $body -ContentType "application/json"

# Prueba 5: DELETE sin token (debe generar 401)
Invoke-RestMethod -Uri "http://localhost:3000/countries/ESP" -Method DELETE
```

3. **Verificar los logs:**
Revisar la consola del servidor donde ejecutaste `npm run start:dev`. Deberías ver una línea de log por cada petición realizada, mostrando el método, ruta, código de estado y tiempo de procesamiento.

**Salida esperada en consola:**
```
[2025-11-21T15:35:46.786Z] GET /countries 200 28ms
[2025-11-21T15:35:47.310Z] GET /countries/COL 200 9ms
[2025-11-21T15:35:47.858Z] GET /travel-plans 200 5ms
[2025-11-21T15:36:09.719Z] POST /travel-plans 404 21297ms
[2025-11-21T15:36:10.286Z] DELETE /countries/ESP 401 4ms
[2025-11-21T15:40:23.524Z] GET /countries 304 8ms
[2025-11-21T15:40:25.594Z] GET /travel-plans 304 6ms
[2025-11-21T15:42:42.456Z] GET /countries 304 38ms
[2025-11-21T15:48:17.390Z] GET /countries 200 9ms
[2025-11-21T15:48:18.223Z] GET /countries/COL 200 9ms
[2025-11-21T15:48:19.073Z] GET /travel-plans 200 5ms
[2025-11-21T15:48:41.073Z] POST /travel-plans 404 21165ms
[2025-11-21T15:48:41.966Z] DELETE /countries/ESP 401 3ms
```

---

## Cómo ejecutar el proyecto

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/davmora04/preparcial2-web.git
cd preparcial2-web

# Instalar dependencias
npm install
```

### Base de datos

SQLite se inicializa automáticamente al ejecutar la aplicación (`database.sqlite` en raíz). TypeORM con `synchronize: true` crea las tablas según las entidades.

### Comando para correr la API

```bash
# Modo desarrollo (recomendado - hot reload)
npm run start:dev

# Modo producción
npm run build
npm run start
```

**Servidor activo en:** `http://localhost:3000`

---

## Documentación de endpoints

### Módulo Countries

#### **GET** `/countries`
Lista todos los países en caché local.

**Respuesta (200):**
```json
[
  {
    "code": "COL",
    "name": "Colombia",
    "region": "Americas",
    "subregion": "South America",
    "capital": "Bogotá",
    "population": 50882884,
    "flag": "https://flagcdn.com/co.svg"
  }
]
```

---

#### **GET** `/countries/:code`
Consulta país por código alpha-3 (COL, USA, JPN).

**Lógica de caché:**
1. Busca en BD local
2. Si no existe → consulta RestCountries API → guarda en caché
3. Retorna datos

**Respuesta (200):**
```json
{
  "code": "USA",
  "name": "United States of America",
  "region": "Americas",
  "subregion": "North America",
  "capital": "Washington, D.C.",
  "population": 329484123,
  "flag": "https://flagcdn.com/us.svg"
}
```

---

### Módulo TravelPlans

#### **POST** `/travel-plans`
Crea plan de viaje. Valida: país existente, `endDate > startDate`, campos obligatorios.

**Body:**
```json
{
  "countryCode": "COL",
  "title": "Vacaciones en Cartagena",
  "startDate": "2025-12-20",
  "endDate": "2025-12-27",
  "notes": "Visitar playas y centro histórico"
}
```

**Respuesta (201):**
```json
{
  "id": 1,
  "countryCode": "COL",
  "title": "Vacaciones en Cartagena",
  "startDate": "2025-12-20T00:00:00.000Z",
  "endDate": "2025-12-27T00:00:00.000Z",
  "notes": "Visitar playas y centro histórico"
}
```

---

#### **GET** `/travel-plans`
Lista todos los planes.

#### **GET** `/travel-plans/:id`
Obtiene plan específico por ID.

---

#### **PUT** `/travel-plans/:id`
Actualiza plan existente (mismas validaciones que POST).

#### **DELETE** `/travel-plans/:id`
Elimina plan por ID. Retorna 204 si exitoso, 404 si no existe.

---

## Provider externo

### RestCountriesProvider

Abstrae la comunicación con RestCountries API mediante patrón Provider (inyección de dependencias).

**Flujo:**
1. Cliente solicita país
2. CountriesService busca en caché (BD)
3. Si no existe → RestCountriesProvider consulta API externa
4. Guarda resultado en BD
5. Retorna datos al cliente

**Endpoint consumido:**
```
GET https://restcountries.com/v2/alpha/{code}?fields=alpha3Code,name,region,subregion,capital,population,flag
```

**Mapeo de campos:**

| RestCountries API | Entity (BD) |
|------------------|-------------|
| `alpha3Code` | `code` |
| `name` | `name` |
| `region` | `region` |
| `subregion` | `subregion` |
| `capital` | `capital` |
| `population` | `population` |
| `flag` | `flag` |

**Ventajas:** Abstracción HTTP, optimización ancho de banda, facilita testing, manejo centralizado de errores.

---

## Modelo de datos

### Entidades

**Country** (caché de países)

| Campo | Tipo | Restricciones |
|-------|------|---------------|
| `code` | VARCHAR(3) | PRIMARY KEY |
| `name` | VARCHAR | NOT NULL |
| `region` | VARCHAR | NOT NULL |
| `subregion` | VARCHAR | NOT NULL |
| `capital` | VARCHAR | NOT NULL |
| `population` | BIGINT | NOT NULL |
| `flag` | VARCHAR | NOT NULL |
| `createdAt` / `updatedAt` | DATETIME | AUTO |

**TravelPlan** (planes de viaje)

| Campo | Tipo | Restricciones |
|-------|------|---------------|
| `id` | INTEGER | PRIMARY KEY, AUTO |
| `countryCode` | VARCHAR(3) | FK → Country.code |
| `title` | VARCHAR | NOT NULL |
| `startDate` | DATE | NOT NULL |
| `endDate` | DATE | NOT NULL |
| `notes` | TEXT | NULLABLE |
| `createdAt` | DATETIME | AUTO |

**Relación:** `TravelPlan.countryCode` → `Country.code` (N:1)

---

## Pruebas funcionales

### Escenarios validados

**1. Consultar país NO cacheado:**
- Primera consulta `GET /countries/JPN` → ~800ms (API externa + guardado)
- Segunda consulta → 30ms (caché local)


**2. Crear plan con país cacheado:**
- Sistema verifica país en caché (sin consulta API)
- Valida `endDate > startDate`
- Retorna 201 Created con ID asignado

**3. Crear plan con país NO cacheado:**
- Sistema consulta automáticamente RestCountries
- Guarda país en caché
- Crea plan de viaje
- País queda disponible para futuras consultas rápidas

**4. Validaciones:**
- Fechas inválidas → 400 Bad Request
- País inexistente → 404 Not Found
- CRUD completo (POST, GET, PUT, DELETE) operativo

---

### Resultados de pruebas

**Estado del sistema:**

| Métrica | Resultado |
|---------|-----------|
| Países en caché | 7 (COL, FRA, ESP, KEN, USA, JPN, NOR) |
| Planes creados | 2 (Japón, Noruega) |
| Latencia API externa | 800ms |
| Latencia caché local | 30ms |


**Conclusiones:**

✅ Integración RestCountries funcional  
✅ CRUD completo para TravelPlans  
✅ Validaciones implementadas (fechas, países, DTOs)  
✅ Relación entre módulos correcta

---

## Tecnologías

- **NestJS** v10+ - Framework backend
- **TypeORM** v0.3+ - ORM
- **SQLite** v5+ - BD embebida
- **class-validator/transformer** - Validación DTOs
- **@nestjs/axios** - Cliente HTTP
- **TypeScript** v5+

---
