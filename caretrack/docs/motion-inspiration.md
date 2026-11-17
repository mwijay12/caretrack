# Premium motion references for CareTrack and future projects

Start with [Motion Lab's prompt pack](https://github.com/mwijay12/motion-lab/blob/main/motion-lab/docs/agent-prompt-pack.md) and its longer [premium web sources list](https://github.com/mwijay12/motion-lab/blob/main/motion-lab/docs/premium-web-sources.md). These are places to study, not instructions to add every library to every site. The repositories below were checked against the GitHub API on 2026-11-16.

## Websites, layouts and effects

| Repository | What to study | GitHub license metadata |
| --- | --- | --- |
| [darkroomengineering/satus](https://github.com/darkroomengineering/satus) | Full Next.js App Router starter from the Lenis team. | MIT |
| [brunosimon/folio-2025](https://github.com/brunosimon/folio-2025) | A complete creative portfolio using WebGL/three.js. | MIT |
| [codrops/ScrollBasedLayoutAnimations](https://github.com/codrops/ScrollBasedLayoutAnimations) | GSAP ScrollTrigger and Flip layout transitions. | MIT |
| [codrops/3DStackMotion](https://github.com/codrops/3DStackMotion) | Scroll-driven 3D card stack. | MIT |
| [codrops/OnScrollTypographyAnimations](https://github.com/codrops/OnScrollTypographyAnimations) | Editorial typography and scroll choreography. | MIT |
| [codrops/WebGLBlobs](https://github.com/codrops/WebGLBlobs) | Deformed forms and shader colour with three.js. | MIT |
| [Codrops organisation](https://github.com/codrops) | Browse many individual experiments and their tutorials. | Varies by repository |

## Libraries, shaders and agent skills

| Repository | What to study |
| --- | --- |
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | Official agent guidance for GSAP, ScrollTrigger and React cleanup. |
| [nateherkai/scroll-craft](https://github.com/nateherkai/scroll-craft) | Agent skill for scroll-driven sites and review. |
| [patriciogonzalezvivo/thebookofshaders](https://github.com/patriciogonzalezvivo/thebookofshaders) | GLSL fundamentals and fragment shaders. |
| [gl-transitions/gl-transitions](https://github.com/gl-transitions/gl-transitions) | GLSL transition techniques. |
| [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) and [pmndrs/drei](https://github.com/pmndrs/drei) | React renderer and helpers for three.js when a project needs 3D. |
| [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) | Smooth scrolling; test touch, keyboard and reduced-motion behavior. |
| [barbajs/barba](https://github.com/barbajs/barba) | Transitions for traditional multi-page sites. Next.js owns routing here; don't mount Barba over it. |
| [juliangarnier/anime](https://github.com/juliangarnier/anime) | Anime.js documentation and examples for discrete motion. |
| [tweenjs/tween.js](https://github.com/tweenjs/tween.js) | Tweening plain values such as shader uniforms. |

Check each repository's actual license and asset rights before copying code or shipping client work. License metadata is not legal advice; GSAP has its own license. Review agent skills before installing them.

## How this landing uses motion

- WebGL 2 + GLSL renders a decorative, blue contour field in the hero; CSS is the fallback. Drawing pauses offscreen and under reduced motion.
- The original Three.js care illustration is inspired by the layered-card idea in Codrops 3DStackMotion and the dimensional WebGL approach of WebGLBlobs; no demo code or assets are copied. It lazy-loads near the viewport, limits pixel ratio, and pauses when hidden. tween.js smooths the pointer-driven scene tilt while GSAP supplies a separate scroll-progress value. A CSS illustration is shown without WebGL or with reduced motion.
- GSAP + ScrollTrigger + `useGSAP` own section entrances and the illustrative chart and orbit. Lenis owns smooth wheel scrolling and is disabled for reduced motion. Anime.js owns the separate hero sticker accent.
- Motion for React owns only the shared indicator in the interactive workspace tabs. Its spring and keyboard controls don't compete with GSAP.
- The chart is decorative, not live data. No clients, testimonials or metrics are invented. The workspace is explicitly an illustrative view; the hero image is AI-generated, not a photograph of a real CareTrack centre.
- Barba is not mounted here: Next.js owns navigation. Engines have separate jobs so they do not animate the same properties of the same element.
