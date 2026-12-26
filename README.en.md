# Licy Model Motion

**[Try the interactive gallery](https://licy-0802.github.io/Licy-Model-Motion/)** · **[中文](README.md)**

Zero-dependency Canvas reasoning-effort animations for AI model interfaces, with automatic model ID resolution, light/dark/auto themes, offscreen auto-pausing, reduced-motion support, and TypeScript definitions. No API keys, model calls, or backend required.

![Nine model cards](preview.png)

## Features

- **9 visual styles**: Gemini nebula, GPT silver mist, Claude ember, DeepSeek ocean shoal, Qwen prism cloud, GLM obsidian, MiniMax ruby glass, Grok eclipse, and 3 randomized generic styles (gold, celadon, pearl) for unknown models.
- **Automatic model ID matching**: Pass real API IDs like `gemini-2.5-pro`, `gpt-4o`, `o3-mini`, `claude-3.7-sonnet`, `deepseek-r1`, `qwen3-max`, `glm-4.5`, `minimax-m1`, or `grok-3` directly. Supports `strict: true` and `customMatchers`.
- **Hardened lifecycle**: Re-mounting the same `<canvas>` disposes the previous controller; detached or offscreen canvases stop `requestAnimationFrame`; older browsers without `CanvasRenderingContext2D.roundRect` fall back to `arcTo` paths.
- **Flexible distribution**: Plain `<script>`, CommonJS, ESM (SSR-safe), optional `<licy-model-motion>` Custom Element, and `types/index.d.ts`.

## Quick start

### Plain `<script>` (no build)

```html
<canvas id="effort" style="width:320px;height:32px"></canvas>
<script src="./src/brand-icons.js"></script>
<script src="./src/motion.js"></script>
<script>
  const motion = LicyModelMotion.createRenderer({
    canvas: document.getElementById("effort"),
    family: "gemini-2.5-pro", // family name or real model ID
    effort: "high",           // 0–3 or 'low' | 'medium' | 'high' | 'xhigh'
    theme: "auto",            // 'light' | 'dark' | 'auto'
    speed: 2.5,
  });
  motion.setEffort(3);
  motion.setModel("claude-3.7-sonnet");
  // On unmount: motion.destroy();
</script>
```

### ESM / CJS (SSR-safe)

```js
import { createRenderer, resolveProvider, getProviderMeta, LicyModelIcons } from "licy-model-motion";
// Call createRenderer only on the client after mount; importing is SSR-safe.
const controller = createRenderer({ canvas, family: "deepseek-r1", effort: 2, icons: LicyModelIcons });
// On unmount: controller.destroy();
```

### Web Component

```html
<licy-model-motion model="claude-3.7-sonnet" effort="high" theme="auto"></licy-model-motion>
<script src="./src/brand-icons.js"></script>
<script src="./src/motion.js"></script>
<script src="./src/element.js"></script>
```

## API

| API | Description |
| --- | --- |
| `providers` / `EFFORT_LEVELS` | Supported families and effort labels (`Low`..`XHigh`) |
| `resolveProvider(name, opts?)` | Resolve a model ID to a family (`strict`, `customMatchers`) |
| `getProviderMeta(name, theme?)` | Returns `{ family, kind, accent, monochrome }` |
| `getInstance(canvas)` | Return the controller currently attached to `canvas` |
| `setEffort(value)` | Accepts `0..3` or `'low' \| 'medium' \| 'high' \| 'xhigh'` |
| `setModel(name, { iconUrl }?)` | Switch model (unknown names rotate generic styles) |
| `setTheme('light' \| 'dark' \| 'auto')` | Switch canvas palette (`auto` follows OS color scheme) |
| `setSpeed(0.25..4)` | Adjust playback speed (default `2.5`) |
| `setReducedMotion(bool \| null)` | Override reduced motion (`null` follows OS) |
| `resize()` / `pause()` / `resume()` | Sync size / pause / resume animation |
| `getState()` / `destroy()` | Snapshot current state / clean up observers, rAF and canvas |

Additional options: `host` (receives `--pos`), `icons`, `iconUrl`, `pauseWhenHidden` (default `true`), `ariaLabel`, `onError`.

## Verify locally

```bash
npm test              # Node unit tests (SSR, resolver, bounds, lifecycle)
npm run test:browser  # Headless Chrome smoke test (requires local Chrome)
```

Or serve statically with `python3 -m http.server 18746 --bind 127.0.0.1` and open `/`, `/examples/vanilla-esm.html`, `/examples/web-component.html`, and `/tests/renderer.html`.

## License and trademarks

Original source code is MIT licensed. See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md). Provider marks belong to their respective owners and identify the corresponding providers. This project is independent and not affiliated with or endorsed by any provider.
