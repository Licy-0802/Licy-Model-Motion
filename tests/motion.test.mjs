import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import motionDefault, {
  providers,
  EFFORT_LEVELS,
  resolveProvider,
  getProviderMeta,
  getInstance,
  createRenderer,
  LicyModelIcons,
} from "../src/index.mjs";

const require = createRequire(import.meta.url);

function makeMockCanvas({ withRoundRect = true } = {}) {
  let clears = 0;
  const ctx = {
    canvas: null,
    globalAlpha: 1,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    globalCompositeOperation: "source-over",
    setTransform() {},
    clearRect() { clears++; },
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arcTo() {},
    arc() {},
    quadraticCurveTo() {},
    clip() {},
    save() {},
    restore() {},
    fill() {},
    stroke() {},
    fillRect() {},
    drawImage() {},
    translate() {},
    rotate() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
  };
  if (withRoundRect) ctx.roundRect = function () {};
  const attrs = new Map();
  const styles = new Map();
  const canvas = {
    clientWidth: 300,
    clientHeight: 32,
    width: 0,
    height: 0,
    isConnected: true,
    ownerDocument: {
      hidden: false,
      defaultView: null,
      createElement() { return makeMockCanvas({ withRoundRect }); },
      addEventListener() {},
      removeEventListener() {},
    },
    style: {
      setProperty(k, v) { styles.set(k, v); },
      getPropertyValue(k) { return styles.get(k) || ""; },
    },
    getContext(kind) { return kind === "2d" ? ctx : null; },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    removeAttribute(k) { attrs.delete(k); },
    hasAttribute(k) { return attrs.has(k); },
    getAttribute(k) { return attrs.get(k) ?? null; },
    _clears: () => clears,
    _attrs: attrs,
  };
  ctx.canvas = canvas;
  return canvas;
}

test("SSR-safe ESM and CJS imports expose matching API", () => {
  const cjs = require("../src/motion.js");
  const cjsIcons = require("../src/brand-icons.js");
  assert.equal(providers.length, 9);
  assert.deepEqual(EFFORT_LEVELS, ["Low", "Medium", "High", "XHigh"]);
  assert.equal(cjs.providers.length, 9);
  assert.equal(typeof motionDefault.createRenderer, "function");
  assert.equal(Object.keys(LicyModelIcons).length, 8);
  assert.deepEqual(Object.keys(cjsIcons), Object.keys(LicyModelIcons));
});

test("resolveProvider maps real API model IDs accurately", () => {
  const cases = [
    ["gemini-2.5-pro", "Gemini"],
    ["google/gemma-3-27b", "Gemini"],
    ["gpt-4o", "GPT"],
    ["openai/o3-mini", "GPT"],
    ["codex-latest", "GPT"],
    ["claude-3.7-sonnet", "Claude"],
    ["anthropic.claude-opus-4", "Claude"],
    ["deepseek-r1", "DeepSeek"],
    ["qwen3-max", "Qwen"],
    ["qwq-32b", "Qwen"],
    ["glm-4.5", "GLM"],
    ["zhipu/chatglm", "GLM"],
    ["minimax-m1", "MiniMax"],
    ["grok-3", "Grok"],
    ["xai/grok-4-fast", "Grok"],
    ["my-unknown-model", "其他模型"],
    ["studio-foo-o2", "其他模型"],
    ["", "其他模型"],
  ];
  for (const [id, expected] of cases) {
    assert.equal(resolveProvider(id), expected, `expected ${id} -> ${expected}`);
  }
  assert.equal(resolveProvider("gemini-2.5-pro", { strict: true }), "其他模型");
  assert.equal(resolveProvider("Gemini", { strict: true }), "Gemini");
  assert.equal(
    resolveProvider("acme-star", { customMatchers: [{ family: "Qwen", test: /^acme-/i }] }),
    "Qwen"
  );
});

test("getProviderMeta returns theme-aware accent and monochrome flag", () => {
  assert.equal(getProviderMeta("gpt-4o", "light").accent, "#171717");
  assert.equal(getProviderMeta("gpt-4o", "dark").accent, "#f1f1f1");
  assert.equal(getProviderMeta("gpt-4o", "light").monochrome, true);
  assert.equal(getProviderMeta("claude-3.7-sonnet", "light").monochrome, false);
  assert.equal(getProviderMeta("gemini-2.5-pro", "light").accent, "#2869d8");
});

test("createRenderer handles effort names/bounds, roundRect fallback, duplicate mount and destroy", () => {
  const canvas = makeMockCanvas({ withRoundRect: false });
  const r1 = createRenderer({ canvas, family: "gemini-2.5-pro", effort: "high", speed: NaN });
  assert.equal(getInstance(canvas), r1);
  assert.equal(r1.getState().family, "Gemini");
  assert.equal(r1.getState().effort, 2);
  assert.equal(r1.getState().effortLabel, "High");
  assert.equal(r1.getState().speed, 2.5);
  assert.equal(canvas.getAttribute("aria-hidden"), "true");

  r1.setEffort("xhigh");
  assert.equal(r1.getState().effort, 3);
  r1.setEffort(NaN);
  assert.equal(r1.getState().effort, 0);
  r1.setEffort(99);
  assert.equal(r1.getState().effort, 3);

  // Re-mounting same canvas safely destroys previous instance.
  const r2 = createRenderer({ canvas, family: "claude-3.7-sonnet", effort: "low", ariaLabel: "Claude effort" });
  assert.equal(r1.getState().destroyed, true);
  assert.equal(getInstance(canvas), r2);
  assert.equal(canvas.getAttribute("aria-label"), "Claude effort");
  assert.equal(r2.getState().family, "Claude");
  assert.equal(r2.getState().effort, 0);

  r2.setTheme("dark");
  assert.equal(r2.getState().resolvedTheme, "dark");
  r2.setReducedMotion(true);
  assert.equal(r2.getState().reduced, true);
  r2.pause();
  assert.equal(r2.getState().paused, true);
  r2.destroy();
  r2.destroy();
  assert.equal(getInstance(canvas), null);
  assert.equal(r2.getState().destroyed, true);
});
