# API REST para Planificación de Viajes con NestJS

## Descripción General

Este proyecto implementa una API REST modular desarrollada con NestJS que permite gestionar información de países y planes de viaje. La aplicación integra datos de la API externa RestCountries, implementando un sistema de caché local mediante SQLite para optimizar el rendimiento y reducir la dependencia de servicios externos.

### Arquitectura del Sistema

El sistema está estructurado en dos módulos principales:

- **CountriesModule**: Gestiona la información de países obtenida desde RestCountries y almacenada localmente.
- **TravelPlansModule**: Permite crear, consultar, actualizar y eliminar planes de viaje asociados a países específicos.

La arquitectura implementa el patrón de diseño Provider para abstraer la comunicación con servicios externos, siguiendo los principios SOLID y las mejores prácticas de desarrollo con NestJS.

---

## Tecnologías Utilizadas

- **NestJS**: Framework de Node.js para aplicaciones escalables del lado del servidor
- **TypeORM**: ORM para gestión de base de datos con soporte TypeScript
- **SQLite**: Base de datos relacional ligera para almacenamiento local
- **class-validator**: Validación declarativa de DTOs
- **class-transformer**: Transformación de objetos planos a instancias de clase
- **Axios**: Cliente HTTP para consumo de APIs externas
- **TypeScript**: Lenguaje tipado para desarrollo robusto

---

## Requisitos Previos

- Node.js (v18 o superior)
- npm o yarn
- SQLite (incluido en las dependencias)

---

## Instalación y Configuración

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd preparcial2-web
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configuración de la base de datos

La base de datos SQLite se crea automáticamente al iniciar la aplicación. No requiere configuración adicional.

**Archivo generado**: `database.sqlite` (raíz del proyecto)

**Configuración en `app.module.ts`**:
```typescript
TypeOrmModule.forRoot({
  type: 'sqlite',
  database: 'database.sqlite',
  synchronize: true,
  autoLoadEntities: true,
})
```

### 4. Ejecutar la aplicación

**Modo desarrollo (con hot-reload)**:
```bash
npm run start:dev
```

**Modo producción**:
```bash
npm run build
npm run start
```

La API estará disponible en: `http://localhost:3000`

---

## Estructura del Proyecto

```
src/
├── app.module.ts                    # Módulo principal de la aplicación
├── main.ts                          # Punto de entrada de la aplicación
├── countries/
│   ├── countries.module.ts          # Módulo de países
│   ├── countries.service.ts         # Lógica de negocio de países
│   ├── countries.controller.ts      # Controlador REST de países
│   ├── countries.entity.ts          # Entidad/modelo de país
│   └── restcountries.provider.ts    # Provider para API externa
└── travel-plans/
    ├── travel-plans.module.ts       # Módulo de planes de viaje
    ├── travel-plans.service.ts      # Lógica de negocio de planes
    ├── travel-plans.controller.ts   # Controlador REST de planes
    ├── travel-plan.entity.ts        # Entidad/modelo de plan de viaje
    └── dto/
        └── create-travel-plan.dto.ts # DTO para validación de entrada
```

---

## Modelo de Datos

### Entidad Country

Representa la información de un país almacenada en la base de datos local.

| Campo       | Tipo   | Descripción                              |
|-------------|--------|------------------------------------------|
| `code`      | string | Código ISO alpha-3 del país (PK)         |
| `name`      | string | Nombre oficial del país                  |
| `region`    | string | Región geográfica (e.g., "Americas")     |
| `subregion` | string | Subregión (e.g., "South America")        |
| `capital`   | string | Ciudad capital                           |
| `population`| number | Población total                          |
| `flag`      | string | URL de la bandera del país               |
| `createdAt` | Date   | Fecha de creación del registro           |
| `updatedAt` | Date   | Fecha de última actualización            |

### Entidad TravelPlan

Representa un plan de viaje asociado a un país específico.

| Campo        | Tipo   | Descripción                              |
|--------------|--------|------------------------------------------|
| `id`         | number | Identificador único autogenerado (PK)    |
| `countryCode`| string | Código alpha-3 del país destino (FK)     |
| `title`      | string | Título o nombre del plan de viaje        |
| `startDate`  | Date   | Fecha de inicio del viaje                |
| `endDate`    | Date   | Fecha de finalización del viaje          |
| `notes`      | string | Notas o comentarios opcionales           |
| `createdAt`  | Date   | Fecha de creación del registro           |
| `country`    | Country| Relación ManyToOne con Country           |

