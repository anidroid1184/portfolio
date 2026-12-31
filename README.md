# Portafolio de Juan Sebastián Valencia Londoño

Portafolio personal presentado como una placa de circuito en 3D. Cada componente es un proyecto y funciona: el horno sigue un lazo PID, el carro esquiva obstáculos y los ocho LED muestran un byte que se puede cambiar.

**En línea:** https://anidroid1184.github.io/portfolio/

- La cámara recorre la placa al bajar por la página. También se puede tocar un componente para ir a su proyecto.
- El monitor serial controla la placa: `led off`, `temp 180`, `byte 0xA5`, `play 3`. Escribe `help` para ver todas las órdenes.
- Español e inglés.
- Respeta la preferencia de movimiento reducido y sigue siendo legible si el navegador no tiene WebGL.

## Desarrollo

Necesita Node 22.

```bash
npm ci
npm start      # http://localhost:4200
npm test       # pruebas con Vitest
npm run build  # queda en dist/
```

Cada push a `main` publica la página con GitHub Actions.

## Dónde está cada cosa

| Ruta                            | Contenido                                              |
| ------------------------------- | ------------------------------------------------------ |
| `src/app/content/projects.ts`   | Proyectos, textos y enlaces en los dos idiomas         |
| `src/app/content/profile.ts`    | Perfil, experiencia, contacto y textos de la interfaz  |
| `src/app/board/stops.ts`        | Paradas de la cámara, en el orden de la página         |
| `src/app/board/sim.ts`          | Simulaciones: PID, carro, tueste y operaciones de byte |
| `src/app/board/scene/parts.ts`  | Modelos 3D de cada componente                          |
| `src/app/board/scene/layout.ts` | Pistas entre los componentes y el chip central         |
| `src/app/monitor/`              | Monitor serial y sus órdenes                           |

## Agregar un proyecto

- **A la lista "Más proyectos":** agrega un elemento a `BOM` en `projects.ts`.
- **Con su propio componente:** agrega el proyecto a `GROUPS`, su parada en `stops.ts` en la misma posición y su modelo en `parts.ts`. Una prueba revisa que las secciones y las paradas coincidan.

Hecho con Angular y [three.js](https://threejs.org).
