/* Licy Model Motion — MIT; see LICENSE and THIRD_PARTY_NOTICES.md. */
(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LicyModelMotion = api;
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : null, function () {
  "use strict";

  const EFFORT_LEVELS = Object.freeze(["Low", "Medium", "High", "XHigh"]);
  const EFFORT_NAME_MAP = { low: 0, medium: 1, med: 1, high: 2, xhigh: 3, extra: 3, max: 3 };
  const GENERIC_TITLES = ["暖金星砂", "青瓷浮光", "珠光晶雾"];
  const GENERIC_ACCENTS = {
    dark: ["#e0c791", "#a4d6b8", "#ddd9e0"],
    light: ["#987338", "#487a5e", "#777580"],
  };

  const PROVIDER_DEFS = [
    [
      "Gemini",
      "✦",
      "彩虹星云",
      "nebula",
      ["#3186FF", "#08B962", "#F94543"],
      ["Neon", "Carbon", "Helium", "Hydrogen"],
    ],
    [
      "GPT",
      "✳",
      "银雾星标",
      "gpt-vortex",
      ["#171717", "#55585c", "#262626"],
      ["Astra", "Sol", "Luna", "Terra"],
    ],
    [
      "Claude",
      "✺",
      "晨曦星尘",
      "claude-ember",
      ["#D97757", "#DA9075", "#AF573A"],
      ["Opus 5.5", "Sonnet 5.5"],
    ],
    [
      "DeepSeek",
      "≈",
      "蓝鲸星海",
      "deep-shoal",
      ["#4D6BFE", "#7594ff", "#3a55dc"],
      ["V4 Pro", "V4 Flash"],
    ],
    [
      "Qwen",
      "◆",
      "星云棱镜",
      "qwen-cloud",
      ["#082dff", "#7066ee", "#2946c8"],
      ["Qwen4 Max", "Qwen4 Plus"],
    ],
    [
      "GLM",
      "▥",
      "黑曜光场",
      "glm-obsidian",
      ["#353535", "#757575", "#222222"],
      ["GLM-5.4", "GLM-5.3"],
    ],
    [
      "MiniMax",
      "✧",
      "红曜琉璃",
      "minimax-ruby",
      ["#FE603C", "#E2167E", "#D63B3B"],
      ["M4", "M4 Highspeed"],
    ],
    [
      "Grok",
      "◈",
      "黑洞余辉",
      "grok-eclipse",
      ["#303030", "#87898b", "#181818"],
      ["Grok 4", "Grok 4 Fast"],
    ],
    [
      "其他模型",
      "◌",
      "随机通用",
      "other-random",
      ["#a07e45", "#d1ac59", "#95713b"],
      ["Custom model A", "Custom model B", "Custom model C"],
    ],
  ];

  const PROVIDER_SET = new Set(PROVIDER_DEFS.map((d) => d[0]));
  const DEFAULT_MATCHERS = [
    { family: "Gemini", test: /\b(?:gemini|gemma|imagen|veo)\b/i },
    { family: "GPT", test: /(?:^|[\s/:._-])(?:gpt|openai|chatgpt|codex)(?:$|[\s/:._-\d])|(?:^|[\s/:._-])o[134](?:$|[-.\s/:])/i },
    { family: "Claude", test: /\b(?:claude|anthropic)\b/i },
    { family: "DeepSeek", test: /\bdeepseek\b/i },
    { family: "Qwen", test: /\b(?:qwen\d*|qwq|tongyi)\b/i },
    { family: "GLM", test: /\b(?:chatglm|glm|zhipu)\b/i },
    { family: "MiniMax", test: /\b(?:minimax|abab)\b/i },
    { family: "Grok", test: /\b(?:grok|xai)\b/i },
  ];

  const SPRITE_CACHE_LIMIT = 32;
  const spriteCache = new Map();
  const instanceMap = new WeakMap();

  const fract = (x) => x - Math.floor(x);
  const rnd = (i, k = 1) => fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);

  function clampEffort(value) {
    if (typeof value === "string") {
      const key = value.trim().toLowerCase();
      if (Object.prototype.hasOwnProperty.call(EFFORT_NAME_MAP, key)) {
        return EFFORT_NAME_MAP[key];
      }
      const parsed = Number(key);
      if (Number.isFinite(parsed)) return Math.min(3, Math.max(0, Math.round(parsed)));
      return 0;
    }
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.min(3, Math.max(0, Math.round(n)));
  }

  function clampSpeed(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return 2.5;
    return Math.max(0.25, Math.min(4, n));
  }

  function resolveProvider(input, options = {}) {
    if (typeof input !== "string") return "其他模型";
    const raw = input.trim();
    if (!raw) return "其他模型";
    if (PROVIDER_SET.has(raw)) return raw;
    if (options.strict) return "其他模型";

    if (Array.isArray(options.customMatchers)) {
      for (const m of options.customMatchers) {
        if (!m || !PROVIDER_SET.has(m.family)) continue;
        try {
          if (typeof m.test === "function" && m.test(raw)) return m.family;
          if (m.test instanceof RegExp && m.test.test(raw)) return m.family;
        } catch {
          // Ignore faulty custom matcher and continue.
        }
      }
    }

    const lower = raw.toLowerCase();
    for (const def of PROVIDER_DEFS) {
      if (def[0] !== "其他模型" && def[0].toLowerCase() === lower) return def[0];
    }
    for (const m of DEFAULT_MATCHERS) {
      if (m.test.test(raw)) return m.family;
    }
    return "其他模型";
  }

  function getProviderDef(family) {
    return PROVIDER_DEFS.find((d) => d[0] === family) || PROVIDER_DEFS[PROVIDER_DEFS.length - 1];
  }

  function getProviderMeta(input, theme = "light", options = {}) {
    const family = resolveProvider(input, options);
    const def = getProviderDef(family);
    const dark = theme === "dark";
    const monochrome = family === "GPT" || family === "Grok" || family === "GLM";
    let accent = def[4][2];
    if (family === "Gemini") accent = "#2869d8";
    else if (monochrome) accent = dark ? "#f1f1f1" : "#171717";
    else if (family === "MiniMax") accent = "#D63B3B";
    else if (family === "其他模型") {
      const style = Number.isInteger(options.genericStyle) ? options.genericStyle % 3 : 0;
      accent = (dark ? GENERIC_ACCENTS.dark : GENERIC_ACCENTS.light)[style];
    }
    return { family, kind: def[3], accent, monochrome };
  }

  function rounded(c, x, y, w, h, r) {
    c.beginPath();
    if (typeof c.roundRect === "function") {
      c.roundRect(x, y, w, h, r);
      return;
    }
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  function addMediaListener(mq, fn) {
    if (!mq || !fn) return;
    if (typeof mq.addEventListener === "function") mq.addEventListener("change", fn);
    else if (typeof mq.addListener === "function") mq.addListener(fn);
  }

  function removeMediaListener(mq, fn) {
    if (!mq || !fn) return;
    if (typeof mq.removeEventListener === "function") mq.removeEventListener("change", fn);
    else if (typeof mq.removeListener === "function") mq.removeListener(fn);
  }

  function getCachedSprite(url, doc, onLoad, onError) {
    if (!url) return null;
    if (spriteCache.has(url)) {
      const cached = spriteCache.get(url);
      spriteCache.delete(url);
      spriteCache.set(url, cached);
      return cached;
    }
    const win = doc?.defaultView || (typeof window !== "undefined" ? window : null);
    const ImgCtor = win?.Image || (typeof Image !== "undefined" ? Image : null);
    if (!ImgCtor || !doc) return null;
    const img = new ImgCtor();
    if (!/^(?:data|blob):/i.test(url)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      try {
        const cv = doc.createElement("canvas");
        cv.width = cv.height = 64;
        const cx = cv.getContext("2d");
        if (!cx) return;
        cx.drawImage(img, 0, 0, 64, 64);
        if (spriteCache.size >= SPRITE_CACHE_LIMIT) {
          const oldestKey = spriteCache.keys().next().value;
          spriteCache.delete(oldestKey);
        }
        spriteCache.set(url, cv);
        onLoad(cv);
      } catch (err) {
        onError?.(err);
      }
    };
    img.onerror = () => {
      onError?.(new Error(`Failed to load icon: ${url}`));
    };
    img.src = url;
    return null;
  }

  function makeWhiteSilhouette(source, doc) {
    if (!source || !doc) return null;
    const cv = doc.createElement("canvas");
    cv.width = cv.height = 64;
    const cx = cv.getContext("2d");
    if (!cx) return null;
    cx.drawImage(source, 0, 0, 64, 64);
    cx.globalCompositeOperation = "source-in";
    cx.fillStyle = "#fff";
    cx.fillRect(0, 0, 64, 64);
    return cv;
  }

  function drawLogo(it, x, y, size, alpha, angle = 0) {
    if (alpha < 0.03) return;
    const c = it.c;
    const mark = it.sprite;
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.rotate(angle);
    if (mark) {
      c.drawImage(mark, -size / 2, -size / 2, size, size);
    } else {
      c.strokeStyle = "#ac8534";
      c.lineWidth = 1;
      c.beginPath();
      c.arc(0, 0, size * 0.37, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(0, 0, size * 0.13, 0, Math.PI * 2);
      c.fillStyle = "#ac8534";
      c.fill();
    }
    c.restore();
  }

  function drawGPT(it, t, e, dark) {
    const { c, w, h } = it;
    const pad = 15;
    const a = pad;
    const b = w - pad;
    const span = Math.max(1, b - a);
    const tip = a + span * e;
    const hh = (h * 26) / 32;
    const y = (h - hh) / 2;
    const mid = h / 2;
    const edge = Math.min(w - 2, tip + 10);
    const delta = Math.max(0, Math.min(0.25, t - (it.gptMistClock ?? t)));
    it.gptMistClock = t;
    it.gptMistPhase = (it.gptMistPhase || 0) + delta * (0.3 + e * 1.3);
    const phase = it.gptMistPhase;

    rounded(c, 1, y, w - 2, hh, hh / 2);
    c.fillStyle = dark ? "#33353b" : "#ece9e5";
    c.fill();
    if (span * e > 1) {
      c.save();
      rounded(c, 1, y, edge, hh, Math.min(hh / 2, edge / 2));
      c.clip();
      const fill = c.createLinearGradient(1, 0, 1 + tip, h);
      fill.addColorStop(0, dark ? "#303239" : "#c8cacf");
      fill.addColorStop(0.52, dark ? "#5d606a" : "#92959b");
      fill.addColorStop(1, dark ? "#888a94" : "#85888e");
      c.fillStyle = fill;
      c.fillRect(0, y, tip + 12, hh);
      for (let j = 0; j < 4; j++) {
        const gx = fract(j * 0.25 + phase * 0.18) * tip;
        const rg = c.createRadialGradient(gx, mid, 0, gx, mid, Math.max(18, tip * 0.26));
        rg.addColorStop(0, "#ffffff39");
        rg.addColorStop(1, "#ffffff00");
        c.fillStyle = rg;
        c.fillRect(0, y, tip + 12, hh);
      }
      for (let i = 0; i < 28; i++) {
        const v = Math.min(1, Math.max(0, e * 28 - i + 0.6));
        const u = fract(i * 0.618 - phase * (0.3 + rnd(i, 4) * 0.08));
        const x = 4 + u * (tip - 3);
        const py = (h * (8 + rnd(i, 6) * 16)) / 32;
        const f = Math.min(1, u * 16, (1 - u) * 16);
        if (i % 2 === 0) {
          drawLogo(it, x, py, 3.6 + rnd(i, 1) * 1.6, v * f * (0.72 + rnd(i, 2) * 0.28));
        } else {
          c.globalAlpha = v * f * 0.65;
          c.beginPath();
          c.arc(x, py, 0.55 + rnd(i, 8) * 0.7, 0, Math.PI * 2);
          c.fillStyle = dark ? "#fff" : "#18191d";
          c.fill();
          c.globalAlpha = 1;
        }
      }
      c.restore();
      c.globalAlpha = 1;
    }
  }

  function drawFrame(it, t, dark, reducedActive, nowMs, doc) {
    const { c, w, h, d, kind } = it;
    if (!w || !h) return;
    const target = it.chosen;
    const renderNow = nowMs;
    if (it.family === "Gemini") {
      const dt = Math.max(0, Math.min(0.05, (renderNow - (it.lastRenderNow ?? renderNow)) / 1000));
      it.lastRenderNow = renderNow;
      it.visual = reducedActive
        ? target
        : it.visual + (target - it.visual) * (1 - Math.exp(-dt / 0.07));
    } else {
      it.visual = reducedActive ? target : it.visual + (target - it.visual) * 0.21;
    }
    if (Math.abs(target - it.visual) < 0.001) it.visual = target;
    const energy = it.visual;
    const L = 30 + (w - 30) * energy;
    const speed = 0.34 + energy * 1.36;
    if (it.family === "Gemini") {
      const elapsed = Math.max(0, Math.min(0.25, t - (it.lastGeminiClock ?? t)));
      it.lastGeminiClock = t;
      it.geminiFlow = (it.geminiFlow || 0) + elapsed * speed;
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    if (it.e?.style?.setProperty) it.e.style.setProperty("--pos", energy * 100 + "%");

    if (kind === "claude-ember") {
      const a = 15, tip = a + (w - 30) * energy, active = Math.min(w - 2, tip + 10);
      const top = (h * 3) / 32, hh = (h * 26) / 32, mid = h / 2;
      const delta = Math.max(0, Math.min(0.25, t - (it.claudeClock ?? t)));
      it.claudeClock = t;
      it.claudePhase = (it.claudePhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.claudePhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#372b27" : "#efe5dc";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, hh);
        g.addColorStop(0, dark ? "#664038" : "#fff0dc");
        g.addColorStop(0.45, dark ? "#865545" : "#f8d1aa");
        g.addColorStop(1, dark ? "#a7543b" : "#e8a28c");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(k / 3 + phase * 0.14) * active;
          const rg = c.createRadialGradient(x, mid, 0, x, mid, Math.max(22, active * 0.24));
          rg.addColorStop(0, ["#fff6ddaa", "#ffb17e77", "#ffedd1aa"][k]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.88;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 30; i++) {
          const vis = Math.min(1, Math.max(0, energy * 30 - i + 0.6));
          const u = fract(i * 0.61803399 - phase * (0.32 + rnd(i, 4) * 0.035));
          const x = 4 + u * (active - 7);
          const y = (h * (7 + rnd(i, 6) * 18 + Math.sin(phase * 1.2 + i) * 1.1)) / 32;
          const f = Math.min(1, u * 18, (1 - u) * 18);
          if (i % 5 !== 0) {
            drawLogo(it, x, y, 3.2 + rnd(i, 1) * 2.3, vis * f * (0.48 + 0.52 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4))));
          } else {
            c.globalAlpha = vis * f;
            c.beginPath();
            c.arc(x, y, 0.7, 0, Math.PI * 2);
            c.fillStyle = "#d9775790";
            c.fill();
            c.globalAlpha = 1;
          }
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }

    if (kind === "deep-shoal") {
      const tip = 15 + (w - 30) * energy, active = Math.min(w - 2, tip + 10);
      const top = (h * 3) / 32, hh = (h * 26) / 32, mid = h / 2;
      const delta = Math.max(0, Math.min(0.25, t - (it.deepClock ?? t)));
      it.deepClock = t;
      it.deepPhase = (it.deepPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.deepPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#242a42" : "#e9edf8";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, hh);
        g.addColorStop(0, dark ? "#233e68" : "#e0f4ff");
        g.addColorStop(0.46, dark ? "#304ba1" : "#b7d6ff");
        g.addColorStop(1, dark ? "#434883" : "#aebaff");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(k / 3 + phase * 0.17) * active;
          const rg = c.createRadialGradient(x, mid, 0, x, mid, Math.max(22, active * 0.24));
          rg.addColorStop(0, ["#efffffaa", "#c4d2ff99", "#dfeeffaa"][k]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.8;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 32; i++) {
          const v = Math.min(1, Math.max(0, energy * 32 - i + 0.6));
          const u = fract(i * 0.61803399 - phase * (0.33 + rnd(i, 4) * 0.05));
          const x = 4 + u * (active - 7);
          const y = (h * (7 + rnd(i, 6) * 18 + Math.sin(phase + i) * 1.2)) / 32;
          const f = Math.min(1, u * 18, (1 - u) * 18);
          drawLogo(it, x, y, 3.4 + rnd(i, 1) * 2.7, v * f * (0.52 + 0.48 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4))));
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }

    if (kind === "other-random") {
      const tip = 15 + (w - 30) * energy, active = Math.min(w - 2, tip + 10);
      const top = (h * 3) / 32, hh = (h * 26) / 32, mid = h / 2;
      const delta = Math.max(0, Math.min(0.25, t - (it.otherClock ?? t)));
      it.otherClock = t;
      it.otherPhase = (it.otherPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.otherPhase, style = it.otherStyle ?? 0;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#393832" : "#ebe8e2";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const colors =
          style === 0
            ? dark ? ["#785f38", "#8a6b38", "#6d5737"] : ["#fff1d6", "#ead6aa", "#dcc18a"]
            : style === 1
              ? dark ? ["#405e54", "#557b66", "#486653"] : ["#e6f2eb", "#b5d2bf", "#a2c2a8"]
              : dark ? ["#696b77", "#827b80", "#77747c"] : ["#f7f5f2", "#ded8dd", "#d6dce4"];
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, colors[0]);
        g.addColorStop(0.5, colors[1]);
        g.addColorStop(1, colors[2]);
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        const accents = dark ? ["#fff1ce", "#e8fff2", "#fffaf4"] : ["#a77e3c", "#487a5e", "#85818e"];
        const n = style === 1 ? 4 : 3;
        for (let k = 0; k < n; k++) {
          const u = fract(phase * (style === 2 ? 0.12 : 0.16) + k / n);
          const x = u * active;
          const rg = c.createRadialGradient(x, mid, 0, x, mid, Math.max(22, active * (style === 1 ? 0.18 : 0.24)));
          rg.addColorStop(0, ["#fffae5b5", "#effff6aa", "#ffffffc0"][style]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = Math.sin(Math.PI * u) ** (style === 0 ? 1 : 2);
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        const spark = (x, y, r, a) => {
          if (a < 0.02) return;
          c.save();
          c.globalAlpha = a;
          c.fillStyle = accents[style];
          c.beginPath();
          c.moveTo(x, y - r);
          c.quadraticCurveTo(x + r * 0.23, y - r * 0.23, x + r, y);
          c.quadraticCurveTo(x + r * 0.23, y + r * 0.23, x, y + r);
          c.quadraticCurveTo(x - r * 0.23, y + r * 0.23, x - r, y);
          c.quadraticCurveTo(x - r * 0.23, y - r * 0.23, x, y - r);
          c.fill();
          c.restore();
        };
        const count = style === 0 ? 35 : 38;
        for (let i = 0; i < count; i++) {
          const vis = Math.min(1, Math.max(0, energy * count - i + 0.6));
          let x, y, f, r, a;
          if (style === 0) {
            const u = fract(i * 0.61803399 - phase * (0.28 + rnd(i, 4) * 0.05));
            x = 4 + u * (active - 8);
            y = (h * (7 + rnd(i, 6) * 18)) / 32;
            f = Math.min(1, u * 18, (1 - u) * 18);
            r = 1.3 + rnd(i, 1) * 1.3;
            a = vis * f * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4)));
          } else if (style === 1) {
            x = 5 + fract(i * 0.61803399) * (active - 10);
            y = (h * (7 + rnd(i, 8) * 18)) / 32;
            const pulse = (0.5 + 0.5 * Math.cos(phase * 2.7 - x * 0.039 + i * 0.08)) ** 1.6;
            r = 1.3 + rnd(i, 4) * 0.8 + pulse * 0.35;
            a = vis * (0.22 + 0.73 * pulse);
          } else {
            const u = fract(rnd(i, 2) + phase * (0.25 + rnd(i, 9) * 0.23));
            f = Math.sin(Math.PI * u) ** 2;
            x = 5 + fract(i * 0.61803399) * (active - 10) + (u - 0.5) * 6;
            y = (h * (7 + rnd(i, 6) * 18)) / 32;
            r = 1.4 + rnd(i, 1) * 1.05 + f * 0.45;
            a = vis * f;
          }
          spark(x, y, r, a);
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }

    if (kind === "grok-eclipse") {
      const tip = 15 + (w - 30) * energy, active = Math.min(w - 2, tip + 10);
      const top = (h * 3) / 32, hh = (h * 26) / 32, mid = h / 2;
      const delta = Math.max(0, Math.min(0.25, t - (it.grokClock ?? t)));
      it.grokClock = t;
      it.grokPhase = (it.grokPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.grokPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#383a41" : "#e4e3e3";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, "#222630");
        g.addColorStop(0.5, "#343b46");
        g.addColorStop(1, "#101419");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const u = fract(phase * 0.13 + k / 3);
          const x = u * active, fade = Math.sin(Math.PI * u);
          const rg = c.createRadialGradient(x, mid, 0, x, mid, Math.max(25, active * 0.14));
          rg.addColorStop(0, "#edf1ff92");
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = fade * 0.8;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          const shadow = c.createRadialGradient(x, mid, 0, x, mid, 11);
          shadow.addColorStop(0, "#101318ed");
          shadow.addColorStop(0.53, "#171c24b8");
          shadow.addColorStop(1, "#10131800");
          c.globalAlpha = fade;
          c.fillStyle = shadow;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        if (it.sprite && !it.whiteGrok) it.whiteGrok = makeWhiteSilhouette(it.sprite, doc);
        if (it.whiteGrok) {
          for (let i = 0; i < 40; i++) {
            const vis = Math.min(1, Math.max(0, energy * 40 - i + 0.6));
            const u = fract(i * 0.61803399 - phase * (0.26 + rnd(i, 4) * 0.065));
            const f = Math.min(1, u * 17, (1 - u) * 17);
            const x = 4 + u * (active - 8);
            const y = (h * (7 + rnd(i, 6) * 18)) / 32;
            const size = 3.3 + rnd(i, 7) * 1.9;
            c.globalAlpha = vis * f * (0.36 + 0.64 * (0.5 + 0.5 * Math.sin(phase * 2.2 + i * 2.4)));
            c.drawImage(it.whiteGrok, x - size / 2, y - size / 2, size, size);
          }
        }
        c.globalAlpha = 1;
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }

    if (kind === "minimax-ruby") {
      const tip = 15 + (w - 30) * energy, active = Math.min(w - 2, tip + 10);
      const top = (h * 3) / 32, hh = (h * 26) / 32, mid = h / 2;
      const delta = Math.max(0, Math.min(0.25, t - (it.miniClock ?? t)));
      it.miniClock = t;
      it.miniPhase = (it.miniPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.miniPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#432d32" : "#f0e4e5";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, "#8c3445");
        g.addColorStop(0.5, "#6e253c");
        g.addColorStop(1, "#461e2b");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 4; k++) {
          const u = fract(phase * 0.13 + k / 4);
          const x = u * active, y = mid + (Math.sin(k) * 5 * h) / 32;
          const rg = c.createRadialGradient(x, y, 0, x, y, Math.max(22, active * 0.18));
          rg.addColorStop(0, "#ed7f7070");
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.85;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 40; i++) {
          const vis = Math.min(1, Math.max(0, energy * 40 - i + 0.6));
          const u = fract(i * 0.61803399 - phase * (0.28 + rnd(i, 4) * 0.06));
          const x = 4 + u * (active - 8);
          const y = (h * (7 + rnd(i, 6) * 18)) / 32;
          const f = Math.min(1, u * 17, (1 - u) * 17);
          const pulse = 0.5 + 0.5 * Math.sin(phase * 1.8 + i * 2.4);
          drawLogo(it, x, y, 3.4 + rnd(i, 7) * 2.2, vis * f * (0.4 + 0.6 * pulse));
          if (i % 5 === 0) {
            c.fillStyle = "rgba(255,205,178," + vis * f * pulse * 0.8 + ")";
            c.beginPath();
            c.arc(x + 1, y, 0.54 + pulse * 0.44, 0, Math.PI * 2);
            c.fill();
          }
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }

    if (kind === "glm-obsidian") {
      const tip = 15 + (w - 30) * energy, active = Math.min(w - 2, tip + 10);
      const top = (h * 3) / 32, hh = (h * 26) / 32, mid = h / 2;
      const delta = Math.max(0, Math.min(0.25, t - (it.glmClock ?? t)));
      it.glmClock = t;
      it.glmPhase = (it.glmPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.glmPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#37383c" : "#e4e4e4";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, "#5d5f64");
        g.addColorStop(0.45, "#36373b");
        g.addColorStop(1, "#202124");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(phase * 0.14 + k / 3) * active;
          const rg = c.createRadialGradient(x, mid, 0, x, mid, Math.max(24, active * 0.23));
          rg.addColorStop(0, "#ffffff31");
          rg.addColorStop(1, "#ffffff00");
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
        }
        if (it.sprite && !it.whiteGLM) it.whiteGLM = makeWhiteSilhouette(it.sprite, doc);
        if (it.whiteGLM) {
          for (let i = 0; i < 34; i++) {
            const vis = Math.min(1, Math.max(0, energy * 34 - i + 0.7));
            const u = fract(i * 0.61803399 - phase * (0.23 + rnd(i, 7) * 0.055));
            const f = Math.min(1, u * 16, (1 - u) * 16);
            const x = 4 + u * (active - 8);
            const y = (h * (7 + rnd(i, 6) * 18)) / 32;
            const size = 3.3 + rnd(i, 4) * 2.2;
            c.globalAlpha = vis * f * (0.26 + 0.7 * (0.5 + 0.5 * Math.sin(phase * 1.8 + i * 2.4)));
            c.drawImage(it.whiteGLM, x - size / 2, y - size / 2, size, size);
          }
        }
        c.globalAlpha = 1;
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }

    if (kind === "qwen-cloud") {
      const tip = 15 + (w - 30) * energy, active = Math.min(w - 2, tip + 10);
      const top = (h * 3) / 32, hh = (h * 26) / 32, mid = h / 2;
      const delta = Math.max(0, Math.min(0.25, t - (it.qwenClock ?? t)));
      it.qwenClock = t;
      it.qwenPhase = (it.qwenPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.qwenPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#302a42" : "#eae7f4";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, dark ? "#343769" : "#dce8ff");
        g.addColorStop(0.42, dark ? "#544391" : "#c9ccff");
        g.addColorStop(1, dark ? "#6b478a" : "#dfbcf7");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(k / 3 + phase * 0.16) * active;
          const rg = c.createRadialGradient(x, mid, 0, x, mid, Math.max(22, active * 0.24));
          rg.addColorStop(0, ["#f4f9ffbb", "#c6b3ff88", "#ffdefaaa"][k]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.88;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 30; i++) {
          const vis = Math.min(1, Math.max(0, energy * 30 - i + 0.6));
          const u = fract(i * 0.61803399 - phase * (0.31 + rnd(i, 4) * 0.05));
          const x = 4 + u * (active - 7);
          const y = (h * (7 + rnd(i, 6) * 18 + Math.sin(phase + i) * 1.3)) / 32;
          const f = Math.min(1, u * 18, (1 - u) * 18);
          drawLogo(it, x, y, 3.5 + rnd(i, 1) * 2.3, vis * f * (0.5 + 0.5 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4))));
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }

    if (kind === "gpt-vortex") {
      drawGPT(it, t, energy, dark);
      it.last = t;
      it.burst *= 0.91;
      return;
    }

    // Gemini nebula
    c.save();
    rounded(c, 0, 0, L, h, h / 2);
    c.clip();
    const pale = (hex, amount = 0.73) => {
      const num = parseInt(hex.slice(1), 16);
      const channels = [(num >> 16) & 255, (num >> 8) & 255, num & 255].map((x) =>
        Math.round(x + (255 - x) * amount)
      );
      return "rgb(" + channels.join(",") + ")";
    };
    const g = c.createLinearGradient(0, 0, L, h);
    const strength = 0.8 - energy * 0.1;
    const spectrum = ["#3186FF", "#08B962", "#FABC12", "#F94543"];
    const shade = it.sampleShade?.(renderNow) || [0, 0.015, 0.03, 0];
    spectrum.forEach((col, i) => g.addColorStop(i / 3, pale(col, strength + shade[i])));
    c.fillStyle = g;
    c.globalAlpha = 1;
    c.fillRect(0, 0, L, h);
    if (energy > 0.01) {
      for (let k = 0; k < 3; k++) {
        const phaseTime = it.geminiFlow || 0;
        const x = (0.2 + k * 0.3 + Math.sin(phaseTime * 0.62 + k * 2.1) * 0.16) * L;
        const y = (0.35 + Math.cos(t * 0.9 + k) * 0.27) * h;
        const rg = c.createRadialGradient(x, y, 1, x, y, Math.max(h * 1.4, L * 0.32));
        rg.addColorStop(0, ["#a7ecff", "#ffc2ec", "#ffdfac"][k] + "49");
        rg.addColorStop(1, "#fff0");
        c.globalAlpha = 0.6 + energy * 0.25;
        c.fillStyle = rg;
        c.fillRect(0, 0, L, h);
      }
      for (let i = 0; i < 22; i++) {
        const continuous = it.geminiFlow || 0;
        const phase = (i * 0.61803398875 + 1 - ((continuous * (0.17 + rnd(i, 2) * 0.045)) % 1)) % 1;
        const x = 6 + phase * Math.max(1, L - 12);
        const y = 7 + rnd(i, 8) * (h - 14) + Math.sin(continuous + i) * 1.7;
        const a = (0.52 + 0.48 * (0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.27))) * (0.8 + energy * 0.2);
        const size = 4.8 + rnd(i, 4) * 1.8 + energy * 0.4;
        const visibility = Math.min(1, Math.max(0, energy * 22 - i + 0.5)) * Math.min(1, phase * 14, (1 - phase) * 14);
        drawLogo(it, x, y, size, a * visibility);
      }
    }
    if (it.burst > 0.025) {
      const x = L - h / 2;
      const r = (1 - it.burst) * 25 + 3;
      c.globalAlpha = it.burst * 0.65;
      c.strokeStyle = "#fff";
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(x, h / 2, r, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
    c.globalAlpha = 1;
    it.last = t;
    it.burst *= 0.91;
  }

  function createRenderer({
    canvas,
    family = "其他模型",
    effort = 2,
    theme = "light",
    speed = 2.5,
    iconUrl,
    icons,
    host = canvas,
    reducedMotion = null,
    pauseWhenHidden = true,
    strict = false,
    customMatchers,
    ariaLabel,
    onError,
  } = {}) {
    if (!canvas || typeof canvas.getContext !== "function") {
      throw new TypeError("canvas must be an HTMLCanvasElement");
    }
    const doc = canvas.ownerDocument || (typeof document !== "undefined" ? document : null);
    const win = doc?.defaultView || (typeof window !== "undefined" ? window : null);
    if (win?.HTMLCanvasElement && !(canvas instanceof win.HTMLCanvasElement)) {
      throw new TypeError("canvas must be an HTMLCanvasElement");
    }
    const c = canvas.getContext("2d");
    if (!c) throw new Error("Canvas 2D unavailable");

    // Clean up any previous controller bound to this canvas to prevent duplicate rAF loops.
    const previous = instanceMap.get(canvas);
    if (previous) previous.destroy();

    if (typeof ariaLabel === "string" && ariaLabel.trim()) {
      canvas.setAttribute?.("role", "img");
      canvas.setAttribute?.("aria-label", ariaLabel.trim());
      canvas.removeAttribute?.("aria-hidden");
    } else if (!canvas.hasAttribute?.("aria-label") && !canvas.hasAttribute?.("aria-hidden")) {
      canvas.setAttribute?.("aria-hidden", "true");
    }

    const iconSource = icons || win?.LicyModelIcons || globalThis.LicyModelIcons || {};
    const reducedMedia = win?.matchMedia?.("(prefers-reduced-motion: reduce)") || null;
    const schemeMedia = win?.matchMedia?.("(prefers-color-scheme: dark)") || null;
    const nowFn = () => (win?.performance?.now ? win.performance.now() : Date.now());
    const rafFn = win?.requestAnimationFrame ? (cb) => win.requestAnimationFrame(cb) : null;
    const cancelRafFn = win?.cancelAnimationFrame ? (id) => win.cancelAnimationFrame(id) : null;

    let themeMode = theme === "dark" || theme === "auto" ? theme : "light";
    let resolvedDark = themeMode === "auto" ? Boolean(schemeMedia?.matches) : themeMode === "dark";
    let reducedOverride = reducedMotion == null ? null : Boolean(reducedMotion);
    let reducedActive = reducedOverride ?? Boolean(reducedMedia?.matches);
    let rate = clampSpeed(speed);
    let currentEffort = clampEffort(effort);
    let disposed = false;
    let request = 0;
    let clock = 0;
    let lastTime = nowFn();
    let stopped = false;
    let visible = true;
    let generation = 0;
    let resizeObs = null;
    let intersectObs = null;
    let usingWindowResize = false;

    const it = {
      c,
      e: host,
      can: canvas,
      w: 0,
      h: 0,
      d: 1,
      chosen: currentEffort / 3,
      visual: currentEffort / 3,
      burst: 0,
      last: 0,
      variant: 0,
      modelName: undefined,
      family: "其他模型",
      kind: "other-random",
      otherStyle: undefined,
    };

    const canAnimate = () =>
      !disposed &&
      !stopped &&
      !reducedActive &&
      (!pauseWhenHidden || (visible && !doc?.hidden)) &&
      canvas.isConnected !== false;

    function reportError(err) {
      if (typeof onError === "function") {
        try { onError(err); } catch { /* swallow consumer error */ }
      }
    }

    function paint() {
      if (disposed) return;
      drawFrame(it, clock, resolvedDark, reducedActive, nowFn(), doc);
    }

    function randomOther() {
      it.otherStyle =
        it.otherStyle === undefined
          ? Math.floor(Math.random() * 3)
          : (it.otherStyle + 1 + Math.floor(Math.random() * 2)) % 3;
    }

    function configure(name, url) {
      if (disposed) return;
      const changed = it.modelName !== name;
      it.modelName = name;
      const resolvedFamily = resolveProvider(name, { strict, customMatchers });
      const provider = getProviderDef(resolvedFamily);
      it.family = provider[0];
      it.kind = provider[3];
      if (changed && it.family === "其他模型") randomOther();
      it.sprite = undefined;
      it.whiteGrok = undefined;
      it.whiteGLM = undefined;

      const id = ++generation;
      const asset = url !== undefined ? url : iconSource[it.family]?.color;
      if (asset) {
        const cached = getCachedSprite(
          asset,
          doc,
          (spr) => {
            if (disposed || generation !== id) return;
            it.sprite = spr;
            paint();
          },
          (err) => {
            if (disposed || generation !== id) return;
            reportError(err);
          }
        );
        if (cached) it.sprite = cached;
      }

      if (changed) {
        for (const key of Object.keys(it)) {
          if (key.endsWith("Clock")) it[key] = clock;
        }
        it.geminiFlow = 0;
        it.lastRenderNow = nowFn();
      }
      paint();
    }

    function resize() {
      if (disposed) return;
      const w = canvas.clientWidth || 0;
      const h = canvas.clientHeight || 0;
      if (!w || !h) return;
      const d = Math.min(win?.devicePixelRatio || 1, 2);
      if (it.w === w && it.h === h && it.d === d && canvas.width === Math.round(w * d) && canvas.height === Math.round(h * d)) {
        return;
      }
      it.d = d;
      it.w = w;
      it.h = h;
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      paint();
    }

    function tick(now) {
      request = 0;
      if (!canAnimate()) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      clock += dt * rate;
      paint();
      if (canAnimate() && rafFn) request = rafFn(tick);
    }

    function sync() {
      if (request && cancelRafFn) cancelRafFn(request);
      request = 0;
      if (disposed) return;
      lastTime = nowFn();
      if (!canAnimate()) {
        if (canvas.isConnected === false) return;
        if (stopped || reducedActive) {
          it.visual = it.chosen;
          it.burst = 0;
        }
        paint();
      } else if (rafFn) {
        request = rafFn(tick);
      }
    }

    function onReducedChange() {
      if (reducedOverride === null) {
        reducedActive = Boolean(reducedMedia?.matches);
        sync();
      }
    }

    function onSchemeChange() {
      if (themeMode === "auto") {
        resolvedDark = Boolean(schemeMedia?.matches);
        paint();
      }
    }

    function onVisibilityChange() {
      if (pauseWhenHidden) sync();
    }

    function onWindowResize() {
      resize();
    }

    configure(family, iconUrl);

    if (typeof win?.ResizeObserver === "function") {
      resizeObs = new win.ResizeObserver(resize);
      resizeObs.observe(canvas);
    } else if (typeof win?.addEventListener === "function") {
      usingWindowResize = true;
      win.addEventListener("resize", onWindowResize);
    }

    if (pauseWhenHidden && typeof win?.IntersectionObserver === "function") {
      intersectObs = new win.IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === canvas) {
            visible = entry.isIntersecting;
            sync();
          }
        }
      });
      intersectObs.observe(canvas);
    }

    addMediaListener(reducedMedia, onReducedChange);
    addMediaListener(schemeMedia, onSchemeChange);
    doc?.addEventListener?.("visibilitychange", onVisibilityChange);

    resize();
    sync();

    const controller = Object.freeze({
      setEffort(value) {
        if (disposed) return;
        currentEffort = clampEffort(value);
        it.chosen = currentEffort / 3;
        if (stopped || reducedActive) it.visual = it.chosen;
        paint();
      },
      setModel(name, options = {}) {
        if (disposed) return;
        configure(name, options.iconUrl);
      },
      setTheme(value) {
        if (disposed) return;
        themeMode = value === "dark" || value === "auto" ? value : "light";
        resolvedDark = themeMode === "auto" ? Boolean(schemeMedia?.matches) : themeMode === "dark";
        paint();
      },
      setSpeed(value) {
        if (disposed) return;
        rate = clampSpeed(value);
      },
      setReducedMotion(value) {
        if (disposed) return;
        reducedOverride = value == null ? null : Boolean(value);
        reducedActive = reducedOverride ?? Boolean(reducedMedia?.matches);
        sync();
      },
      resize() {
        resize();
        sync();
      },
      pause() {
        if (disposed) return;
        stopped = true;
        sync();
      },
      resume() {
        if (disposed) return;
        stopped = false;
        sync();
      },
      getState() {
        const meta = getProviderMeta(it.family, resolvedDark ? "dark" : "light", {
          genericStyle: it.otherStyle,
        });
        return {
          family: it.family,
          modelName: it.modelName,
          kind: it.kind,
          effort: currentEffort,
          effortLabel: EFFORT_LEVELS[currentEffort],
          theme: themeMode,
          resolvedTheme: resolvedDark ? "dark" : "light",
          speed: rate,
          paused: stopped,
          visible,
          reduced: reducedActive,
          accent: meta.accent,
          genericStyle: it.family === "其他模型" ? it.otherStyle ?? 0 : null,
          destroyed: disposed,
        };
      },
      destroy() {
        if (disposed) return;
        disposed = true;
        removeMediaListener(reducedMedia, onReducedChange);
        removeMediaListener(schemeMedia, onSchemeChange);
        doc?.removeEventListener?.("visibilitychange", onVisibilityChange);
        if (usingWindowResize) win?.removeEventListener?.("resize", onWindowResize);
        generation++;
        if (request && cancelRafFn) cancelRafFn(request);
        request = 0;
        resizeObs?.disconnect();
        intersectObs?.disconnect();
        if (instanceMap.get(canvas) === controller) instanceMap.delete(canvas);
        c.clearRect(0, 0, canvas.width, canvas.height);
      },
    });

    instanceMap.set(canvas, controller);
    return controller;
  }

  return Object.freeze({
    providers: Object.freeze(PROVIDER_DEFS.map(([family]) => family)),
    EFFORT_LEVELS,
    resolveProvider,
    getProviderMeta,
    getInstance: (canvas) => (canvas ? instanceMap.get(canvas) || null : null),
    createRenderer,
    _internal: Object.freeze({
      defs: PROVIDER_DEFS,
      genericTitles: GENERIC_TITLES,
      genericAccents: GENERIC_ACCENTS,
      drawFrame,
      clampEffort,
      getCachedSprite,
    }),
  });
});