**Relación**: Un `TravelPlan` está asociado a un `Country` mediante el campo `countryCode` (relación N:1).

---

## Documentación de Endpoints

### Módulo de Países (Countries)

#### `GET /countries`
Obtiene la lista de todos los países almacenados en la base de datos local.

**Respuesta exitosa (200)**:
```json
[
  {
    "code": "COL",
    "name": "Colombia",
    "region": "Americas",
    "subregion": "South America",
    "capital": "Bogotá",
    "population": 50882884,
    "flag": "https://flagcdn.com/co.svg",
    "createdAt": "2025-11-20T03:50:16.000Z",
    "updatedAt": "2025-11-20T03:50:16.000Z"
  }
]
```

#### `GET /countries/:code`
Consulta un país específico por su código alpha-3. Implementa lógica de caché:
1. Busca primero en la base de datos local
2. Si no existe, consulta la API de RestCountries
3. Almacena el resultado en la base de datos
4. Retorna el país

**Parámetros**:
- `code`: Código ISO alpha-3 del país (e.g., "COL", "USA", "FRA")

**Ejemplo de uso**:
```bash
GET http://localhost:3000/countries/USA
```

**Respuesta exitosa (200)**:
```json
{
  "code": "USA",
  "name": "United States of America",
  "region": "Americas",
  "subregion": "North America",
  "capital": "Washington, D.C.",
  "population": 329484123,
  "flag": "https://flagcdn.com/us.svg",
  "createdAt": "2025-11-20T04:15:30.000Z",
  "updatedAt": "2025-11-20T04:15:30.000Z"
}
```

**Respuesta de error (404)**:
```json
{
  "message": "Country XYZ not found in RestCountries API",
  "error": "Not Found",
  "statusCode": 404
}
```

---

### Módulo de Planes de Viaje (TravelPlans)

#### `POST /travel-plans`
Crea un nuevo plan de viaje. Valida que el país destino exista (consultando el módulo de países) antes de crear el registro.

**Body (JSON)**:
```json
{
  "countryCode": "COL",
  "title": "Vacaciones en Cartagena",
  "startDate": "2025-12-20",
  "endDate": "2025-12-27",
  "notes": "Visitar playas y centro histórico"
}
```

**Validaciones aplicadas**:
- `countryCode`: String de exactamente 3 caracteres
- `title`: String no vacío
- `startDate`: Formato ISO 8601 de fecha
- `endDate`: Formato ISO 8601, debe ser posterior a startDate
- `notes`: String opcional

**Respuesta exitosa (201)**:
```json
{
  "id": 1,
  "countryCode": "COL",
  "title": "Vacaciones en Cartagena",
  "startDate": "2025-12-20T00:00:00.000Z",
  "endDate": "2025-12-27T00:00:00.000Z",
  "notes": "Visitar playas y centro histórico",
  "createdAt": "2025-11-20T04:20:15.000Z"
}
```

**Respuesta de error (400)**:
```json
{
  "message": ["End date must be after start date"],
  "error": "Bad Request",
  "statusCode": 400
}
```

#### `GET /travel-plans`
Obtiene todos los planes de viaje registrados.

**Respuesta exitosa (200)**:
```json
[
  {
    "id": 1,
    "countryCode": "COL",
    "title": "Vacaciones en Cartagena",
    "startDate": "2025-12-20T00:00:00.000Z",
    "endDate": "2025-12-27T00:00:00.000Z",
    "notes": "Visitar playas y centro histórico",
    "createdAt": "2025-11-20T04:20:15.000Z"
  }
]
```

#### `GET /travel-plans/:id`
Obtiene un plan de viaje específico por su identificador.

**Parámetros**:
- `id`: Identificador numérico del plan

**Ejemplo**:
```bash
GET http://localhost:3000/travel-plans/1
```

**Respuesta exitosa (200)**:
```json
{
  "id": 1,
  "countryCode": "COL",
  "title": "Vacaciones en Cartagena",
  "startDate": "2025-12-20T00:00:00.000Z",
  "endDate": "2025-12-27T00:00:00.000Z",
  "notes": "Visitar playas y centro histórico",
  "createdAt": "2025-11-20T04:20:15.000Z"
}
```

**Respuesta de error (404)**:
```json
{
  "message": "Travel plan 99 not found",
  "error": "Not Found",
  "statusCode": 404
}
```

#### `PUT /travel-plans/:id`
Actualiza un plan de viaje existente.

