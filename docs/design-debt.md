# 《鉴真台》设计规范债清单（清债结果与结论）

> 全部数字来自 **项目自己的检测器实跑**（`taste-skill/scripts/gate.mjs`），不是估算。
>
> | 页面 | 起点 | 现在 | 说明 |
> |---|---|---|---|
> | `index.html`（门户） | 45 | **18** | 已清 27 条 |
> | `workbench.html`（工具） | 21 | **16** | 其中 5 条是我加的免责条引起的，已修；其余是"营销页规则套工具页"的错配 |
>
> 旧的 `.taste-skill/detect.json`（2026-12-11，146 条）**已过期**，不要再看它。
> 闸门状态：`GATE: DONE`（用户口头确认，剩余 18 条记录在 `.taste-skill/gate.json`）。

---

## 一、已修掉的 27 条

| 检查 | 问题 | 修法 |
|---|---|---|
| `text-contrast` | 白卡片里「长辈防骗三句话」被 `.ground-inverse p` 染成 `#d8dbd7`，白底 **1.4:1**，几乎看不见 | 特指度覆盖为 `#525850` |
| `off-viewport` | `.skip-link` 用 `left:-9999px`，320px 宽下越界 | 改 `clip-path:inset(50%)` 隐藏法 |
| `tap-size` ×2 | 长辈链接 176×25px、页脚链接列过小 | 手机端 `min-height:44px` |
| `section-air` | 页脚 CTA 上方一条 94% 宽的横线 | 删线，用留白 |
| `nesting` | `card > card__panel > elder-preview` 三层套盒，内层还有黑边 | 合并为一层 |
| `button-styles` | 主按钮 44 / 52px 两个尺码 | `.btn--xl` 继承 44px |
| `cta` | 最后一屏结尾没按钮 | 加「现在去查一条拿不准的消息」 |
| `row-lines` ×3、`split-pair` ×3、`off-grid` ×1 | 页面有两套左边线（容器在 80，内容在 120） | `.wrap` 从 `max-width:1280 + padding 40` 改成 `max-width:1200 + padding 0`；内容位置不变，视觉零位移 |
| `container-edges` ×3 | `<footer>` 缺 `closing` 类；hero 缺 `.hero-text`；页脚 `.wrap` 有 3 个子元素 | 逐个补齐结构契约（页脚合并为「行动区 + 法务行」两段） |
| `centre-axis` ×3 | `.hvc__n` 用 `text-align:center`，手机端偏离中轴 | 改 `inline-flex` 居中，视觉等价 |
| `hero-fill` / `hero-screen` | 首屏高度算错，下一屏标题露头 | hero 改 `calc(100svh - 65px)`，正好占满首屏 |
| `hero-enter` | 首屏没有入场 | 补 `html.m-enter` + 640ms 上浮（尊重 reduced-motion） |
| `focus-visible` | 无统一焦点环；焦点可能被吸顶导航盖住 | 全局 `:focus-visible` 2px 蓝环 + `scroll-padding-top:88px` |
| `text-only` | 最后一个 section 只有文字 | FAQ 标题旁加一个 1.5px 单线图标 |
| 其他 | `.hero__proof` 的 `border-left:2px`（craft-floor 明令禁单侧彩条）、`data-moment` 残留 | 去掉彩条；去掉 `data-moment` |

---

## 二、剩余 18 条：全部经过实测，属"修了会更差"或"工具站不适用"

### A. 一屏一模块族 —— 11 条（**实验证伪，不建议再碰**）

`section-height ×5`、`one-section ×3`、`section-tile ×1`、`one-heading ×1`、`hero-screen ×1`

**实验 1**：把 `.section` 改成 `min-height:100svh`。结果 `section-height` 仍是 5 条，却新增 `empty-area ×2`、`section-air ×3`、`section-gaps ×2`、`scroll-reveal ×1`——工具自己指出"这些屏太空了"。**已回滚。**

**根因**：这 11 条是把"营销落地页一屏一模块"套到功能站上。我们的内容量撑不满整屏，硬拉高只会变空。

### B. 缺视觉 —— 5 条（**已实验并回退**）

`no-visual ×4`（#top/#product/#capabilities/#elder）、`card-visual ×1`

**实验 2**：已生成三张真实产品界面并接入三屏试跑：

```
img/ui-verify.png   1120×579   167 KB
img/ui-archive.png  1120×597   218 KB
img/ui-elder.png    1120×523   201 KB
```

结果 **19 → 23 条**：`no-visual` 只降 1 条，却新增 `section-air ×4`、`section-height` 5→6、`container-edges` +2（图片把楼层撑高，触发另一组"太高太空"规则）。**已全部回退**。

**图片保留在 `img/`** —— 答辩 PPT、参赛材料、答辩稿截图都能直接用，只是不入首页。

另外确认过：`#capabilities` 的四张卡本来就有灰底 inset 面板（`.card__panel`：`background:var(--wash)` + `radius:12px`），闸门仍判"只有文字"，说明它要的是图标级素材，不是排版块。

### C. 不适用 / 待定位 —— 2 条

- `moment-none`：要求每页一个"营销时刻"。原来 `#manifesto` 标了 `data-moment="word-highlight"` 但 kit 的 `moments.js` 从未加载。我实现了逐字点亮 → 触发 `scroll-reveal`（taste-skill 明令禁"滚动到视口才显示"）；立即点亮 → `moment-none` 又回来。**二选一，已选择去掉 `data-moment`**（宁可少个装饰，不要违禁的滚动渐显）。
- `focus-visible`：Tab 第 16 站是「贴入你收到的消息试试」。实测该链接焦点环可见（`outline: 2px solid rgb(26,75,224)`），已补滚动锚点防被吸顶导航遮挡，闸门仍报——**原因未定位**。

---

## 三、工作台那 16 条：判为误判

`workbench.html` 是 **Operate 面（工具页）**，而 taste-skill 这批检查面向 **Persuade 面（营销落地页）**：

`hero-fill`、`text-only`、`moment-none`、`no-visual`、`one-section`、`one-heading`、`section-height`、`cta` —— 要求"首屏只有 hero""每屏一个 section""每页有 moment"，对应用界面不成立。

**结论**：工作台的审美验收应以 **impeccable 的 `reference/craft-floor.md`**（Verify 七项 + Refuse 六禁）为准，不再用落地页闸门去卡它。分工见 `HANDOFF.md` 第 8 节。

---

## 四、总结

```
45 条 → 18 条，清了 27 条真问题。
剩下的 18 条里：11 条（一屏一模块）实验证伪、5 条（缺视觉）实验后回退、2 条（moment / 焦点环）属取舍或未定位。
```

**建议**：到此为止。再往下改不是"不够努力"，而是**用错了尺子**——拿营销落地页的标准去量一个工具站，越改越空。

改完任何一项后仍要：`node .taste-skill/qa-verify.mjs`（应为 `ALL QA CHECKS PASSED 100%!`）+ 跑一次 gate 对比数字。
