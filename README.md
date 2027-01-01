# Portafolio de Juan Sebastián Valencia Londoño

Portafolio personal presentado como una placa de circuito en 3D. Cada componente es un proyecto y funciona: el horno sigue un lazo PID, el carro esquiva obstáculos y los ocho LED muestran un byte que se puede cambiar.

**En línea:** https://anidroid1184.github.io/portfolio/

![Portada del portafolio](docs/captura.jpg)

## Por qué existe

Un portafolio de ingeniería electrónica debería sentirse como electrónica. En vez de una lista de enlaces, los proyectos son piezas de una misma placa que se pueden tocar, y cada uno explica qué hace, cómo está hecho y en qué estado va.

## Qué hace

- Diseño minimalista: fondo claro, una sola tipografía y la placa como único objeto 3D. El color lo ponen los proyectos.
- Menú fijo con cuatro secciones: experiencia, proyectos, sobre mí y contacto. En el celular queda abajo, al alcance del pulgar.
- Cada proyecto se muestra con una imagen suya: los nuevos primero, con su demo a un toque, y luego electrónica y otros. Cada detalle dice qué hace, cómo está hecho y en qué estado va. Al abrir uno, la cámara vuela a su componente y aparece el detalle. También se puede tocar el componente en la placa.
- Cada detalle tiene su propio enlace, por ejemplo `/portfolio/#pid`.
- El monitor serial, en Contacto, controla la placa: `led off`, `temp 180`, `byte 0xA5`, `play 3`. Escribe `help` para ver todas las órdenes.
- Español e inglés.
- Respeta la preferencia de movimiento reducido y sigue siendo legible si el navegador no tiene WebGL.

## Instalar y ejecutar

Necesitas [Git](https://git-scm.com) y [Node.js](https://nodejs.org) 22.

```bash
git clone https://github.com/anidroid1184/portfolio.git
cd portfolio
npm ci
npm start      # http://localhost:4200
npm test       # pruebas con Vitest
npm run build  # queda en dist/
```

## Dónde está cada cosa

| Ruta                            | Contenido                                              |
| ------------------------------- | ------------------------------------------------------ |
| `src/app/content/projects.ts`   | Proyectos, textos y enlaces en los dos idiomas         |
| `src/app/content/profile.ts`    | Perfil, experiencia, contacto y textos de la interfaz  |
| `src/app/board/stops.ts`        | Secciones y vista de la cámara para cada proyecto      |
| `src/app/board/sim.ts`          | Simulaciones: PID, carro, tueste y operaciones de byte |
| `src/app/board/scene/parts.ts`  | Modelos 3D de cada componente                          |
| `src/app/board/scene/layout.ts` | Pistas entre los componentes y el chip central         |
| `src/app/monitor/`              | Monitor serial y sus órdenes                           |

## Agregar un proyecto

- **A la lista "Más proyectos":** agrega un elemento a `BOM` en `projects.ts`.
- **Con su propio componente:** agrega el proyecto a `GROUPS`, su vista en `stops.ts`, su modelo en `parts.ts`, su pista en `layout.ts` y su imagen de 1200 × 750 en `public/img/<id>.webp`.

## Haz tu propia versión

1. Haz un fork y activa los flujos en la pestaña **Actions**.
2. Cambia los textos de `profile.ts` y `projects.ts`, y las imágenes de `public/`.
3. Haz push a `main`. GitHub Actions compila la página y la deja en la rama `gh-pages`.
4. En **Settings > Pages**, elige **Deploy from a branch**, la rama `gh-pages` y la carpeta `/ (root)`.

La página queda en `https://tu-usuario.github.io/nombre-del-repositorio/`.

## Planes a futuro

- [ ] Seguir mejorando el diseño.
- [ ] Sumar los proyectos nuevos y sus demos a medida que salgan.

Hecho con Angular y [three.js](https://threejs.org).
