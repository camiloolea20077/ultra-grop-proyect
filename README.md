# UltraGroup – Sistema de Gestión y Reserva de Hoteles

Aplicación web desarrollada como prueba técnica para UltraGroup. Permite a agencias administrar hoteles, habitaciones y reservas, y a viajeros buscar y reservar habitaciones de forma intuitiva.

---

## Tabla de Contenidos

- [Demo y Acceso](#demo-y-acceso)
- [Instrucciones de Ejecución](#instrucciones-de-ejecución)
- [Arquitectura del Proyecto](#arquitectura-del-proyecto)
- [Decisiones Técnicas](#decisiones-técnicas)
- [Modelado de Dominio](#modelado-de-dominio)
- [Manejo de Estado](#manejo-de-estado)
- [Estructura de Carpetas](#estructura-de-carpetas)
- [Módulos Funcionales](#módulos-funcionales)
- [Validaciones](#validaciones)
- [Testing](#testing)
- [Escalabilidad](#escalabilidad)

---

## Demo y Acceso

| Perfil | URL |
|--------|-----|
| Viajero (búsqueda de hoteles) | `/traveler/search` |
| Administrador (gestión de hoteles) | `/admin/hotels` |

> La aplicación redirige automáticamente al módulo de viajero al abrir la raíz `/`.

---

## Instrucciones de Ejecución

### Prerrequisitos

| Herramienta | Versión mínima |
|-------------|----------------|
| Node.js     | 20.17.x        |
| npm         | 10.x           |
| Angular CLI | 20.x           |

### Instalación y arranque

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd ultra-group

# 2. Instalar dependencias
npm install

# 3. Levantar servidor de desarrollo
npm start
# → http://localhost:4200
```

### Comandos disponibles

```bash
# Desarrollo con live reload
npm start

# Build de producción (output en /dist)
npm run build

# Ejecutar tests unitarios
npm test

# Servidor SSR (requiere build previo)
npm run serve:ssr:ultra-group
```

> **Nota:** No se requiere configuración de variables de entorno. La aplicación utiliza datos mock locales, lo que permite ejecutarla sin backend.

---

## Arquitectura del Proyecto

Se adoptó una **arquitectura por capas** con separación explícita de responsabilidades:

```
UI (Components)
    ↕
Store (State Management – Angular Signals)
    ↕
Services (Business Logic + Mock API)
    ↕
Models (Domain Layer – Interfaces y DTOs)
```

### Principios aplicados

| Principio | Aplicación |
|-----------|-----------|
| **SRP** (Single Responsibility) | Cada clase tiene una única razón de cambio: servicios manejan I/O, stores manejan estado, componentes manejan presentación |
| **Separation of Concerns** | La lógica de negocio no reside en los componentes |
| **Composition over Inheritance** | Se usan standalone components e inyección de dependencias en lugar de jerarquías de clases |
| **DRY** | Validadores reutilizables en `shared/validators`, componentes compartidos en `shared/components` |

---

## Decisiones Técnicas

### Angular 20 con Standalone Components

**Por qué Angular:** El enunciado lo indica como framework preferido. Angular provee un ecosistema completo (router, forms, DI, SSR) sin dependencias adicionales, lo que reduce la superficie de riesgo y simplifica el mantenimiento en equipos grandes.

**Por qué Standalone Components:** Desde Angular 17, los standalone components son el estándar oficial. Eliminan la necesidad de NgModules, reducen el boilerplate y hacen el lazy loading más granular y explícito. Cada componente declara sus propias dependencias, facilitando el entendimiento aislado de cada pieza.

```typescript
// Cada componente es autosuficiente
@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ...],
})
export class HotelFormComponent {}
```

### Angular Signals como sistema de estado

**Por qué Signals y no NgRx:** NgRx es potente pero introduce una curva de aprendizaje significativa (actions, reducers, effects, selectors). Para una aplicación de este alcance, Angular Signals ofrecen:

- **Reactividad granular:** Solo se re-renderiza lo que realmente cambió.
- **Menos boilerplate:** No requiere actions ni reducers para operaciones simples.
- **Tipado nativo:** Los signals son genéricos por defecto (`signal<Hotel[]>([])`).
- **Integración con zoneless change detection:** Preparado para el futuro de Angular.

Los stores se implementaron como servicios `providedIn: 'root'`, exponiéndose como señales de solo lectura hacia los componentes:

```typescript
// Store expone solo lectura
readonly hotels = this._hotels.asReadonly();
readonly enabledHotels = computed(() => this._hotels().filter(h => h.enabled));
```

**Cuándo usar NgRx en lugar de Signals:** Si la aplicación creciera a más de 10 features con estado compartido complejo, flujos asincrónicos encadenados o necesidad de time-travel debugging, NgRx o NgRx Signal Store sería la evolución natural.

### PrimeNG como librería de UI

**Por qué PrimeNG:** Ofrece un conjunto completo de componentes enterprise-ready (tablas con paginación/ordenamiento, diálogos, formularios, carruseles, notificaciones toast) que permiten construir interfaces profesionales sin implementar componentes desde cero. Su versión 20 es compatible con Angular 20 y soporta temas configurables via `provideAnimationsAsync`.

### Reactive Forms sobre Template-Driven Forms

Los formularios de creación/edición de hoteles, habitaciones y reservas son complejos (validaciones cruzadas, campos dinámicos, grupos anidados). Reactive Forms permiten:

- Definir la estructura del formulario en TypeScript (testeable unitariamente).
- Aplicar validadores personalizados de forma composable.
- Acceder al estado del formulario de forma programática sin depender del DOM.

### Mock de API con RxJS Observable + delay

En lugar de un JSON Server externo, los servicios simulan latencia de red mediante operadores RxJS:

```typescript
getAll(): Observable<Hotel[]> {
  return of(this.hotels).pipe(delay(400));
}
```

Esto permite que los estados de carga (`loading`) sean reales y no artificiales, y facilita la futura sustitución por llamadas HTTP reales cambiando únicamente la capa de servicios.

### TypeScript en modo estricto

Se habilitó `strict: true` en `tsconfig.json`, que activa:
- `noImplicitAny`
- `strictNullChecks`
- `noImplicitReturns`
- `noPropertyAccessFromIndexSignature`

Esto garantiza que los errores de tipado se detecten en tiempo de compilación y no en producción.

### Server-Side Rendering (SSR) con Angular Universal

Se configuró SSR mediante `@angular/ssr` con Express. Aunque no es estrictamente necesario para esta prueba, demuestra la capacidad de preparar la aplicación para entornos donde el SEO y el tiempo de primera pintura (FCP) son críticos, como portales de reservas públicos.

---

## Modelado de Dominio

El dominio se modela en `src/app/core/models/` con interfaces TypeScript e interfaces de transferencia de datos (DTOs):

```
Hotel
  └── id, name, description, city, address, stars, imageUrl, enabled, createdAt

Room
  └── id, hotelId, type (RoomType), baseCost, taxes, location (RoomLocation),
      capacity, enabled, amenities[]

Guest
  └── fullName, birthDate, gender (Gender), documentType (DocumentType),
      documentNumber, email, phone

EmergencyContact
  └── fullName, phone, relationship

Reservation
  └── id, hotelId, hotelName, roomId, roomType, checkIn, checkOut,
      guest (Guest), emergencyContact (EmergencyContact), totalCost,
      status (ReservationStatus), createdAt
```

### DTOs para operaciones de escritura

Se usan tipos derivados para separar el modelo completo del payload de creación/actualización:

```typescript
export type CreateHotelDto = Omit<Hotel, 'id' | 'createdAt' | 'enabled'>;
export type UpdateHotelDto = Partial<CreateHotelDto>;
```

Esto asegura que los IDs generados por el servidor nunca puedan ser enviados por el cliente accidentalmente.

### Enums como union types

Se prefirieron union types literales sobre enums de TypeScript para los valores de catálogo:

```typescript
export type RoomType = 'single' | 'double' | 'suite' | 'deluxe' | 'family';
```

Los union types son más ergonómicos, no generan código JavaScript adicional en tiempo de compilación y son directamente serializables como strings JSON.

---

## Manejo de Estado

Cada dominio tiene su propio Store, siguiendo el patrón de **estado encapsulado**:

| Store | Responsabilidad |
|-------|----------------|
| `HotelStore` | Lista de hoteles, hotel seleccionado, estado de carga/error |
| `RoomStore` | Habitaciones por hotel, habitación seleccionada, disponibilidad |
| `ReservationStore` | Reservas, última reserva creada, flujo de confirmación |
| `SearchStore` | Criterios de búsqueda y contexto de navegación entre vistas |

### Flujo de datos

```
Componente → llama método del Store
  → Store llama al Service (Observable)
  → Store actualiza señal interna
  → Componente re-renderiza automáticamente (computed/effect)
```

Los componentes nunca mutan el estado directamente. Solo pueden llamar métodos del Store, y solo leen a través de señales de solo lectura o signals computadas.

---

## Estructura de Carpetas

```
src/
└── app/
    ├── core/                      # Núcleo de la aplicación
    │   ├── models/                # Interfaces de dominio y DTOs
    │   │   ├── hotel.model.ts
    │   │   ├── room.model.ts
    │   │   ├── guest.model.ts
    │   │   ├── reservation.model.ts
    │   │   ├── search.model.ts
    │   │   └── index.ts           # Barrel export
    │   ├── services/              # Capa de acceso a datos (mock)
    │   │   ├── hotel.service.ts
    │   │   ├── room.service.ts
    │   │   ├── reservation.service.ts
    │   │   └── notification.service.ts
    │   └── store/                 # Estado global con Angular Signals
    │       ├── hotel.store.ts
    │       ├── room.store.ts
    │       ├── reservation.store.ts
    │       └── search.store.ts
    │
    ├── features/                  # Módulos funcionales (lazy-loaded)
    │   ├── admin/                 # Perfil agencia
    │   │   ├── admin-layout/
    │   │   ├── hotels/            # hotel-list + hotel-form
    │   │   ├── rooms/             # room-list + room-form
    │   │   └── reservations/      # reservation-list
    │   └── traveler/              # Perfil viajero
    │       ├── traveler-layout/
    │       ├── hotel-search/
    │       ├── hotel-detail/
    │       └── booking/           # booking-form + booking-confirmation
    │
    ├── shared/                    # Recursos reutilizables
    │   ├── components/
    │   │   ├── page-header/
    │   │   └── status-badge/
    │   └── validators/
    │       └── custom.validators.ts
    │
    └── mocks/                     # Datos de prueba
        └── mock-data.ts
```

---

## Módulos Funcionales

### Módulo Admin (`/admin`)

**Gestión de Hoteles**
- Listado con tabla paginada, búsqueda y filtros.
- Crear y editar hoteles mediante formulario en diálogo modal.
- Habilitar/deshabilitar un hotel con actualización optimista del estado.

**Gestión de Habitaciones**
- Listado de habitaciones asociadas a un hotel específico.
- Formulario con campos: tipo, costo base, impuestos, ubicación, capacidad y amenidades.
- Habilitar/deshabilitar disponibilidad.

**Gestión de Reservas**
- Listado de todas las reservas con estado, fechas y costo total.
- Vista de detalle con información completa del huésped y contacto de emergencia.

### Módulo Viajero (`/traveler`)

**Búsqueda de Hoteles**
- Filtros: ciudad (obligatorio), fecha de entrada (obligatorio), fecha de salida (opcional).
- Resultados en carrusel responsivo con imagen, estrellas y ciudad.

**Detalle de Hotel**
- Información del hotel con habitaciones disponibles.
- Tarjetas de habitación con costo, tipo, ubicación y capacidad.
- Botón de reserva que transfiere el contexto al formulario.

**Formulario de Reserva**
- Datos del huésped: nombre, fecha de nacimiento, género, tipo y número de documento, email, teléfono.
- Contacto de emergencia: nombre, teléfono, parentesco.
- Resumen de la reserva con cálculo de noches y costo total.

**Confirmación**
- Pantalla de confirmación con notificación toast de éxito.
- Resumen completo de la reserva creada.

---

## Validaciones

Se implementó una clase `CustomValidators` con validadores reutilizables:

| Validador | Descripción |
|-----------|-------------|
| `minimumAge(n)` | Verifica que el huésped tenga al menos `n` años |
| `checkOutAfterCheckIn(field)` | Fecha de salida debe ser posterior a la de entrada |
| `onlyLetters()` | Acepta letras, espacios y caracteres con tilde |
| `colombianPhone()` | Valida formato `+57 3XXXXXXXXX` |
| `notPastDate()` | La fecha no puede ser anterior a hoy |

Todos los formularios usan Reactive Forms con mensajes de error contextualizados y activación en estado `touched`.

---

## Testing

```bash
npm test
```

### Cobertura actual

| Archivo | Tests | Qué cubre |
|---------|-------|-----------|
| `hotel.service.spec.ts` | 36 | CRUD completo, filtros, toggle de estado, manejo de errores |
| `reservation.service.spec.ts` | 12 | Creación de reservas, cálculo de costos, listado |
| `custom.validators.spec.ts` | 10 | Todos los validadores personalizados |
| `app.spec.ts` | 1 | Bootstrapping de la aplicación |

### Criterio de selección de tests

Se priorizaron tests en la **capa de servicios** porque:
1. Contienen la lógica de negocio más crítica (cálculo de costos, filtrado de disponibilidad).
2. Son independientes del DOM, lo que los hace más rápidos y estables.
3. Tienen el mayor retorno sobre inversión: un bug en el servicio afecta a todos los componentes que lo consumen.

---

## Escalabilidad

### Escalabilidad técnica

| Aspecto | Estrategia actual | Evolución futura |
|---------|------------------|-----------------|
| **API** | Mock con Observable | Reemplazar `of(data).pipe(delay())` por `HttpClient` en los servicios sin tocar stores ni componentes |
| **Autenticación** | Sin auth | Agregar `AuthGuard` en rutas + interceptor HTTP para JWT |
| **Estado** | Angular Signals | Migrar a NgRx Signal Store si el estado compartido crece en complejidad |
| **Estilos** | PrimeNG + SCSS | Design tokens en variables CSS para theming multi-marca |
| **Internacionalización** | Español hardcodeado | Integrar `@angular/localize` con archivos de traducción por locale |
| **Testing** | Servicios y validadores | Añadir tests de componentes con `TestBed` + Cypress para e2e |

### Escalabilidad de equipo

La arquitectura por features (`admin/`, `traveler/`) permite que diferentes equipos trabajen en paralelo sin conflictos. Cada feature es autocontenida: sus componentes, rutas y lógica de presentación están encapsulados en su carpeta.

La capa `core/` es responsabilidad del equipo de plataforma (modelos, servicios, stores), mientras que la capa `features/` es responsabilidad de los equipos de producto.

### Preparación para producción

- **Lazy loading** en todas las rutas: el bundle inicial es mínimo.
- **SSR configurado**: mejora el FCP y permite indexación por buscadores.
- **Presupuestos de bundle** configurados en `angular.json` (500 kB inicial, 1 MB máximo).
- **TypeScript strict**: elimina una clase entera de bugs en tiempo de compilación.
- **`finalize()` en todos los Observables**: garantiza que `loading` vuelva a `false` incluso ante errores.

### Siguiente paso recomendado para producción

1. Implementar un backend REST (NestJS recomendado por su alineación con Angular en tipado y decoradores).
2. Agregar `HttpClient` con interceptor de autenticación.
3. Implementar guards por rol (`admin` vs `traveler`).
4. Configurar un pipeline CI/CD (GitHub Actions: lint → test → build → deploy a Azure Static Web Apps).