**Parámetros**:
- `id`: Identificador del plan a actualizar

**Body (JSON)**:
```json
{
  "countryCode": "FRA",
  "title": "Viaje a París actualizado",
  "startDate": "2026-01-10",
  "endDate": "2026-01-20",
  "notes": "Torre Eiffel y Louvre"
}
```

**Respuesta exitosa (200)**:
```json
{
  "id": 1,
  "countryCode": "FRA",
  "title": "Viaje a París actualizado",
  "startDate": "2026-01-10T00:00:00.000Z",
  "endDate": "2026-01-20T00:00:00.000Z",
  "notes": "Torre Eiffel y Louvre",
  "createdAt": "2025-11-20T04:20:15.000Z"
}
```

#### `DELETE /travel-plans/:id`
Elimina un plan de viaje específico.

**Parámetros**:
- `id`: Identificador del plan a eliminar

**Respuesta exitosa (204 No Content)**:
```
(sin contenido)
```

**Respuesta de error (404)**:
```json
{
  "message": "Travel plan 99 not found",
  "error": "Not Found",
  "statusCode": 404
}
```

---

## Provider Externo: RestCountries

### Implementación

El sistema utiliza un **Provider** especializado (`RestCountriesProvider`) que encapsula la lógica de comunicación con la API externa de RestCountries, siguiendo el principio de inversión de dependencias.

**Características**:
- Abstracción del servicio HTTP mediante `HttpService` de `@nestjs/axios`
- Limitación de campos solicitados para optimizar ancho de banda
- Manejo de errores y respuestas nulas
- Transformación de datos al formato del modelo interno

### Flujo de Consulta

```
1. Cliente solicita país → GET /countries/:code
2. CountriesService verifica caché local (BD SQLite)
3. Si no existe → RestCountriesProvider consulta API externa
4. URL: https://restcountries.com/v2/alpha/{code}?fields=alpha3Code,name,region,subregion,capital,population,flag
5. Provider extrae campos relevantes
6. CountriesService guarda en BD local
7. Respuesta al cliente
```

### Endpoint de RestCountries utilizado

```
GET https://restcountries.com/v2/alpha/{code}?fields=alpha3Code,name,region,subregion,capital,population,flag
```

**Parámetros**:
- `code`: Código alpha-3 del país
- `fields`: Lista de campos específicos a retornar (optimización)

**Ejemplo de respuesta de RestCountries**:
```json
{
  "alpha3Code": "COL",
  "name": "Colombia",
  "region": "Americas",
  "subregion": "South America",
  "capital": "Bogotá",
  "population": 50882884,
  "flag": "https://flagcdn.com/co.svg"
}
```

### Mapeo de Datos

El provider transforma la respuesta de RestCountries al formato de la entidad `Country`:

| Campo RestCountries | Campo Entity | Transformación |
|---------------------|--------------|----------------|
| `alpha3Code`        | `code`       | Directo        |
| `name`              | `name`       | Directo        |
| `region`            | `region`     | Directo        |
| `subregion`         | `subregion`  | Directo        |
| `capital`           | `capital`    | Directo        |
| `population`        | `population` | Directo        |
| `flag`              | `flag`       | Directo        |

---

## Pruebas Básicas Sugeridas

### 1. Consultar un país NO cacheado

**Objetivo**: Verificar que el sistema consulta la API externa y almacena el resultado.

```bash
# PowerShell
Invoke-RestMethod -Uri "http://localhost:3000/countries/JPN" -Method GET

# Navegador
http://localhost:3000/countries/JPN
```

**Resultado esperado**: 
- Primera consulta: ~500-1000ms (consulta API externa)
- País guardado en `database.sqlite`
- Respuesta con datos completos de Japón

### 2. Consultar un país YA cacheado

**Objetivo**: Verificar que el sistema retorna datos desde la base de datos local.

```bash
# Repetir la misma consulta
Invoke-RestMethod -Uri "http://localhost:3000/countries/JPN" -Method GET
```

**Resultado esperado**:
- Segunda consulta: <50ms (consulta local)
- Mismos datos sin llamar a API externa
- Verificar timestamps `createdAt` y `updatedAt` iguales

### 3. Crear un plan de viaje con país cacheado

**Objetivo**: Verificar la integración entre módulos y validaciones.

```powershell
$body = @{
    countryCode = "JPN"
    title = "Viaje cultural a Japón"
    startDate = "2026-03-15"
    endDate = "2026-03-25"
    notes = "Tokio, Kioto y Osaka"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/travel-plans" -Method POST -Body $body -ContentType "application/json"
```

