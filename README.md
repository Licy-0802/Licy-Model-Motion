# Licy Model Motion

**[在线体验九款动效](https://licy-0802.github.io/Licy-Model-Motion/)** · **[English](README.en.md)**

为不同 AI 模型提供具有品牌辨识度的推理等级 Canvas 动效组件，零运行时依赖，支持自动识别真实模型 ID、深浅色与系统跟随、离屏自动暂停、无障碍减弱动效及 TypeScript 类型。不需要 API Key，不调用模型，无需服务端。

![九款模型动效展示](preview.png)

## 特性

- **9 套视觉动效**：Gemini 彩虹星云、GPT 深银雾星标、Claude 晨曦星尘、DeepSeek 蓝鲸星海、Qwen 星云棱镜、GLM 黑曜光场、MiniMax 红曜琉璃、Grok 黑洞余辉，以及未识别模型的 3 款通用随机样式（暖金、青瓷、珠光）。
- **模型 ID 自动识别**：直接传入 `gemini-2.5-pro`、`gpt-4o`、`o3-mini`、`claude-3.7-sonnet`、`deepseek-r1`、`qwen3-max`、`glm-4.5`、`minimax-m1`、`grok-3` 等常见模型 ID 即可匹配对应品牌与配色；也支持 `strict: true` 与 `customMatchers`。
- **完整生命周期保护**：重复挂载同一 `<canvas>` 自动销毁旧实例；节点脱离 DOM 或滚出视口时自动停止 `requestAnimationFrame`；切后台暂停并重置时钟防跳帧；无 `roundRect` 的旧浏览器自动回退路径绘制。
- **多种接入方式**：原生 `<script>`、CommonJS、ESM、可选 Web Component `<licy-model-motion>`，附带完整 `types/index.d.ts`。

## 快速接入

### 1. 原生 `<script>`（无构建）

```html
<canvas id="effort" style="width:320px;height:32px"></canvas>
<script src="./src/brand-icons.js"></script>
<script src="./src/motion.js"></script>
<script>
  const motion = LicyModelMotion.createRenderer({
    canvas: document.getElementById("effort"),
    family: "gemini-2.5-pro", // 系列名或真实模型 ID 均可
    effort: "high",           // 0–3 或 'low' | 'medium' | 'high' | 'xhigh'
    theme: "auto",            // 'light' | 'dark' | 'auto'
    speed: 2.5,
  });
  motion.setEffort(3);
  motion.setModel("claude-3.7-sonnet");
  // 组件卸载时调用
  // motion.destroy();
</script>
```

### 2. ESM / CJS（React、Vue、Vite、Next.js SSR 安全）

```js
import { createRenderer, resolveProvider, getProviderMeta, LicyModelIcons } from "licy-model-motion";
// 仅在客户端挂载后调用 createRenderer；SSR 导入不会访问 window/document。
const controller = createRenderer({ canvas, family: "deepseek-r1", effort: 2, icons: LicyModelIcons });
// 卸载时：controller.destroy();
```

### 3. Web Component `<licy-model-motion>`

```html
<licy-model-motion model="claude-3.7-sonnet" effort="high" theme="auto"></licy-model-motion>
<script src="./src/brand-icons.js"></script>
<script src="./src/motion.js"></script>
<script src="./src/element.js"></script>
```

## API 速查

| API | 用途 |
| --- | --- |
| `providers` / `EFFORT_LEVELS` | 可用品牌系列名与档位标签（`Low`..`XHigh`） |
| `resolveProvider(name, opts?)` | 将真实模型 ID 解析为品牌系列名（支持 `strict`、`customMatchers`） |
| `getProviderMeta(name, theme?)` | 获取 `{ family, kind, accent, monochrome }` 供宿主联动控件配色 |
| `getInstance(canvas)` | 获取当前绑定到指定 canvas 的控制器实例 |
| `setEffort(value)` | 接受 `0..3` 或 `'low' \| 'medium' \| 'high' \| 'xhigh'`，自动钳位并同步 `--pos` |
| `setModel(name, { iconUrl }?)` | 切换模型（未知模型切换不同名称时会避开上一款通用样式） |
| `setTheme('light' \| 'dark' \| 'auto')` | 切换画布配色，`auto` 跟随系统深浅色 |
| `setSpeed(0.25..4)` | 设置动效倍速（默认 `2.5`） |
| `setReducedMotion(bool \| null)` | 手动覆盖减弱动效，`null` 跟随系统 `prefers-reduced-motion` |
| `resize()` / `pause()` / `resume()` | 手动重算尺寸 / 暂停 / 恢复（遵循系统减弱动效） |
| `getState()` / `destroy()` | 读取当前状态快照 / 销毁监听、定时器并清空画布 |

可选构造参数：`host`（接收 `--pos` CSS 变量的目标元素）、`icons`（自定义图标映射）、`iconUrl`（自定义图标地址）、`pauseWhenHidden`（默认 `true`，离屏/隐藏自动暂停）、`ariaLabel`（无障碍描述；默认按纯装饰加 `aria-hidden="true"`）、`onError`（图标加载失败回调）。

## 示例与验证

```bash
npm test          # Node 单测（SSR、品牌识别、边界钳位、兼容性与生命周期）
npm run test:browser  # Headless Chrome 冒烟测试（需要本机 Chrome）
```

静态预览：

```bash
python3 -m http.server 18746 --bind 127.0.0.1
```

- 9 卡片互动展示页：http://127.0.0.1:18746/
- 真实模型 ID 自动匹配示例：http://127.0.0.1:18746/examples/vanilla-esm.html
- Web Component 示例：http://127.0.0.1:18746/examples/web-component.html
- 浏览器渲染冒烟页：http://127.0.0.1:18746/tests/renderer.html

## License

原创代码以 [MIT](LICENSE) 发布。图标与参考项目的许可见 [第三方声明](THIRD_PARTY_NOTICES.md)。

**品牌声明：** 各模型名称与 Logo 归各自权利人所有，仅用于模型识别。本项目与相关厂商无官方关联。如权利人认为项目包含侵权或不符合品牌规范的内容，请通过 GitHub Issues 联系维护者，我们会及时核实并调整或删除。
