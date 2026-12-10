# 牧羊人图书馆 - 开发规范

## 核心原则

### 开发前检查流程
- **每次开发前必须检查更新日志**
- 在开始任何代码修改之前，必须先查看 `updateLog/` 目录中最新的更新日志文件
- 确认当前版本号和最近的变更内容
- 确保新开发的内容与已有变更不冲突
- 如果发现需要更新的内容未记录在日志中，先补充日志再进行开发

### 文字与图片内容保护
- **不要随意修改文字图片内容，开发时保留原话**
- 所有页面中的原有文字、链接、图片路径、JavaScript 逻辑均不得擅自修改
- 仅在用户明确要求修改内容时方可改动文字或图片
- **提示词中提供的原话可用于开发**——用户在需求描述中给出的具体文本可直接用于代码实现

### 设计确认机制
- **设计思路如不明确可向用户提问以确认**
- 遇到以下情况应主动向用户确认：
  - 需求存在多种合理实现方式时
  - 涉及视觉风格选择时
  - 用户意图不明确时
  - 需要删除或大幅重构现有功能时

### 全局变更原则
- **当修改全局性/结构性功能时，必须将变更应用到所有包含此功能的页面**
- 以下类型的变更属于全局性变更，必须搜索全项目并逐一应用：
  - 导航相关：侧边栏、导航仪（便携式导航仪）、顶部导航栏（nav）、面包屑/位置显示
  - 浮动组件：浮窗、回到顶部按钮、语言切换等
  - 页面骨架：header/footer 结构、页面布局模板
  - 全局样式：字体大小、圆角、间距等设计令牌的变更
- **操作流程**：
  1. 使用 Grep 搜索全项目确定所有包含目标组件/样式的文件
  2. 对每个匹配文件执行相同的修改
  3. 覆盖范围包括但不限于：主馆（library/）、知识馆（knowledge-hall/）、英文版（en/）、文章页（paper/）、日志页（updateLog/）
  4. 除非用户**特别强调**仅修改特定文件或目录，否则默认全局应用
- 此规则的目的是避免遗漏，确保站点一致性

### 红色警告框使用原则

### 警告框授权机制
- **未经作者明确许可，不得对任何内容使用红色警告框（`.notice-box-red`）**
- 默认情况下，优先使用蓝色信息框（`.function-box-blue`）或灰色引用框（`.quote-box-grey`）
- 只有作者明确指示某处需要用"警示""警告""注意"等语气时，方可使用红色框
- 此规则的目的是避免滥用警告语气，保持网站的平和氛围

- 红色提示框（`.notice-box-red`）仅用于真正需要警示的内容
- 以下场景**不应**使用红色框：
  - 创建日期 / 版本信息（改用蓝色信息框 `.function-box-blue`）
  - 参考性说明 / 引用来源说明
  - 页面状态通知（如"尚未开发"）
- 以下场景**可以**使用红色框：
  - Alpha/Beta 阶段的重要建设状态提醒
  - 内容时效性警示
  - 需要读者特别注意的约束条件

### 扁平化设计原则
- **全站统一使用扁平化设计风格，禁用圆角**
- 所有 UI 组件的 `border-radius` 必须为 `0` 或不设置（默认为 0）
- 按钮使用直角边框，配合细线框和微妙的阴影/过渡效果
- 面板、弹窗、输入框等均采用方形设计
- 此规则的目的是保持网站简洁、专业的视觉一致性

## 版本控制

### 版本号规则
- 采用 **方案B**：`alpha-{自定义编号}`（如 `alpha-001`、`alpha-004`）
- 编号完全由作者自主控制，不绑定日期
- 当前版本：**alpha-028**

### 更新日志规则
- **每次工作和任务结束时必须撰写更新日志**——这是强制流程，不可跳过
- **每次开发的净变更保存于更新日志当中**
- 日志文件存放在 `updateLog/` 目录
- **命名格式：`updateLog_{YYYY-MM-DD}.html`**（按日期命名，而非按 alpha 编号）
- **禁止为同一天内的每次小修改都新建独立的日志文件**
- 同一天内的所有变更应合并到同一个日期命名的日志文件中
- 分店分行列出变更（主馆 / 知识馆 / 规范 各自独立列出）
- **净变更定义**：对比上一次版本所做的最终更改
- 同一版本开发过程中，如果加入的内容有错误修正，修正部分**不写入日志**——因为修正包含在该内容的加入过程中
- 日志只记录最终新增/变更的内容，不记录中间过程的修修补补

