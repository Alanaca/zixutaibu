# 知卜 Logo 动态效果方案

## 结论先说

| 方案 | 能否显示 | 能否 hover 交互 | 清晰度 | 体积 | 推荐 |
|---|---|---|---|---|---|
| **SVG + CSS 动画** | ✅ | ✅ 完美 | 矢量无限清晰 | 几 KB | ⭐ 强烈推荐 |
| GIF 动图 | ✅ | ❌ 不能响应鼠标 | 位图放大糊 | 几百 KB+ | ❌ 不推荐 |
| APNG / WebP 动图 | ✅ | ❌ 不能响应鼠标 | 位图 | 中等 | ❌ 不推荐 |
| Lottie (JSON) | 需加库 | ✅ | 矢量 | 中等 | 复杂项目才用 |

**你要的"不灵不灵、鼠标放上去闪一下、有质感"——只有 SVG + CSS 能做到，GIF 做不到**（GIF 是死循环播放，管不了鼠标）。

## 关于"动态 logo 能否正确显示并简单刷新"

- 你**自己做好的动态文件**（GIF/APNG/WebP/SVG 动画）都能显示，网站会当作图片加载，刷新页面重新从头播。
- 但如果你要的是"鼠标放上去才闪一下"的交互感，**静态图片做不到**，必须 SVG + CSS 动画（或者把动画逻辑写进页面）。
- 最省事的做法：**给我一张静态 SVG（或 PNG）**，我用 CSS 给它加 hover 光泽/闪烁/回弹效果，代码几行，不影响性能。

## 现有 Logo 结构

`public/Logo.svg`：
```
TB 符号（黑色主体 path）+ 陶土色星点 path（#D97757）
```
- 主体：`fill="#0B0B0B"` 的几何路径
- 星点：`fill="#D97757"` 的圆形路径
- 另有 `favicon.svg`、`favicon-dark.svg`、`Logo-dark.svg`、`tab-icon.svg` 共 5 个变体

## 三种推荐质感效果（已在对话里演示）

### 效果 1：光泽扫过（最推荐，质感高级）
鼠标 hover 时，一道半透明高光从 logo 上斜着划过，像玻璃反光。
- 实现：SVG 内加一个 `<rect>` 高光层 + CSS `transform: translateX()` 过渡
- 适合：顶栏 Logo，低调不张扬

### 效果 2：星点闪烁（最贴合"玄学"气质）
陶土色星点平时微微呼吸，hover 时"叮"地亮一下放大。
- 实现：星点 path 加 `opacity` 呼吸动画 + hover 放大
- 适合：强调"星象/占卜"意象

### 效果 3：轻微放大回弹（最简洁）
hover 时 logo 弹性放大一点（cubic-bezier 回弹曲线），手感轻盈。
- 实现：CSS `transform: scale(1.15)` + `cubic-bezier(.34,1.56,.64,1)`
- 适合：任何位置，零风险

## 最终落地（2026-12-10 已实施）

老板亲自设计了新 logo（月牙 + 洞察之眼 + 星芒），替代原 TB 字母符号。原图：
`C:\Users\Administrator\Documents\ShareX\Screenshots\2026-12\BongoCat_JgHBioGpbk.png`

**采用了「眼睛放光」组合效果**（效果 1 光晕 + 效果 2 星芒闪烁 + 效果 3 回弹缩放）：
- 瞳孔星平时 3.2 秒周期轻轻呼吸（opacity .82↔1）
- hover 时：3 层暖陶色光晕依次点亮（.10/.16/.26）→ 瞳孔星放大 1.45 倍并旋转 45°（回弹曲线）→ 右侧星芒同步放大 1.35 倍旋转 45°
- `prefers-reduced-motion: reduce` 时全部关闭动画

**改动文件**：
- `src/components/brand/BrandMark.tsx` — 重绘为月牙眼睛图形，用 currentColor 跟随主题，保留 title/compact/mono props 兼容
- `src/app/globals.css` — 末尾追加 `.zb-*` 动画规则
- `public/favicon.svg`、`favicon-dark.svg`、`Logo.svg`、`Logo-dark.svg`、`tab-icon.svg` — 5 个静态 SVG 同步重绘
- `public/logo-preview.html` — 独立预览页（不进主流程，可删）

**技术要点**：
- viewBox 保持 256×256 正方形，横版图形用 `translate(0 42) scale(0.64)` 居中，兼容调用方的 `w-[26px] h-[26px]` 正方形约束
- 小尺寸（compact，如聊天头像 20px 以下）省略光晕和细弧，避免糊成一团
- favicon 保持静态（浏览器标签动画无意义）
