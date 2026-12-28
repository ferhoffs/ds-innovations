# Dark Side Innovations

Next.js 16, Tailwind 4, GSAP + ScrollTrigger, Three.js, View Transitions API.

    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start

## Before going live

Everything editable is in `src/content.ts`. Phone, hours, reviews and the brand list are still placeholders, and the site does not label them as such. Replace them before going live.

- Phone number (`site.contact`)
- Instagram address (`site.instagram`)
- Opening hours (`hours`)
- Reviews: use real quotes, with permission
- Brands: list only brands the shop really carries. Drop their logo files in `public/brands` and set `logo` and `ratio` for each
- `public/video/interior.mp4` (About), `public/video/console.mp4` (reviews) and `public/video/wheels.mp4` (home) show other companies' cars. Get the rights to them, or replace them
- Gallery: the photos in `public/photos` are reference images that show other companies' cars and products. Get the rights to them, or replace them with photos of real work
- `public/photos/services` comes from Unsplash (free for commercial use, credit optional): John Cameron, Nicole Logan, Li Yan, Ashutosh Dave, Cody Nottingham, Jonathan Gallegos, Daniel Splisser, Clarity Coat, Pascal Meier, Andreas Conrad. The interlock photo shows a start button, not a device: replace it with a real one
- About page copy (`src/app/about/page.tsx`): confirm it with the owner
- The contact form opens the visitor's mail app. Connect it to an email service to receive requests directly.

## Where things are

- `src/components/Intro.tsx`: logo intro, once per browser session. To replay it, run `sessionStorage.clear()` in the console and reload.
- `src/components/Showpiece.tsx`: hero and services scroll sequence
- `src/three/`: the subwoofer, steering wheel and road wheel, modeled in code, plus the neon glow.
- `src/lib/bass.ts`: synthesized bass line that drives the cone and light bars
- `src/app/globals.css`: colors, type and page transition
