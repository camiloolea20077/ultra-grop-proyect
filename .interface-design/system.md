# UltraHotel Interface Design System

## Direction & Feel

**Intent:** Professional pero acogedor - como un hotel boutique moderno. El usuario (agencia o viajero) debe sentir la misma atención al detalle que experimentaría en un hotel de lujo.

**Depth Strategy:** Superficies elevadas con sombras sutiles + bordes de baja opacidad. No hay bordes duros - todo flota suavemente.

## Color World

**Palette:**
- `--ink`: #1e293b (texto principal - azul-gris profundo)
- `--parchment`: #f8fafc (fondo principal - blanco hueso)
- `--mist`: #e2e8f0 (bordes sutiles)
- `--ocean`: #0ea5e9 (accent primario - azul cielo)
- `--gold`: #f59e0b (estrellas/destacados)
- `--emerald`: #10b981 (éxito/disponible)
- `--rose`: #f43f5e (error/inactivo)
- `--slate`: #64748b (texto secundario)

## Depth System

- **Card base:** shadow-sm (0 1px 2px rgba(0,0,0,0.05))
- **Card hover:** shadow-md (0 4px 6px rgba(0,0,0,0.1))
- **Elevated:** shadow-lg para modales
- **Bordes:** 1px solid rgba(148, 163, 184, 0.15)

## Spacing

- **Base unit:** 4px
- **Card padding:** 24px (6 units)
- **Section gap:** 32px (8 units)
- **Component gap:** 16px (4 units)

## Components Patterns

### Cards
- border-radius: 16px
- padding: 24px
- background: white
- border: 1px solid rgba(148, 163, 184, 0.15)
- shadow: 0 1px 3px rgba(0,0,0,0.05)

### Buttons Primary
- background: linear-gradient(135deg, #0ea5e9, #0284c7)
- border-radius: 12px
- padding: 12px 24px

### Buttons Secondary
- background: white
- border: 1px solid rgba(148, 163, 184, 0.3)
- border-radius: 12px

### Tables
- header: bg-slate-50
- row hover: bg-slate-50/50
- border-bottom: 1px solid rgba(148, 163, 184, 0.1)

### Form Inputs
- background: white
- border: 1px solid rgba(148, 163, 184, 0.25)
- border-radius: 10px
- focus: border-ocean-500 + ring

## Typography

- **Headlines:** font-weight: 700, letter-spacing: -0.02em
- **Body:** font-weight: 400, line-height: 1.6
- **Labels:** font-weight: 500, font-size: 14px
- **Data:** font-weight: 500

## Animation

- transition: all 0.2s ease
- hover scale: 1.02 para cards clickeables
- button press: scale(0.98)
