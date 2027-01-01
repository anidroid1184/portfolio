# Juan Sebastián Valencia Londoño's portfolio

A personal portfolio presented as a 3D circuit board. Each component is a project, and it works: the oven follows a PID loop, the car avoids obstacles and the eight LEDs show a byte you can change.

**Live:** https://anidroid1184.github.io/portfolio/

![Portfolio home](docs/captura.jpg)

## Why it exists

An electronics engineering portfolio should feel like electronics. Instead of a list of links, the projects are parts of a single board that you can touch, and each one explains what it does, how it is made and where it stands.

## What it does

- Minimalist design: a light background, a single typeface and the board as the only 3D object. The projects bring the color.
- A fixed menu with four sections: experience, projects, about me and contact. On a phone it sits at the bottom, within reach of the thumb.
- Each project is shown with its own image: the new ones first, with their demo one tap away, then electronics and others. Each detail says what it does, how it is made and where it stands. When you open one, the camera flies to its component and the detail appears. You can also tap the component on the board.
- Each detail has its own link, for example `/portfolio/#pid`.
- The serial monitor, in Contact, controls the board: `led off`, `temp 180`, `byte 0xA5`, `play 3`. Type `help` to see every command.
- Spanish and English.
- It respects the reduced motion preference, and stays readable if the browser has no WebGL.

## Install and run

You need [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 22.

```bash
git clone https://github.com/anidroid1184/portfolio.git
cd portfolio
npm ci
npm start      # http://localhost:4200
npm test       # tests with Vitest
npm run build  # output in dist/
```

## Where everything is

| Path                            | Contents                                                   |
| ------------------------------- | ---------------------------------------------------------- |
| `src/app/content/projects.ts`   | Projects, texts and links in both languages                |
| `src/app/content/profile.ts`    | Profile, experience, contact and interface texts           |
| `src/app/board/stops.ts`        | Sections and the camera view for each project              |
| `src/app/board/sim.ts`          | Simulations: PID, car, coffee roasting and byte operations |
| `src/app/board/scene/parts.ts`  | 3D models of each component                                |
| `src/app/board/scene/layout.ts` | Traces between the components and the central chip         |
| `src/app/monitor/`              | Serial monitor and its commands                            |

## Add a project

- **To the "More projects" list:** add an item to `BOM` in `projects.ts`.
- **With its own component:** add the project to `GROUPS`, its view in `stops.ts`, its model in `parts.ts`, its trace in `layout.ts` and its 1200 × 750 image in `public/img/<id>.webp`.

## Make your own version

1. Fork the repository and enable workflows in the **Actions** tab.
2. Change the texts in `profile.ts` and `projects.ts`, and the images in `public/`.
3. Push to `main`. GitHub Actions builds the page and leaves it in the `gh-pages` branch.
4. In **Settings > Pages**, choose **Deploy from a branch**, the `gh-pages` branch and the `/ (root)` folder.

The page will be at `https://your-username.github.io/repository-name/`.

## Contributing and security

Every change goes through a pull request with automatic checks: commit messages, versions, secrets, vulnerable packages and code analysis. [CONTRIBUTING.md](CONTRIBUTING.md) explains the rules and [SECURITY.md](SECURITY.md) how to report a vulnerability.

## Roadmap

- [ ] Keep improving the design.
- [ ] Add new projects and their demos as they come out.

Made with Angular and [three.js](https://threejs.org).
