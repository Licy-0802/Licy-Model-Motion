# Licy Model Motion

**[在线体验九款动效](https://licy-0802.github.io/Licy-Model-Motion/)**

**为不同 AI 模型打造具有品牌辨识度的推理等级动效。**

一个轻量、独立的 Canvas 视觉组件及其互动展示页。不需要 API Key、不调用模型、无需服务端。

![九款模型动效展示](preview.png)

## 特性

- Gemini 彩虹星云、GPT 深银雾星标、Claude 晨曦星尘、DeepSeek 蓝鲸星海、Qwen 星云棱镜、GLM 黑曜光场、MiniMax 红曜琉璃、Grok 黑洞余辉。
- 未识别的模型在暖金、青瓷、珠光三款通用样式中随机选择；移动推理等级时保持当前样式。
- Low / Medium / High / XHigh 档位、亮色和深色模式、速度控制、暂停以及系统减少动效设置。
- 纯原生 JavaScript、CSS、Canvas，无外部运行时依赖。

## 体验

双击项目里的 `index.html`，即可打开完整互动展示。也可通过任何静态文件服务查看。
此项目只实现视觉组件，不控制真实模型的推理参数，不是 Antigravity 安装插件。

## 在你的界面中使用

将 `src/brand-icons.js` 和 `src/motion.js` 引入页面，提供有明确宽高的 Canvas：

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
  motion.setEffort(3); // 0–3 对应 Low–XHigh
  motion.setModel('Claude');
  // motion.setTheme('dark');
  // motion.pause(); motion.resume();
  // motion.destroy(); // 卸载组件时调用
</script>
```

也可在创建时传入 `iconUrl`，或使用 `setModel(name, { iconUrl })` 指定自己的图标。仅供视觉集成；应由宿主应用处理真实模型和推理参数。

## 集成与测试

直接复制两个脚本并按示例顺序加载，无需构建。展示页 CSS 仅供演示，宿主自行设置画布尺寸和控件样式。使用支持 Canvas 2D、roundRect 和 ResizeObserver 的现代浏览器。

- `LicyModelMotion.providers` 列出可用名称。传入区分大小写的系列名（例如 GPT），具体版本名由宿主映射。未知名称首次随机，换为另一未知名称时避开上一款。
- `setEffort(0…3)` 四舍五入并限制档位，`setTheme('light' | 'dark')` 控制画布配色，`setSpeed(0.25…4)` 默认 2.5 倍。可传 `host` 元素接收 CSS 变量 `--pos`，默认写入画布。
- `pause()` 和系统减少动效都会停止连续绘制，仍响应档位和尺寸变化。`resume()` 遵循系统设置。卸载时调用 `destroy()`。
- 可省略图标脚本并传入自有同源图片。GLM 和 Grok 将图标处理为白色剪影，通用款使用内置图形。展示页中的版本名仅作示例。

双击 `tests/renderer.html`，或在项目根目录运行 `python3 -m http.server 18746 --bind 127.0.0.1` 后访问 [展示页](http://127.0.0.1:18746/) 和 [测试页](http://127.0.0.1:18746/tests/renderer.html)。分别在正常和减少动效下刷新测试页，应显示 PASS。

## License

原创代码以 [MIT](LICENSE) 发布。图标与参考项目的许可见 [第三方声明](THIRD_PARTY_NOTICES.md)。

**品牌声明：** 各模型名称与 Logo 归各自权利人所有，仅用于模型识别。本声明不能替代所需授权。本项目与相关厂商无官方关联。如权利人认为项目包含侵权或不符合品牌规范的内容，请通过 GitHub Issues 联系维护者，我们会及时核实并调整或删除。

See [English README](README.en.md).
