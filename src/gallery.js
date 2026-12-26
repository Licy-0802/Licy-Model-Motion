/* Interactive 9-card gallery for Licy Model Motion — MIT; see LICENSE and THIRD_PARTY_NOTICES.md. */
(() => {
  const gallery = document.querySelector("[data-licy-gallery]");
  if (!gallery || !window.LicyModelMotion) return;

  const brandLogos = window.LicyModelIcons ?? {};
  const { _internal, EFFORT_LEVELS: levels } = window.LicyModelMotion;
  const defs = _internal.defs;
  const drawFrame = _internal.drawFrame;
  const genericTitles = _internal.genericTitles;
  const genericAccents = _internal.genericAccents;
  const cn = ["低", "中", "高", "极高"];
  const items = [];
  let paused = false;
  let themeDark = false;
  let motionSpeed = 2.5;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function buildSprite(it, ready) {
    const icon = brandLogos[it.family];
    if (!icon) return;
    const cached = _internal.getCachedSprite(icon.color, document, (spr) => {
      it.sprite = spr;
      ready();
    });
    if (cached) {
      it.sprite = cached;
      ready();
    }
  }

  function renderItem(it, t) {
    drawFrame(it, t, themeDark, reduced.matches, performance.now(), document);
  }

  for (const [family, mark, title, kind, palette, models] of defs) {
    const e = document.createElement("section");
    e.className = "card";
    e.dataset.kind = kind;
    e.style.setProperty("--accent", palette[2]);
    const branded = brandLogos[family];
    const header = branded
      ? '<img alt="' + family + '" src="' + branded.color + '">'
      : mark;
    const options = models.map((x) => "<option>" + x + "</option>").join("");
    e.innerHTML =
      '<div class="cardtop"><div class="brand"><span class="mark ' +
      (["GPT", "Grok", "GLM"].includes(family) ? "monochrome" : "") +
      '">' +
      header +
      "</span>" +
      family +
      '</div><span class="family">' +
      title +
      '</span></div><div class="head"><div class="bars">' +
      [6, 10, 14, 18]
        .map((h) => '<i style="height:' + h + 'px"></i>')
        .join("") +
      '</div><div><div class="level"></div><div class="model"></div></div><span class="count"></span></div><div class="rail"><canvas class="fx" aria-hidden="true"></canvas><div class="ticks"></div><div class="knob-track"><div class="thumb"></div></div><input aria-label="' +
      family +
      ' 推理强度" type="range" min="0" max="3" step="1" value="2"></div><div class="labels">' +
      levels
        .map((l, i) => '<button type="button" data-index="' + i + '">' + l + "</button>")
        .join("") +
      '</div><div class="foot"><span>模型 Logo 粒子</span><select aria-label="' +
      family +
      ' 模型">' +
      options +
      "</select></div>";
    gallery.append(e);

    if (["GPT", "DeepSeek", "Qwen"].includes(family)) {
      e.querySelector(".foot").firstChild.textContent =
        family === "GPT"
          ? "透明银灰 / 稀疏黑色标志"
          : family === "DeepSeek"
            ? "蓝色鲸鱼 Logo 星尘"
            : "蓝紫渐变 / 微型 Logo 流动";
    }
    if (family === "GLM") e.querySelector(".foot").firstChild.textContent = "黑曜玻璃 / 白色 Logo";
    if (family === "MiniMax") e.querySelector(".foot").firstChild.textContent = "深酒红玻璃 / 红橙 Logo";
    if (family === "Grok") e.querySelector(".foot").firstChild.textContent = "深邃空间 / 黑洞光晕";

    const range = e.querySelector("input");
    const can = e.querySelector("canvas");
    const ctx = can.getContext("2d");
    const sel = e.querySelector("select");
    e.querySelector(".ticks").innerHTML = levels
      .map((_, i) => '<span class="tick" style="--x:' + (100 * i) / 3 + '%"></span>')
      .join("");

    const it = {
      e,
      range,
      can,
      c: ctx,
      palette,
      kind,
      family,
      sel,
      level: 2,
      visual: 2 / 3,
      chosen: 2 / 3,
      burst: 0,
      last: 0,
      w: 0,
      h: 0,
      d: 1,
    };
    items.push(it);
    buildSprite(it, () => renderItem(it, it.last || 0));

    function apply(i, notify = true) {
      i = +i;
      if (it.level !== i && notify) {
        it.burst = 1;
        const lab = e.querySelector(".level");
        if (!reduced.matches) {
          lab.animate(
            [
              { opacity: 0.3, transform: "translateY(3px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 220, easing: "ease-out" }
          );
        }
      }
      it.level = i;
      it.chosen = i / 3;
      if (paused || reduced.matches) {
        it.visual = it.chosen;
        it.burst = 0;
      }
      range.value = i;
      range.setAttribute("aria-valuetext", levels[i]);
      e.querySelector(".level").textContent = cn[i];
      e.dataset.level = i;
      e.querySelector(".count").textContent = i + 1 + "/4";
      e.querySelectorAll(".bars i").forEach((el, j) => el.classList.toggle("on", j <= i));
      e.querySelectorAll(".labels button").forEach((el, j) => el.classList.toggle("current", j === i));
      e.querySelectorAll(".tick").forEach((el, j) => el.classList.toggle("on", j <= i));
      renderItem(it, it.last || 0);
    }

    it.apply = apply;
    range.addEventListener("input", () => apply(range.value));
    e.querySelectorAll(".labels button").forEach((b) => {
      b.onclick = () => apply(b.dataset.index);
    });

    function geminiShade(idx) {
      return [0, 1, 2, 3].map((i) => ((idx + i) % 3) * 0.015);
    }

    function sampleGeminiShade(item, now) {
      const g = item.geminiColor;
      if (!g) return geminiShade(0);
      const u = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - g.start) / 260));
      const k = 1 - Math.pow(1 - u, 3);
      return g.from.map((a, j) => a + (g.to[j] - a) * k);
    }

    function randomOther() {
      const prev = it.otherStyle;
      const choice =
        prev === undefined
          ? Math.floor(Math.random() * 3)
          : (prev + 1 + Math.floor(Math.random() * 2)) % 3;
      it.otherStyle = choice;
      const accents = themeDark ? genericAccents.dark : genericAccents.light;
      e.querySelector(".family").textContent = "随机 · " + genericTitles[choice];
      e.querySelector(".foot").firstChild.textContent = genericTitles[choice];
      e.style.setProperty("--accent", accents[choice]);
      if (prev !== undefined && !reduced.matches) {
        can.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
      }
      renderItem(it, it.last || 0);
    }

    if (family === "其他模型") {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = "随机换款";
      b.className = "random-preview";
      b.onclick = randomOther;
      e.querySelector(".foot").insertBefore(b, sel);
      it.randomOther = randomOther;
    }

    function model() {
      const label = e.querySelector(".model");
      const next =
        (family === "其他模型" || sel.value.toLowerCase().startsWith(family.toLowerCase())
          ? ""
          : family + " ") + sel.value;
      const idx = sel.selectedIndex;
      const changed = it.variant !== undefined && it.variant !== idx;
      if (family === "Gemini") {
        const now = performance.now();
        const current = sampleGeminiShade(it, now);
        const target = geminiShade(idx);
        it.geminiColor = {
          from: it.variant === undefined ? target : current,
          to: target,
          start: now,
        };
        if (changed && !reduced.matches) {
          const currentOpacity = Number(getComputedStyle(label).opacity);
          it.modelMotion?.cancel();
          label.textContent = next;
          it.modelMotion = label.animate(
            [
              { opacity: Math.min(0.85, currentOpacity), transform: "translateY(1px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 160, easing: "cubic-bezier(.2,.8,.2,1)" }
          );
        } else {
          label.textContent = next;
        }
      } else {
        label.textContent = next;
        it.burst = 0.9;
      }
      it.variant = idx;
      const accent =
        family === "Gemini"
          ? "#2869d8"
          : family === "GPT" || family === "Grok" || family === "GLM"
            ? themeDark ? "#f1f1f1" : "#171717"
            : family === "MiniMax"
              ? "#D63B3B"
              : palette[(idx + 2) % 3];
      e.style.setProperty("--accent", accent);
      if (family === "其他模型" && (changed || it.otherStyle === undefined)) randomOther();
      if (family === "Gemini" && changed && reduced.matches) renderItem(it, it.last || 0);
    }

    if (family === "Gemini") it.sampleShade = (now) => sampleGeminiShade(it, now);
    sel.onchange = model;
    model();
    apply(2, false);
    new ResizeObserver(() => {
      const w = can.clientWidth;
      const h = can.clientHeight;
      const d = Math.min(devicePixelRatio || 1, 2);
      can.width = Math.round(w * d);
      can.height = Math.round(h * d);
      it.w = w;
      it.h = h;
      it.d = d;
      renderItem(it, it.last || 0);
    }).observe(can);
  }

  let last = performance.now();
  let clock = 0;
  let paintLast = 0;
  let rafId = 0;

  function frame(now) {
    rafId = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden && !reduced.matches) {
      if (!paused) clock += dt * motionSpeed;
      if (now - paintLast > 15) {
        items.forEach((i) => {
          if (
            !paused ||
            (i.family === "Gemini" &&
              (Math.abs(i.visual - i.chosen) > 0.001 ||
                now - (i.geminiColor?.start ?? 0) < 280))
          ) {
            renderItem(i, clock);
          }
        });
        paintLast = now;
      }
    }
    if (!reduced.matches) rafId = requestAnimationFrame(frame);
  }

  function syncGallery() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    last = performance.now();
    if (reduced.matches) {
      items.forEach((i) => {
        i.burst = 0;
        renderItem(i, clock);
      });
    } else {
      rafId = requestAnimationFrame(frame);
    }
  }

  if (typeof reduced.addEventListener === "function") reduced.addEventListener("change", syncGallery);
  else if (typeof reduced.addListener === "function") reduced.addListener(syncGallery);
  syncGallery();

  const maxBtn = document.querySelector("#max");
  const midBtn = document.querySelector("#mid");
  const modeBtn = document.querySelector("#mode");
  const speedBtn = document.querySelector("#speed");
  const pauseBtn = document.querySelector("#pause");

  if (maxBtn) maxBtn.onclick = () => items.forEach((i) => i.apply(3));
  if (midBtn) midBtn.onclick = () => items.forEach((i) => i.apply(1));
  if (modeBtn) {
    modeBtn.onclick = (e) => {
      themeDark = !themeDark;
      document.body.classList.toggle("dark", themeDark);
      e.target.textContent = themeDark ? "浅色预览" : "深色预览";
      items.forEach((i) => {
        if (["GPT", "GLM", "Grok"].includes(i.family)) {
          i.e.style.setProperty("--accent", themeDark ? "#f1f1f1" : "#171717");
        }
        if (i.family === "其他模型") {
          i.e.style.setProperty(
            "--accent",
            (themeDark ? genericAccents.dark : genericAccents.light)[i.otherStyle ?? 0]
          );
        }
        renderItem(i, i.last);
      });
    };
  }
  if (speedBtn) {
    speedBtn.onclick = (e) => {
      motionSpeed = motionSpeed === 2.5 ? 4 : motionSpeed === 4 ? 1 : 2.5;
      e.target.textContent = "动效 " + motionSpeed + "×";
    };
  }
  if (pauseBtn) {
    pauseBtn.onclick = (e) => {
      paused = !paused;
      if (paused) {
        items.forEach((i) => {
          i.visual = i.chosen;
          i.burst = 0;
          renderItem(i, clock);
        });
      }
      e.target.textContent = paused ? "恢复动效" : "暂停动效";
    };
  }
})();