**Resultado esperado**:
- Plan creado exitosamente (status 201)
- `countryCode` validado contra países cacheados
- Fechas validadas (endDate > startDate)
- Registro guardado en tabla `travel_plan`

### 4. Crear un plan con país NO cacheado

**Objetivo**: Verificar que el sistema obtiene el país automáticamente.

```powershell
$body = @{
    countryCode = "NOR"
    title = "Aventura en Noruega"
    startDate = "2026-06-10"
    endDate = "2026-06-20"
    notes = "Fiordos y auroras boreales"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/travel-plans" -Method POST -Body $body -ContentType "application/json"
```

**Resultado esperado**:
- Sistema consulta NOR en RestCountries automáticamente
- Guarda país en caché
- Crea el plan de viaje
- Respuesta exitosa

### 5. Validar restricciones de fechas

**Objetivo**: Probar validaciones de negocio.

```powershell
$body = @{
    countryCode = "USA"
    title = "Plan inválido"
    startDate = "2026-12-31"
    endDate = "2026-01-01"  # Fecha fin anterior al inicio
    notes = "Esto debe fallar"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/travel-plans" -Method POST -Body $body -ContentType "application/json"
```

**Resultado esperado**:
- Error 400 Bad Request
- Mensaje: "End date must be after start date"

### 6. Actualizar y eliminar un plan

```powershell
# Actualizar
$body = @{
    countryCode = "USA"
    title = "Viaje actualizado"
    startDate = "2026-07-01"
    endDate = "2026-07-15"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/travel-plans/1" -Method PUT -Body $body -ContentType "application/json"

# Eliminar
Invoke-RestMethod -Uri "http://localhost:3000/travel-plans/1" -Method DELETE
```

---

## Validaciones Implementadas

### A nivel de DTO (CreateTravelPlanDto)

- `@IsString()`: Valida tipo string
- `@Length(3, 3)`: Código de país exactamente 3 caracteres
- `@IsNotEmpty()`: Campos obligatorios no vacíos
- `@IsDateString()`: Formato válido de fecha ISO 8601
- `@IsOptional()`: Campos opcionales

### A nivel de lógica de negocio

- Validación de fechas: `endDate` debe ser posterior a `startDate`
- Existencia de país: Verifica que el país exista antes de crear plan
- Existencia de entidad: Valida que el recurso exista en operaciones UPDATE/DELETE

### Validación global

Configurada en `main.ts` mediante `ValidationPipe`:
```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,           // Remueve propiedades no definidas en DTO
    forbidNonWhitelisted: true, // Rechaza propiedades no permitidas
    transform: true,            // Transforma tipos automáticamente
  }),
);
```

---

## Patrones de Diseño Aplicados

### 1. Módulos (Module Pattern)
Separación de responsabilidades en módulos cohesivos e independientes.

### 2. Provider Pattern
Abstracción de servicios externos mediante providers inyectables.

### 3. Repository Pattern
TypeORM implementa el patrón repositorio para acceso a datos.

### 4. DTO Pattern
Objetos de transferencia de datos con validación declarativa.

### 5. Dependency Injection
Inyección de dependencias mediante el contenedor IoC de NestJS.

---

## Decisiones de Diseño

### 1. SQLite como base de datos
**Justificación**: Simplicidad de configuración, no requiere servidor externo, ideal para desarrollo y prototipos.

### 2. Código alpha-3 como clave primaria
**Justificación**: Identificador único internacional estándar, facilita búsquedas y referencias.

### 3. Sistema de caché automático
**Justificación**: Reduce latencia, minimiza llamadas a API externa, mejora experiencia de usuario.

### 4. Validación en múltiples capas
**Justificación**: Seguridad y consistencia de datos garantizadas desde la entrada hasta la persistencia.

### 5. Limitación de campos en API externa
**Justificación**: Optimización de ancho de banda, solo se solicitan campos necesarios.

---

## Mejoras Futuras

- Implementar autenticación y autorización (JWT)
- Agregar paginación en endpoints de listado
- Implementar caché con Redis para escalabilidad
- Agregar documentación Swagger/OpenAPI
- Implementar tests unitarios y de integración
- Agregar logging estructurado
- Implementar rate limiting
- Agregar relación completa país-planes en respuestas

---

## Autor

David - Preparcial 30% - Desarrollo Web con NestJS

---

## Licencia

Este proyecto es de uso académico exclusivamente.
