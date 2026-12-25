# Licy Model Motion

**[Try the interactive gallery](https://licy-0802.github.io/Licy-Model-Motion/)**

Brand-aware reasoning-effort animations for AI model interfaces. Includes an interactive Canvas gallery and a small embeddable renderer. No API keys, model calls, backend, or external runtime dependencies.

Open `index.html` to try all eight provider styles and the three randomized generic styles. The gallery supports four effort levels, light/dark themes, speed and pause controls. It is a visual component, not an Antigravity installer.

![Nine model cards](preview.png)

## Embed the renderer

Copy the two scripts in the order below. No build or gallery CSS is required. Use a modern browser with Canvas 2D, roundRect and ResizeObserver. Give the canvas explicit CSS dimensions.

```html
<canvas id="effort" style="width:320px;height:32px"></canvas>
<script src="./src/brand-icons.js"></script>
<script src="./src/motion.js"></script>
<script>
  const motion = LicyModelMotion.createRenderer({
    canvas: document.getElementById('effort'),
    family: 'Gemini',
    effort: 2,
    theme: 'light',
    speed: 2.5
  });
  motion.setEffort(3); // 0–3 maps to Low–XHigh
  motion.setModel('Claude');
  // motion.setTheme('dark');
  // motion.pause(); motion.resume();
  // motion.destroy(); // on unmount
</script>
```

- Map model versions to the case-sensitive family names in `LicyModelMotion.providers`. Gallery versions are examples. Unknown names select a random gold, celadon or pearl style. Changing to a different unknown name avoids the previous style. Effort changes preserve it.
- `setEffort` rounds and clamps to 0–3. The optional `host` element receives the CSS variable `--pos` and defaults to the canvas. Use `setSpeed(0.25…4)` for playback speed (default 2.5) and `setTheme('light' | 'dark')` for canvas colors. The host handles actual inference settings.
- Paused and reduced-motion renderers still respond to resizing and effort changes. Resume respects system preferences. Call `destroy()` when unmounting.
- Omit the icon script and supply a same-origin `iconUrl` at creation or via `setModel(name, { iconUrl })` to use your own artwork. GLM and Grok use white silhouettes. Generic styles draw their own shapes.

## Test locally

Open `tests/renderer.html` directly or run `python3 -m http.server 18746 --bind 127.0.0.1` from the project root. Visit the [gallery](http://127.0.0.1:18746/) and [tests](http://127.0.0.1:18746/tests/renderer.html). Reload with reduced motion both enabled and disabled and look for PASS.

## License and trademarks

Original source code is MIT licensed. See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md). Provider marks belong to their respective owners and identify the corresponding providers. The project is independent and is not affiliated with or endorsed by any provider. If a rights holder believes content infringes their rights, please contact the maintainer via GitHub Issues; we will promptly review and adjust or remove the material as appropriate.

This notice does not replace any required permission.
