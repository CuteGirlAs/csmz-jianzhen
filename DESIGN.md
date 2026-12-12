---
name: "鉴真台 (JianZhen)"
description: "高校涉网风险核验与反诈案卷实训系统设计系统"
colors:
  paper-bg: "#ffffff"
  desk-surface: "#f4f4f4"
  desk-border: "#e4e4e7"
  ink-primary: "#111111"
  ink-muted: "#595959"
  verdict-blue: "#1a4be0"
  verdict-blue-deep: "#1338ad"
  verdict-blue-tint: "#eef3ff"
  inverse-bg: "#111111"
  inverse-surface: "#1e1e1e"
  risk-crimson: "#b42318"
  risk-crimson-tint: "#fef3f2"
  warn-amber: "#b54708"
  warn-amber-tint: "#fffaeb"
  safe-emerald: "#067647"
  safe-emerald-tint: "#ecfdf3"
typography:
  display:
    fontFamily: "Manrope, 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Manrope, 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', system-ui, sans-serif"
    fontSize: "2.125rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Manrope, 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  mono:
    fontFamily: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.5
    fontFeature: "'tnum' 1"
rounded:
  sm: "8px"
  md: "12px"
  lg: "20px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  section: "120px"
components:
  button-primary:
    backgroundColor: "{colors.verdict-blue}"
    textColor: "{colors.paper-bg}"
    rounded: "{rounded.sm}"
    height: "44px"
    padding: "0 24px"
  button-primary-hover:
    backgroundColor: "{colors.verdict-blue-deep}"
  button-secondary:
    backgroundColor: "{colors.desk-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    height: "44px"
    padding: "0 24px"
---

# Design System: 鉴真台 (JianZhen)

## Overview
**Creative North Star: "The Verification Gazette & Precision Desk（清朗公报与精密核验台）"**

鉴真台拒绝千篇一律的“深空暗黑+青紫霓虹毛玻璃”AI 模板风，从真实高校路演报告厅的强光投影环境与严肃核验公报中汲取秩序感。整体界面保持 92% 的纯净纸面中性色（`#ffffff` 与 `#f4f4f4`），以浓墨黑（`#111111`）承载高密度事实文本，仅用唯一的权威签字笔蓝（`#1a4be0`）标识核心操作与证据流向。

门户主站（`index.html`）采用 `taste-skill` 的一屏一模块（One Section Per Screen）与左右严丝合缝对齐网格；核验工作台（`workbench.html`）采用 `impeccable` Operate Mode 生产力布局，让界面退居幕后，让原文逐句证据高亮批注成为绝对视觉焦点。

**Key Characteristics:**
- 纸面与浓墨的极致可读性（正文对比度 > 15:1，投影幕布远距清晰锐利）
- 零渐变字、零装饰性毛玻璃、零 Emoji 伪图标、零紫色调
- 统一的 1.5px 几何线性 SVG 图标体系与 `tabular-nums` 等宽核验编号
- 证据级原文行内批注（Inline Clause Highlighting）取代空洞仪表盘圆环

## Colors
92% 档案纸面中性底色搭配单一高对比签字笔蓝行动色，语义红/琥珀/翠绿严格限制在核验证据标签与行内批注内部。

### Primary
- **Verdict Blue / 签字笔蓝** (`#1a4be0`): 唯一主行动按钮填充色、活动导航指示线、焦点环与流程图脉冲光点。
- **Verdict Blue Deep** (`#1338ad`): 主按钮悬停与按压深色态。
- **Verdict Blue Tint** (`#eef3ff`): 工作台当前选中样本底色与信息提示浅底。

### Neutral
- **Paper White / 档案白** (`#ffffff`): 主背景与主内容工作面。
- **Desk Surface / 台面灰** (`#f4f4f4`): 侧边导航栏、次级面板与输入控件静止底色。
- **Desk Border / 细分割线** (`#e4e4e7`): 1px 结构边界线，取代厚重阴影。
- **Primary Ink / 浓墨黑** (`#111111`): 标题、正文与核心数据，以及 `dark-band` 反色章节底色。
- **Muted Ink / 批注灰** (`#595959`): 元数据、时间戳与标题从句补充（对比度 ≥ 7:1）。

