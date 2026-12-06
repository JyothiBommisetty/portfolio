# Jyothi’s Workstation

An interactive portfolio about my work in software, Linux systems, and security. It opens in a vintage garden study. A record player and a CRT computer lead into a desktop where you can explore my engineering journey, projects, open-source work, and résumé.

![Portfolio desktop with the fixed Portfolio window and app shortcuts](public/portfolio-desktop-current.png)

## Explore the room

1. After the moonlit lake intro, scroll down toward the record player. Click **Play record** to start the music.
2. Continue scrolling to the desk and click the CRT power button. Once the screen stabilizes, scroll into it to open the portfolio. You can reverse direction while exploring the room.
3. Inside **My Portfolio**, use the navigation to jump between sections. Move through the engineering timeline with the arrows and select a milestone to expand it. The desktop shortcuts also open the terminal, résumé, and other apps.

## Run locally

Install Node.js 22 and npm, then run these commands in a terminal.

~~~sh
git clone https://github.com/JyothiBommisetty/portfolio.git
cd portfolio
npm ci
npm run dev -- --host 127.0.0.1 --port 4193 --strictPort
~~~

Open the [full experience](http://127.0.0.1:4193/) or [go directly to the desktop](http://127.0.0.1:4193/?portfolio=1). The room uses WebGL 2. Press **Ctrl+C** in the terminal to stop the server.

## Build and preview

~~~sh
npm run build
npm run preview
~~~

The build checks TypeScript and writes the production site to `dist/`. Open the local address printed by the preview command.

## Update the portfolio

| To change | File or folder |
| --- | --- |
| Projects, skills, education, and profile links | [Portfolio data](src/data/portfolioData.ts) |
| Hero text, journey milestones, and section layout | [Portfolio page](src/Editorial.tsx) |
| Portfolio typography, colors, and spacing | [Portfolio styles](src/editorial.css) |
| Desktop layout and app windows | [Desktop layout](src/App.tsx) and [apps](src/components/apps/) |
| Portrait and résumé | [Images](public/images/) and [résumé PDF](public/resume.pdf) |
| CRT preview image and destination | [Handoff configuration](public/astra/integration/portfolio.config.json) |

To refresh the CRT image, open the direct desktop view, capture a screenshot, and replace [the current PNG](public/portfolio-desktop-current.png). The image appears during startup. After the zoom, the room opens the live page configured by `portfolioUrl`. Keeping the existing filename lets you update the image without editing the room or its camera sequence.
