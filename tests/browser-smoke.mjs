#!/usr/bin/env node
// Optional headless Chrome verification for Licy-Model-Motion (uses a temporary profile).
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chrome = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      if (urlPath === "/favicon.ico") { res.writeHead(204); res.end(); return; }
      const filePath = path.join(rootDir, urlPath === "/" ? "index.html" : urlPath);
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath)) {
        res.writeHead(404); res.end("Not found"); return;
      }
      res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}

(async () => {
  const { server, url } = await startServer();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "licy-mm-chrome-"));
  const proc = spawn(chrome, [
    "--headless=new", "--no-first-run", "--no-default-browser-check",
    "--disable-background-networking", "--remote-debugging-port=0",
    `--user-data-dir=${profileDir}`, "--window-size=1440,960", "about:blank",
  ], { stdio: "ignore" });
  try {
    const portfile = path.join(profileDir, "DevToolsActivePort");
    for (let i = 0; i < 100 && !fs.existsSync(portfile); i++) await delay(100);
    const port = fs.readFileSync(portfile, "utf8").split("\n")[0];
    const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let uid = 0;
    const pending = new Map();
    const errors = [];
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) {
        const { resolve, reject } = pending.get(m.id);
        pending.delete(m.id);
        m.error ? reject(new Error(m.error.message)) : resolve(m.result);
      } else if (m.method === "Runtime.exceptionThrown") {
        errors.push(m.params.exceptionDetails.text + " " + (m.params.exceptionDetails.exception?.description || ""));
      }
    };
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++uid;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const ev = async (expression) => {
      const r = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
      return r.result.value;
    };
    await call("Page.enable");
    await call("Runtime.enable");

    // 1. Existing renderer smoke test page
    await call("Page.navigate", { url: `${url}/tests/renderer.html` });
    for (let i = 0; i < 50; i++) {
      const txt = await ev(`document.getElementById("result")?.textContent || ""`);
      if (txt.startsWith("PASS") || txt.startsWith("FAIL")) break;
      await delay(100);
    }
    const rendererOut = await ev(`document.getElementById("result").textContent`);
    assert.ok(rendererOut.startsWith("PASS"), rendererOut);
    console.log("PASS tests/renderer.html:", rendererOut);

    // 2. Duplicate mount, orphan cleanup, offscreen pause, bad iconUrl, roundRect fallback
    const extra = await ev(`(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      const orig = CanvasRenderingContext2D.prototype.clearRect;
      const counts = new Map();
      CanvasRenderingContext2D.prototype.clearRect = function(...a) {
        counts.set(this.canvas, (counts.get(this.canvas) || 0) + 1);
        return orig.apply(this, a);
      };
      const c = document.createElement("canvas");
      c.style.cssText = "width:280px;height:32px;display:block;";
      document.body.appendChild(c);
      const r1 = LicyModelMotion.createRenderer({ canvas: c, family: "gemini-2.5-pro" });
      const r2 = LicyModelMotion.createRenderer({ canvas: c, family: "claude-3.7-sonnet" });
      const r1Destroyed = r1.getState().destroyed;
      r2.destroy();
      counts.set(c, 0);
      await sleep(250);
      const afterDestroy = counts.get(c) || 0;
      c.remove();

      const c2 = document.createElement("canvas");
      c2.style.cssText = "width:280px;height:32px;display:block;";
      document.body.appendChild(c2);
      const r3 = LicyModelMotion.createRenderer({ canvas: c2, family: "deepseek-r1" });
      await sleep(100);
      c2.remove();
      counts.set(c2, 0);
      await sleep(250);
      const orphanClears = counts.get(c2) || 0;
      r3.destroy();

      const box = document.createElement("div");
      box.style.cssText = "margin-top:3200px;";
      document.body.appendChild(box);
      const off = document.createElement("canvas");
      off.style.cssText = "width:280px;height:32px;display:block;";
      box.appendChild(off);
      const r4 = LicyModelMotion.createRenderer({ canvas: off, family: "qwen3-max" });
      await sleep(200);
      counts.set(off, 0);
      await sleep(300);
      const offClears = counts.get(off) || 0;
      r4.destroy();
      box.remove();

      let errFired = false;
      const c3 = document.createElement("canvas");
      c3.style.cssText = "width:280px;height:32px;display:block;";
      document.body.appendChild(c3);
      const r5 = LicyModelMotion.createRenderer({
        canvas: c3, family: "gpt-4o", iconUrl: "/__missing__.svg", onError: () => { errFired = true; }
      });
      await sleep(250);
      r5.destroy();
      c3.remove();

      CanvasRenderingContext2D.prototype.clearRect = orig;
      return { r1Destroyed, afterDestroy, orphanClears, offClears, errFired };
    })()`);
    assert.equal(extra.r1Destroyed, true, "duplicate mount destroys previous");
    assert.equal(extra.afterDestroy, 0, "no redraw after destroy");
    assert.equal(extra.orphanClears, 0, "orphan canvas stops rAF");
    assert.equal(extra.offClears, 0, "offscreen canvas pauses rAF");
    assert.equal(extra.errFired, true, "bad iconUrl triggers onError");
    console.log("PASS lifecycle guards:", extra);

    // 3. 9-card gallery
    await call("Page.navigate", { url: `${url}/index.html` });
    await delay(450);
    assert.equal(await ev(`document.querySelectorAll(".card canvas").length`), 9);
    console.log("PASS index.html (9 cards)");

    // 4. Vanilla auto-match example
    await call("Page.navigate", { url: `${url}/examples/vanilla-esm.html` });
    await delay(300);
    assert.equal(await ev(`document.getElementById("out-family").textContent`), "Gemini");
    await ev(`(() => { const i = document.getElementById("model-input"); i.value = "deepseek-r1"; i.dispatchEvent(new Event("input")); })()`);
    assert.equal(await ev(`document.getElementById("out-family").textContent`), "DeepSeek");
    console.log("PASS examples/vanilla-esm.html");

    // 5. Web component example
    await call("Page.navigate", { url: `${url}/examples/web-component.html` });
    await delay(300);
    assert.equal(await ev(`document.getElementById("el-main").getState().family`), "Claude");
    assert.equal(await ev(`document.getElementById("el-main").getState().effortLabel`), "High");
    await ev(`document.querySelector('[data-model="qwen3-max"]').click()`);
    assert.equal(await ev(`document.getElementById("el-main").getState().family`), "Qwen");
    console.log("PASS examples/web-component.html");

    assert.deepEqual(errors, [], `runtime errors: ${errors.join("; ")}`);
    console.log("PASS 0 runtime errors");
    ws.close();
  } finally {
    proc.kill();
    await delay(250);
    server.close();
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