### Semantic Evidence Roles (Workbench Only)
- **Risk Crimson** (`#b42318` on `#fef3f2`): 高危诈骗诱导话术、仿冒域名行内高亮与高危裁决签。
- **Warn Amber** (`#b54708` on `#fffaeb`): 信源待核实、情绪煽动语句高亮与疑似风险签。
- **Safe Emerald** (`#067647` on `#ecfdf3`): 官方 `.edu.cn` 权威信源与合规通过签。

### Named Rules
**The 92% Paper Rule.** 任何一屏的非中性彩色面积不超过 8%，确保原文中的红/琥珀色风险批注一旦出现便具备无可替代的警示穿透力。
**The Zero-Violet Ban.** 严禁出现任何紫色或蓝紫渐变色相（OKLCH 270°–330°）。

## Typography
**Display & Body Font:** `Manrope` 搭配中文系统高品质无衬线栈（`PingFang SC`, `HarmonyOS Sans SC`, `Microsoft YaHei UI`）；**Mono Font:** `JetBrains Mono`（专用于域名检验、规则编号、哈希存证码与量化指标）。

### Hierarchy
- **Display H1** (500, `3.75rem`, line-height `1.08`, tracking `-0.035em`): 门户首屏核心定位陈述，最多 3 行。
- **Section H2** (500, `2.125rem`, line-height `1.2`, tracking `-0.025em`): 章节主标题，支持句号后接 `.muted` 补充短句。
- **Workbench Title** (600, `1.25rem`, line-height `1.35`): 工作台固定 rem 标题，拒绝流体缩放干扰工具稳定性。
- **Body** (400, `1rem` / `16px`, line-height `1.65`, measure `65ch`): 所有阅读正文与核验依据，严禁小于 14px 的正文段落。
- **Label & Evidence Tag** (500, `0.8125rem` / `13px`, line-height `1.4`): 字段标签、规则条文编号与状态徽章，禁止全大写宽字距英文 Kicker。

## Layout
- **门户主站 (`index.html`)**：12 列网格（桌面端最大内容宽 `1280px`，左右边距 `--gut: 80px`，列间距 `24px`；移动端边距 `24px`）。严格执行一屏一模块（`height: calc(var(--h, 1) * 100svh)`），左右内容边缘如刀切般整齐。
- **核验工作台 (`workbench.html`)**：结构化应用布局——顶部 `56px` 全局状态与答辩导播顶栏 + 左侧 `240px` 功能工作区导航 + 中央主操作面板 + 右侧 `380px` 实时核验裁决/预览面板（1024px 以下自动折叠为双栏/单栏结构）。

## Elevation & Depth
以 1px 实线边界（`#e4e4e7`）与纸面色阶差（`#ffffff` vs `#f4f4f4`）构建层次。仅在跨栏悬浮的应用主窗口（`.app.ui` / `.d-win`）与浮动裁决单上使用带垂直偏移的柔和物理投影（`0 14px 32px -18px rgba(0, 0, 0, 0.28)`），严禁零偏移彩色发光光晕。

## Shapes
全局采用 `soft` 圆角阶梯：外层窗口与大画幅容器 `20px`，工作台面板与卡片 `12px`，按钮、输入框与行内批注签 `8px`。严禁在圆角框单侧加粗彩条（`border-left: 3px`），一律使用完整 1px 描边配合左侧矢量图标或语义底色徽章。

## Components
- **Primary & Secondary Buttons**: 统一 `44px` 高度，`0 24px` 内边距，动词+宾语明确文案（如“打开核验工作台”“立即逐句核验”），悬停微抬、点击下压 1px，主按钮右侧配统一单线箭头 `svg.m-arrow`。
- **Inline Evidence Highlighter (核心签名组件)**: 在待核验原文中以圆角浅底色与底部 2px 实线标出风险片段，顶部附紧凑规则标签（如 `[钓鱼域名]` `[垫付诱导]` `[AI换脸话术]`），点击或悬停即时联动右侧证据卡片。
- **Skeleton Verification Loader**: 核验分析时展示三行结构化脉动骨架条与当前检索引擎步骤，耗时控制在 450ms 内（离线引擎）或实时流式刷新（API 引擎）。

## Do's and Don'ts
- **Do**: 首屏直接展示真实可读的涉网通知核验界面与逐句批注结果。
- **Do**: 所有图标使用统一 `1.5px` `stroke-width` 的内联 SVG。
- **Don't**: 严禁使用渐变文字、标题上方小胶囊 Eyebrow、四宫格大数字吹嘘卡、Emoji 图标或任何装饰性弹窗。
