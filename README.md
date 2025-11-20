# API REST - Planificación de Viajes

## Descripción

Sistema modular NestJS para gestión de países y planes de viaje, con integración a RestCountries API y sistema de caché local SQLite.

**Módulos:**
- **CountriesModule**: Gestión de países con caché local (optimización de consultas)
- **TravelPlansModule**: CRUD completo de planes de viaje asociados a países por código alpha-3

**Objetivo:** API REST eficiente para consultar países y gestionar itinerarios, reduciendo latencia mediante caché inteligente (96% de reducción).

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
- Segunda consulta → ~30ms (caché local)
- **Mejora: 96% reducción latencia**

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
| Latencia API externa | ~800ms |
| Latencia caché local | ~30ms |
| Mejora rendimiento | 96% |

**Conclusiones:**

✅ Sistema de caché operativo (96% reducción latencia)  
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

**Preparcial 30% - Desarrollo Web - 2025**