### 更新日志结构
```
updateLog/
├── updateLog_alpha-001.html   # 早期日志（历史遗留）
├── updateLog_alpha-002.html   # 早期日志（历史遗留）
├── updateLog_alpha-003.html   # 早期日志（历史遗留）
└── updateLog_2026-05-10.html  # 按日期命名的新格式
```

每个日志文件中按以下分区记录：
1. **主馆变更** — index.html / library/* / css/style.css 等
2. **知识馆变更** — knowledge-hall/* （如有）
3. **规范变更** — .trae/rules/* （如有）

## 代码规范

### HTML 结构
- 使用语义化标签：`<header>` `<nav>` `<main>` `<footer>` `<section>` `<article>`
- 统一 2 空格缩进
- 为 `img` 标签添加语义化的 `alt` 属性
- 移除空标签和自动生成的垃圾类名（如 `c28806` 等）

### CSS 规范
- 使用 CSS 变量（`:root`）管理颜色、间距等设计令牌
- 保持响应式设计兼容（桌面端 / 平板 / 手机）
- 支持暗色模式（`@media (prefers-color-scheme: dark)`）

### 数学公式渲染规范（MathJax）
- **全站数学公式统一使用 MathJax 3 渲染，禁止使用纯文本/Unicode 字符书写公式**
- 任何页面中出现的数学表达式（变量、方程、公式等）都必须用 LaTeX 语法编写
- 需要渲染数学公式的页面，在 `<head>` 中添加以下代码（放在 `</head>` 之前）：

```html
<script>
MathJax = {
  tex: { inlineMath: [['$', '$'], ['\\(', '\\)']], displayMath: [['$$', '$$'], ['\\[', '\\]']] },
  svg: { fontCache: 'global' }
};
</script>
<script id="MathJax-script" async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js"></script>
```

**行内公式**：用 `$...$` 包裹，如 `$F=ma$`、`$T=2\pi\sqrt{\dfrac{l}{g}}$`
**独立公式**：用 `$$...$$` 包裹并居中显示，如：
```html
<p style="text-align:center; margin:16px 0;">$$E = mc^2$$</p>
```

**规范要求**：
- 不含数学公式的页面不添加 MathJax（避免不必要的加载）
- 独立公式段落不设置 `font-size`（由 MathJax 控制渲染尺寸）
- 变量字母（如 $m$、$v$、$g$）也用 `$...$` 包裹，确保排版一致
- 使用 `\dfrac` 而非 `\frac` 以保证分数在行内也有足够大小

### 文件命名规范
- **目录名和文件名一律使用英文**，禁止使用中文或空格/撇号命名
- 目录名使用小写连字符（kebab-case），如 `math-exercises`、`visual-components`
- 新建文章与词条 HTML 文件名统一采用**小驼峰命名（camelCase）**，如 `updatePlanOfTheLibrary.html`（由 SlyWrite 自动转换）
- 页面标题（`<title>` 和显示文本）可以使用中文，但文件路径必须为英文

### 文件组织
```
Irikana.github.io/
├── index.html              # 主页
├── navigator.html          # 导航枢纽
├── css/style.css           # 全局样式
├── image/                  # 图片资源
├── library/                # 图书馆主馆（每个子目录 = 一个文章分类）
│   ├── intro.html          # 图书馆入门
│   ├── rule.html           # 图书馆规则
│   ├── feature.html        # 图书馆功能
│   ├── library.html        # 图书馆入口（文章列表按分类整理）
│   ├── paper/              # 普通文章
│   ├── works/              # 作品文章
│   ├── misc/               # 杂物文章
│   │   ├── math-exercises/ # 数学练习
│   │   └── experimental/   # 测试文章（实验性文章）
│   └── article-registry.html # 文章登记表
├── knowledge-hall/         # 知识馆（分馆）
│   ├── index.html          # 知识馆主页
│   └── categories/         # 知识分类
├── updateLog/              # 更新日志
│   └── updateLog_{YYYY-MM-DD}.html
└── .trae/rules/            # 开发规范
    └── project_rules.md    # 本文件
```

### 文章分类与性质措辞规范
- **分类（category）**：library/ 目录下每个子目录 = 一个文章分类：普通文章（paper/）、作品文章（works/）、杂物文章（misc/）、测试文章（misc/experimental/）
- **性质（nature）**：录音文章 / 手写文章 / 信息文章 / 实验性文章 是文章性质（创作方式），不是分类
- 措辞：涉及这些概念时用「文章分类」与「文章性质」区分，不使用「文章类型」指代分类

### 禁止使用 emoji
- **所有开发工作中禁止自行插入 emoji 字符**（如 📅、🕐、⚠、✅ 等）
- 需要图标时使用文字或 CSS/SVG 图标
- callout 的图标位统一使用排版符号 ※（U+203B 参考记号，属文字记号不是 emoji）；历史上用过的 ℹ️ 及其余表情图标已在 alpha-023 全部替换为 ※，不再作为例外保留

## 页面布局规范

### 主页（index.html）板块结构
主页的大板块为三级：
1. **新闻** — 左侧海报新闻 + 右侧文字新闻列表展示最新动态（旧轮播容器已废弃，结构以「新闻卡片创建规范」为准）
2. **前情提要** — 包含子板块：
   - 图书馆入门
   - 图书馆规则
   - 图书馆功能
3. **入口** — 图书馆入口

知识馆以分级提示小弹窗（`.sl-pop-stack` 内的 `.sl-pop`，alpha-023 起取代旧知识馆浮窗）形式出现，不作为大板块占据主内容区。

### 知识馆风格规范
- 整洁、简约的设计
- 文字醒目，适当增大字体
- 取消顶部导航栏（nav），改用侧边栏导航
- 侧边栏包含：三种知识分类入口、回到图书馆主页、进入图书馆入口

### 新闻卡片创建规范

当用户提供时间、标题和内容要求创建新闻时，遵循以下标准。

> **重要**：本规范以 `index.html` 实际结构为权威源。新闻区现为"左侧海报 + 右侧文字列表"结构（`#news-text-list` / `.news-featured-text-card` / `.news-featured-poster`），旧的轮播容器已废弃。若发现规范与实际页面不符，以实际页面为准并同步更新本规范。

**主页新闻区结构**（`index.html`）：

新闻区上方先展示 1 条「最新文章」横幅（`#news-latest-article` / `.news-latest-article-banner`，展示最新 1 篇非隐藏文章或知识词条，英文主页同步英文版），其下为"左侧 1 个最新海报新闻 + 右侧 6 个按时间排序的文字新闻"布局：

```html
<div class="news-featured">
  <!-- 左侧：最新海报新闻（始终保持 1 个） -->
  <div class="news-featured-poster">
    <a href="{文章链接}" target="_blank" rel="noopener noreferrer" class="news-featured-image">
      <img src="./image/poster/{路径}/{文件名}.png" alt="{描述}" loading="lazy" width="400" height="300">
    </a>
    <div class="news-featured-info">
      <h3 class="news-featured-title">{标题}</h3>
      <p class="news-featured-date">{YYYY年M月D日}</p>
    </div>
  </div>
  <!-- 右侧：文字新闻列表（最多 6 条，按 data-date 降序） -->
  <div class="news-featured-text-list" id="news-text-list">
    <a href="{文章链接}" target="_blank" rel="noopener noreferrer" class="news-featured-text-card" data-date="YYYY-MM-DD">
      <span class="card-title">{标题}</span>
      <span class="card-date">{YYYY年M月D日}</span>
    </a>
    <!-- ...最多 6 条 -->
  </div>
</div>
```

**新闻区容量规矩**：
- 左侧海报位始终保持 **1 个**最新海报新闻
- 右侧文字列表始终保持 **最多 6 条**文字新闻，按 `data-date` 降序排列
- 新增**文字新闻**：插入到 `#news-text-list`，若已满 6 条则移除最旧一条（`data-date` 最小者），再按 `data-date` 降序重排
- 新增**海报新闻**：替换左侧 `.news-featured-poster`；被替换的旧海报新闻降级为文字新闻插入右侧列表（若右侧已满 6 条则挤出最旧一条），再按 `data-date` 降序重排
- 始终按 `data-date` 降序排列右侧列表

**news.html 列表项结构**：

```html
<a href="{文章链接}" target="_blank" class="news-list-item-text-only">
  <h3 class="news-list-item-title">{标题}</h3>
  <p class="news-list-item-date">{YYYY年M月D日}</p>
  <p class="news-list-item-hint">点击此处了解更多</p>
</a>
```

**关键规则**：
- `data-date` 属性格式为 `YYYY-MM-DD`，用于排序（按日期降序）
- 新闻卡片只放标题+日期，**不放正文内容**；正文放在链接指向的独立文章页
- 海报图片路径：`./image/poster/{路径}/{文件名}.png`
- 中英文主页的新闻卡片需同步添加，内容对应翻译（英文版仅同步卡片标题+日期，正文不翻译）

**新闻创建完整流程**：

当用户要求创建新新闻时，必须按以下步骤依次完成：

1. **创建独立文章页**：每条新闻必须有对应的独立 HTML 页面存放正文内容
   - 文章页放在 `library/paper/` 目录下
   - 文件名使用中文标题（如 `视觉组件标准已创建.html`）
   - 使用标准文章页面模板（header + main + footer + mobile-nav + quick-nav + float buttons + JS + article-meta 元数据区）
   - 正文内容放入 main 区域，使用标准的段落/标题/信息框等组件排版

2. **添加新闻卡片**：在主页（index.html）和英文主页（en/index.html）的新闻区域添加对应卡片
   - 文字新闻 → 插入 `#news-text-list`，维持 6 条上限，按 `data-date` 降序
   - 海报新闻 → 替换左侧 `.news-featured-poster`，旧海报降级到右侧列表
   - 卡片只放标题+日期，不放正文内容

3. **同步新闻列表页**：在 news.html 中同步添加该新闻条目（`.news-list-item-text-only`）

4. **记录更新日志**：将变更记录到 updateLog 中

### 跳转链接图标规范

当需要为外部链接、跨页面链接或导航项添加跳转指示图标时，遵循以下标准：

**图标实现方式：**
- 使用 CSS `::after` 伪元素自动添加 SVG 箭头图标
- 适用类名：`.ext-link` `.quick-nav-item` `.kh-nav-item` `.mobile-nav-link`
- **禁止**在 HTML 文本中手动添加 `↗` 或其他箭头符号

**文字与图标间距规范：**
- 链接文本末尾必须保留**一个空格**，作为文字与图标的视觉分隔
- 正确示例：`<a href="..." class="kh-nav-item">知识馆主页 </a>`
- 错误示例：`<a href="..." class="kh-nav-item">知识馆主页↗</a>` （双重图标）
- 错误示例：`<a href="..." class="kh-nav-item">知识馆主页</a>` （无空格）

**适用场景：**
- 侧边栏导航项（`.kh-nav-item`）
- 快速导航项（`.quick-nav-item`）
- 外部链接（`.ext-link`）
- 移动端导航链接（`.mobile-nav-link`）
- 所有需要明确标识为"跳转/离开当前页面"的链接

**特殊例外：**
- `.link-to-page` 类已有内置图标样式，其 `::after` 设为 `content: none`，不重复添加
- `.link-to-page` 内**禁止使用 `<span class="icon">`** 或任何其他内联图标元素，仅保留纯文字

### 标准文档同步原则
- **当在视觉组件标准（visual-components.md）中修改组件定义时，必须将变更同步到全局所有使用该组件的页面**
- 操作流程：修改标准文档 → Grep 搜索全项目所有使用该组件的文件 → 逐一同步修改
- 此规则确保标准文档始终与实际代码保持一致，避免"标准写了但没执行"的情况

### 视觉组件标准完整同步流程

当修改 `visual-components.md`（权威源）中的任何组件定义时，**必须按以下顺序依次执行所有步骤**：

#### 第一步：修改权威源
1. 编辑 `.trae/rules/visual-components.md` 中对应组件的定义

#### 第二步：同步 CSS 主馆定义
2. 在 `css/style.css` 中更新该组件的标准样式规则（如有变更）
3. 同步更新 `@media (prefers-color-scheme: dark)` 暗色模式规则
4. 同步更新响应式断点规则（如有涉及）

#### 第三步：同步 StyleEnforcer 安全网
5. 在 `js/library-dynamic.js` 的 `StyleEnforcer.init()` 注入样式字符串中更新对应规则
6. 确保亮色、`.force-dark-mode`、暗色媒体查询三份拷贝全部同步

#### 第四步：同步 visual-components.html
7. 更新 `library/visual-components.html` 中对应的章节内容
8. 保持 HTML 的章节编号和 ID 与 MD 一致
9. 新增的组件章节必须包含：实际渲染效果展示 + 标准 HTML 模板代码 + 使用说明

#### 第五步：全项目页面同步（安全替换）
10. 对于**类名重命名 / 属性值变更**等机械性替换：
    - 使用 `.trae/scripts/sync-components.ps1` 脚本或手动 Grep 替换
    - **安全边界**：只替换以下位置中的类名/属性值：
      - `<div class="...旧类名...">` 等 HTML class 属性内
      - `<style>` 块内的 CSS 选择器和属性值
      - `style="..."` 内联属性中的类名引用
      - JS 字符串中的类名字面量（如 `'function-box-blue'`）
    - **禁止替换**：HTML 标签之间的正文文字内容（文章、说明文字等）
11. 对于**新增组件**：仅在需要使用的页面添加，不强制全量添加
12. 对于**删除组件**：确认无页面使用后才可移除

#### 第六步：验证
13. 用 Grep 验证旧类名/旧值是否已完全清除（排除 notionExport/ 目录）
14. 刷新关键页面（主页、一篇知识馆页、一篇文章页）目视检查效果

#### 第七步：记录日志
15. 将净变更记录到当日 `updateLog/updateLog_{YYYY-MM-DD}.html`

#### 同步范围清单

每次同步必须覆盖以下区域（除非用户特别强调仅限特定范围）：

| 区域 | 路径 | 说明 |
|------|------|------|
| CSS 主馆 | `css/style.css` | 标准定义 + 暗色 + 响应式 |
| 动态功能 | `js/library-dynamic.js` | StyleEnforcer + 其他模块引用 |
| 视觉组件 MD | `.trae/rules/visual-components.md` | 权威源 |
| 视觉组件 HTML | `library/visual-components.html` | 可视化参考页 |
| 主馆页面 | `index.html`, `navigator.html`, `library/*.html`, `library/paper/*.html` | 所有主馆 HTML |
| 英文版页面 | `en/index.html`, `en/library/*.html` | 所有英文版 HTML |
| 知识馆页面 | `knowledge-hall/*.html`, `knowledge-hall/categories/*.html` | 所有知识馆 HTML |
| 日志页面 | `updateLog/*.html` | 更新日志页 |
| **不同步** | `notionExport/`, `.trae/`, `template/`, `docs/`, `.arts/` | 排除目录 |

#### 同步脚本使用说明

项目提供了 `.trae/scripts/sync-components.ps1` 脚本用于安全的批量类名替换：

```powershell
# 基本用法：重命名一个类名
.\sync-components.ps1 -OldName "content-bg-yellow" -NewName "content-main"

# 多个替换（按顺序执行）
.\sync-components.ps1 -OldName "content-bg-yellow","yellowgreen-bg" -NewName "content-main","bg-transparent"

# 仅预览不实际修改（DryRun 模式）
.\sync-components.ps1 -OldName "old-class" -NewName "new-class" -DryRun

# 排除特定目录
.\sync-components.ps1 -OldName "old" -NewName "new" -ExcludeDirs "updateLog","en"
```

**脚本安全机制**：
- 只匹配 `class="..."`、`<style>` 块、`style="..."` 属性中的内容
- 不触碰标签间的正文文字
- 自动跳过 `notionExport/` 目录
- 支持 `-DryRun` 预览模式，先看结果再决定是否执行

### StyleEnforcer 样式安全网机制
- **`library-dynamic.js` 中的 `StyleEnforcer` 模块是全站视觉组件样式的最终安全网**
- 该模块通过 JS 动态注入 `<style id="sl-style-enforcer">` 标签，使用 `!important` 强制覆盖信息框/警告框/引用框的样式
- **覆盖范围**：`.function-box-blue`（蓝色信息框）、`.notice-box-red`（红色警告框）、`.quote-box-grey`（灰色引用框）
- **三种模式均会覆盖**：
  - 亮色模式（默认）：半透明背景 + 深色文字，确保可读性
  - `.force-dark-mode`（手动切换暗色）：深色半透明背景 + 浅色文字
  - `@media (prefers-color-scheme: dark)`（系统偏好暗色）：同上暗色样式
- **为什么需要 StyleEnforcer**：知识馆页面使用内联硬编码 CSS，不依赖主馆 style.css 的 CSS 变量；不同页面的内联样式可能不一致或遗漏暗色模式适配。StyleEnforcer 作为统一兜底，确保所有页面的信息框在任何主题模式下都显示正确
- **修改视觉组件样式时的操作流程**：
  1. 先修改 `css/style.css` 中的标准定义（主馆）
  2. 再修改 `visual-components.md` 中的文档
  3. 最后同步更新 `library-dynamic.js` 中 `StyleEnforcer.init()` 的注入样式字符串
  4. 三处保持一致，StyleEnforcer 作为最终保障



## 冻结顶栏与主题令牌系统（alpha-021 起）

### 文件职责
- `css/style.css`：既有全局样式与设计令牌（`--color-*`），仍为组件的原始定义处
- `css/library-refit.css`：**出版化精修层**，必须在 style.css 之后加载；承载主题调色板、字体方案、阅读尺度、冻结顶栏样式、标题层级阶梯与文章卡片网格
- `js/library-dynamic.js`：`SitePref`（偏好读写与生效）、`TopBar`（顶栏构建与下拉面板、联系方式读取）两个模块；`Theme`（原明暗浮动按钮）被 SitePref 挂钩，明暗状态唯一来源为 localStorage 键 `sl_theme`
- 页面 head 中紧随 style.css 的两行（refit 样式表 + 主题预应用脚本）为**全局必备片段**，新页面模板必须包含（SlyWrite 的文章与知识馆模板已同步）

### data-sl-* 属性契约（写在 `<html>` 上，CSS 据此选择变量集）
| 属性 | 取值 | 含义 |
|------|------|------|
| `data-sl-palette` | classic / parchment / moonlit / forest / plum / night | 配色（每套含明暗两组变量） |
| `data-sl-variant` | light / dark | 由 `sl_theme`（system/light/dark）推导的明暗变体 |
| `data-sl-type` | sans / songti / notoserif / sourceserif / garamond | 字体方案；后三者按需从 CDN 加载 SIL OFL 免版权字体，失败时回退本地宋体 |
| `data-sl-size` | compact / normal / large / xlarge | 正文字号与行距 |
| `data-sl-measure` | narrow / normal / wide / full | 阅读栏宽（`--sl-measure`） |
| `data-sl-indent` | on / off | 段落首行缩进两字 |
| `class="sl-topbar-on"` | 由 JS 添加 | 顶栏已构建，body 让出 `--sl-topbar-h` 顶部空间 |

- 偏好存于 localStorage `sl_site-pref`（**仅影响本机显示，不写入仓库、不影响他人**）
- 主题变量覆写一律使用 `!important`：需压过 style.css 中 `.force-dark-mode` / `.force-light-mode` 既有的重要声明
- **明暗令牌只能写在 `<html>` 上，选择器不得命中 `body`**：自定义属性只在命中同一元素的声明之间竞争，一旦 `.force-dark-mode body` 这类写法在 body 上重抄一遍通用明暗色，`<html>` 上的调色板令牌就只是「可被继承的值」，会被整片遮掉。表现是「加载瞬间配色生效、随即背景换回默认色，而线条边框字体仍跟着配色走」——因为 `--sl-card-bg` / `--sl-rule` / `--sl-font-body` 这些 force 类没重抄的令牌不受影响；且只在读者手动指定过明暗（`sl_theme` 为 light/dark，JS 补上 force 类）时出现，跟随系统的访问者看不到

### 标题层级阶梯（修正原先下级标题大于上级标题的倒置）
- 一级 `.section-title-text-main`：clamp(21px, 2.6vw, 25px) / 700 / 字距 2px / 下方 2px 主色线
- 二级 `.section-title-text-sub`：clamp(18px, 2.1vw, 20.5px) / 700 / 左侧 3px 主色竖线 + 下方 1px 灰线
- 三级 `.section-title-text-sub-sub`：clamp(16.5px, 1.8vw, 18px) / 700 / 左侧 3px 灰色竖线
- 四级 `.subsection-header`：clamp(15.5px, 1.6vw, 16.5px) / 700 / 字距 2.4px / 右侧横贯细线（`::after`）
- 页面主标题 `.page-title-main`：clamp(24px, 4.4vw, 33px) 居中；通用 h1-h4 同阶梯
- **新增章节层级时禁止自定字号**，必须沿用上述令牌；`prefers-reduced-motion` 下关闭全部过渡动画

### 文章卡片与联系方式
- `ul.article-list` 在 refit 层呈现为等宽卡片网格（`repeat(auto-fill, minmax(232px, 1fr))`，移动端单列），卡片底色/描边取 `--sl-card-bg`、`--sl-card-edge`，左缘 3px 主色标记；**结构仍是 `<li><a href>`，不得改写为其他标签**
- 冻结顶栏「联系」面板数据源为站点仓库根 `slywrite-config.json` 的 `contact` 数组（`{key,label,value,url,note}`），由 SlyWrite「设置 - 站点配置 - 网站联系方式」编辑；`value`/`url` 留空时网站只显示名称，未配置时只显示「作者尚未设置」提示，**不得由开发者代填任何个人联系方式**
- 「联系」按钮图标为内联 SVG（信封 + 对话气泡），各渠道小图标由 `channelIcon(key)` 按 key 前缀匹配（qq / wechat|wx / face / mail），未知 key 回退为通用球形图标；**禁止使用字体图标与 emoji**


## 移动端浮层编排契约（alpha-022 起）

### 原则
- **移动端（≤768px）不得仅缩小 PC 端浮层**：凡冻结顶栏内已能进入的功能，浮层一律撤走，不占正文
- 浮层重新编排为**左右两条竖列并上下错开**，禁止两个浮层落在同一坐标区间（历史缺陷：主题钮与回到顶部同为 right:8 bottom:68，后者在手机上不可点）
- 展开型面板（目录、收藏、阅读工具、搜索结果）一律**贴边 + 限高（vh）+ overflow-y: auto**，不得以固定像素宽压在小屏正文中段

### 移动端处置清单（规则位于 css/library-refit.css 的「移动端浮层编排」段）
| 构件 | 移动端处置 | 替代入口 |
|------|-----------|---------|
| 站内搜索浮钮 .search-toggle-btn | 撤走 | 顶栏「导航」→ 站内搜索 |
| 明暗切换浮钮 .theme-toggle-btn | 撤走 | 顶栏「主题」面板 |
| 便携式导航仪 .quick-nav / .mobile-nav | 撤走 | 冻结顶栏 |
| 分级提示小弹窗 .sl-pop-stack（原知识馆浮窗 .knowledge-hall-float、语言切换浮窗 .lang-switch-float 自 alpha-023 起并入此构件，两旧构件已废弃禁用） | 保留，容器钉右上（right 8px）、限宽 52vw、限高 100vh 减顶栏高再减 24px 超出可滚，top 让出顶栏（--sl-topbar-h + 8px 避让） | 顶栏「导航」→ 知识馆；页面内英文入口链接 |
| 导航枢纽 / 回到顶部 / 收藏 / 目录按钮 | 保留，右列 bottom 16 / 64 / 112 / 160 错开 | 无替代，必须留在浮层 |
| 阅读工具条 .reading-tools-toolbar | 保留，改左下角自适应宽度小卡（不再通栏横贯底部） | 无替代 |
| 目录面板 #sl-toc-float-panel | 保留，改底部抽屉（满宽、max-height 40vh） | 同上 |
| 收藏面板 / 搜索结果区 | 保留，贴边限高（42vh / 46vh）可滚 | 同上 |

### 两条技术注意事项
- **顶栏避让选择器必须写真实类名**：`.kh-float` 一度是死选择器（真实类名 `.knowledge-hall-float`），避让规则静默失效三个月无人察觉；改避让前先 Grep 页面确认真实类名
- **改 `#sl-toc-float-*` 的定位必须提特异性或同步 StyleEnforcer**：StyleEnforcer 注入的 `<style>` 追加在 head 末尾，同特异性源序必胜；本契约采用 `html #id` 前缀提特异性（不改 JS 字符串，规避历史上撇号打瘫全站的风险）。用 `transform` 做隐藏动画的构件，覆写定位时**只能替换位移分量、保留缩放分量**，否则隐藏态会留下看不见的点击热区

### alpha-023 起补充的两条硬性规矩
- **知识馆浮窗、语言切换浮窗已并入 `.sl-pop-stack`**：旧构件 `.knowledge-hall-float` / `.lang-switch-float` 自 alpha-023 起废弃禁用，知识馆与英文版两个入口统一改为分级提示小弹窗（定义见下方「分级提示构件」节）；移动端处置即上表改写后的规则——容器钉右上、限宽 52vw、限高可滚、top 让出顶栏避让
- **折叠面板必须用 display 收起，不得只用 visibility/opacity 占位隐藏**：≤860px 时顶栏 `.sl-panel` 改为 static 定位进入文档流，只靠 `visibility: hidden` 隐藏仍会占位——alpha-022 的实测缺陷正是「导航」「馆藏」还没点开就撑出展开后的整段竖间距。规矩：小屏 `.sl-panel { display: none }`，`.sl-menu[data-open="true"] .sl-panel { display: block }`；一切「在文档流里折叠/展开」的构件同此，折叠态必须真正不占位（`display: none` 或 `grid-template-rows: 0fr`）

## 分级提示构件（.sl-pop，alpha-023 起）

组件定义的权威源是 `.trae/rules/visual-components.md` 第 5 节；实现位于 `css/style.css` 分级提示构件节与 `js/library-dynamic.js` 的 `SlPop` 模块（`StyleEnforcer` 有同名兜底）。本节只记规矩要点。

### 三形态 × 三等级
- **小弹窗**（右上角竖排）：`.sl-pop` 放进 `.sl-pop-stack` 容器，用于入口引导（知识馆、英文版）；同页多个**必须**共用一个容器，禁止各写 `top` 值，容器缺省时由 JS 补一个，整摞可拖走（拖动任一弹窗页头生效）
- **模态弹窗**（居中带遮罩）：`.sl-pop[data-pop-modal]`，用于需要读者先看到再开始浏览的提醒（Alpha 建设状态）；区块写在正文流里，加载时由 `SlPop.toModal()` 搬进遮罩，关闭时未勾选「今日不再提示」就把原区块放回文档流——无 JS 也可直接阅读，信息不丢
- **轻提示**（顶部滑入自消）：`.sl-pop-toast`，用于操作反馈；API 为 `SlPop.toast('文字', 'tip' | 'note' | 'warn')`，运行期追加小弹窗用 `SlPop.card({...})`；`BM.showToast()` 保留为提示等级的兼容别名
- 等级类名三形态通用：`.sl-pop-tip` 提示（跟随配色）/ `.sl-pop-note` 通知（绿）/ `.sl-pop-warn` 警告（红）；**红色只用于「警告」级**，不得为普通通知滥用警告语气（见上文警告框授权机制）
- 全站扁平化：`border-radius` 一律 0；等级色只出现在左侧竖条、标题与轻提示底色上

### 「今日不再提示」存储契约
- 带 `data-pop-key` 的弹窗页脚自动出现「今日不再提示」复选框；**勾上再关闭**才写入 localStorage 键 `sl_pop-snooze`，值为 `{ 弹窗键: 'YYYY-M-D' }`
- 只记**当天**：存储日期不等于当天即自动重新展示，无需清理
- 0 点刷新：页面一直开着跨过 0 点时，`SlPop` 的就地定时器（0 点 + 500ms 触发）与 `visibilitychange` 监听会自动放行，不必刷新页面
- 不提供该选项的弹窗写 `data-pop-snooze="off"`；弹窗必须可关闭，禁止任何「必须跳转才能关掉」的形态

### 旧浮窗废弃与主页警告框改造
- `.knowledge-hall-float` / `.lang-switch-float` 及其 `.kh-float-*` / `.lang-float-*` 子件在 style.css 中的定义**已删除**，新页面禁止使用；主页与英文主页的知识馆、语言切换入口已改用 `.sl-pop-stack` 小弹窗
- 主页与英文主页原红色警告框（`.notice-box-red`，Alpha 建设状态提醒）已改为**警告级模态弹窗**（`.sl-pop sl-pop-warn` + `data-pop-modal`）

## 文档与实现同步契约（alpha-023 起）

**视觉组件标准必须与站点实际使用的组件保持同步**——标准写的就是代码在跑的，代码跑的就是标准定的。下列四处任一处落后即视为缺陷，发现即补齐，不允许留「下次再同步」：

| 序 | 位置 | 角色 |
|----|------|------|
| 1 | `.trae/rules/visual-components.md` | 权威源（人读） |
| 2 | `css/style.css`、`css/library-refit.css`、`js/library-dynamic.js`（含 `StyleEnforcer` 兜底段） | 实际实现（行为权威源） |
| 3 | `library/visual-components.html` | 站内组件展示页（渲染示例 + 模板 + 说明，逐节对齐 1） |
| 4 | `.zcode/skills/sl-visual-components/SKILL.md` ↔ `.reasonix/skills/sl-visual-components/SKILL.md`（互为镜像） | 技能副本 |

- 网站总规范同受本契约约束：本文件与 `.zcode/skills/sl-website-rules/SKILL.md` ↔ `.reasonix/skills/sl-website-rules/SKILL.md`（互为镜像）三处必须口径一致
- **任何一条被违反都算缺陷**：代码新增了构件而标准没写、标准写了而类名与代码不符、展示页或技能副本还在演示已废弃的构件——发现即修，不得搁置

### 检查步骤（构件改动前后）
1. **改之前**：先 Grep 真实类名、存储键与现有规则，确认现状再动手（历史教训：`.kh-float` 是死选择器，页面实际类名是 `.knowledge-hall-float`，避让规则静默失效三个月无人察觉）
2. **改完 CSS/JS**：立即回写权威源（1），再同步展示页（3）与两份技能镜像（4）；构件废弃时在标准里保留「已废弃」条目并注明替代构件，禁止悄悄删除
3. **收笔**：再 Grep 旧类名验证已清除（排除 `updateLog/` 历史日志页），刷新主页、一篇知识馆页、一篇文章页目视核对
4. **文档与代码不符时以代码为准**（行为权威源是代码实际运行），就地修正文档；若核实结果是代码本身有缺陷，则修代码并同步各文档
5. 新建/重写页面或 App 生成器模板（SlyWrite `src/templates/*.ts` 生成的页面同样属于「图书馆实际用的构件」）时，以上述四处为准做同步
6. **App 生成的页面不得内联站点骨架与配色**：`src/templates/*.ts` 只输出结构与该页独有构件，骨架样式（如知识馆 `.kh-body/.kh-sidebar/.kh-main/.kh-nav-item/.kh-card/.kh-footer`）一律由站点 `css/style.css` + `css/library-refit.css` 经 `<link>` 承担，独有构件的颜色必须写 `var(--color-*)` 主题令牌；更不得输出预览用的内联整份 style.css、也不得再手写 `prefers-color-scheme` / `force-dark-mode` / `force-light-mode` 三套明暗覆写（alpha-023 已废除这种写法，它会让六套配色失效）
