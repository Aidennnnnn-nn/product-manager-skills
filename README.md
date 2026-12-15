# 产品经理工作 Skills

这是一组面向产品经理工作的 Codex Skills，覆盖个人产品工作标准、中文功能型 PRD、功能说明文档、HTML/Figma 产品原型、行业/技术/用户访谈/岗位调研报告，翻译词条检索，以及 IOT 业务提示词和标识符命名。

当前仓库批次版本：`V1.1`（Git Tag `v1.1`，待维护者创建）；各 Skill 独立版本见下表。

## 包含的 Skills

| Skill | 版本 | 用途 |
| --- | --- | --- |
| `product-work-standards` | V1.0.0 | 区分个人标准、项目规范和当前任务要求，并路由到适用的专项 Skill |
| `pm-execution-create-prd` | V1.0.0 | 创建、补写和评审可进入原型、研发与验收评审的中文功能型 PRD |
| `pm-execution-write-manual` | V1.0.0 | 为已上线功能撰写面向使用者的中文功能说明文档，以实际界面为事实源，只写主流程与字段用途 |
| `pm-prototype-workflow` | V1.1.0 | 以 HTML 为设计源完成 UI、交互、状态覆盖和可编辑 Figma 原型交付 |
| `pm-research-industry-market` | V1.0.0 | 按固定 11 章骨架产出带 SVG 图表的行业与市场调研报告，纯行业视角 |
| `pm-research-tech-knowledge` | V1.1.0 | 按固定 8 章骨架产出技术知识调研报告，含技术总览海报首图与链路流程图 |
| `pm-research-user-interview` | V1.0.0 | 按八节结构整理用户访谈大纲，覆盖目标、对象、方式、内容与终止条件 |
| `pm-job-research` | V1.1.0 | 把产品经理岗位调研做成可筛选、可追溯的自包含 HTML 报告，含用户画像与能力版图 |
| `pm-translation-copy` | V1.2.0 | 按 key、平台和语言检索翻译词条，安全复用 PRD 用户可见文案 |
| `prompt-writing` | V1.0.0 | 编写、润色和检查 IOT 业务提示词，并按已确认词汇库定义和校验控制/属性物模型标识符 |

通用 Skills 按跨项目、可公开阅读和可独立安装的方式维护。`pm-research-*` 与 `pm-job-research` 为调研类 Skill，各自内置固定章节骨架与报告模板，产出走「先确认框架与来源，再出报告」的阶段门禁。`pm-translation-copy` 同时附带用户指定公开的翻译平台词条快照（当前为 2026-12-08 一份，旧快照可从前序提交中获取），安装后可离线检索。

## 安装

克隆仓库：

```bash
git clone https://github.com/Aidennnnnn-nn/product-manager-skills.git
```

复制需要的 Skill 到 Codex Skills 目录：

```bash
mkdir -p ~/.codex/skills
cp -R product-manager-skills/product-work-standards ~/.codex/skills/
cp -R product-manager-skills/pm-execution-create-prd ~/.codex/skills/
cp -R product-manager-skills/pm-execution-write-manual ~/.codex/skills/
cp -R product-manager-skills/pm-prototype-workflow ~/.codex/skills/
cp -R product-manager-skills/pm-research-industry-market ~/.codex/skills/
cp -R product-manager-skills/pm-research-tech-knowledge ~/.codex/skills/
cp -R product-manager-skills/pm-research-user-interview ~/.codex/skills/
cp -R product-manager-skills/pm-job-research ~/.codex/skills/
cp -R product-manager-skills/pm-translation-copy ~/.codex/skills/
cp -R product-manager-skills/prompt-writing ~/.codex/skills/
```

重新打开 Codex 会话后，可自动匹配任务，也可以显式调用：

```text
使用 $product-work-standards 判断这项规则属于个人标准还是项目规范。
使用 $pm-execution-create-prd 创建一份可评审、可开发、可验收的中文 PRD。
使用 $pm-execution-write-manual 为已上线功能撰写一份面向使用者的中文功能说明文档。
使用 $pm-prototype-workflow 根据已确认 PRD 制作可交互 HTML 原型。
使用 $pm-research-industry-market 按固定 11 章框架调研目标行业。
使用 $pm-research-tech-knowledge 按固定 8 章框架调研目标技术并生成技术总览海报。
使用 $pm-research-user-interview 按八节结构整理一份用户访谈大纲。
使用 $pm-job-research 调研目标行业的岗位要求并输出岗位画像报告。
使用 $pm-translation-copy 按平台和语言检索 PRD 用户可见文案。
使用 $prompt-writing 为指定 IOT 业务场景编写或润色提示词，并定义或校验控制功能标识符。
```

### 标识符命名使用方式

在需要定义或修正 IOT 控制功能标识符时，显式调用 `$prompt-writing`，并提供功能名称、控制对象、使用场景、控制目的、执行效果，以及可用的物模型或寄存器证据。Skill 会先匹配全量控制标识符库，再检查相似功能、原子词汇、PascalCase 格式和 30 个字符长度限制；信息不足、存在冲突或需要新增英文词汇时，会输出“待确认”，不会直接生成最终标识符。

示例：

```text
使用 $prompt-writing 为以下 IOT 控制功能定义标识符：
功能名称：电池1加热使能
控制对象：第一路电池
使用场景：设备参数配置
控制目的：启用或停用电池加热能力
请先检查全量控制标识符库和固定词汇清单，再输出标识符、命名组成、复用/新增判断和待确认项。
```

控制标识符确认后，还需要把功能名称、标识符和功能描述登记到 `prompt-writing/references/全量控制标识符库.md`；属性物模型标识符不写入该控制标识符库，应按项目已有属性库单独登记。

## 默认工作流

```text
目标与范围确认
  -> PRD Draft
  -> 用户确认 PRD
  -> HTML 原型 Draft
  -> 用户确认 HTML
  -> 写入可编辑 Figma 原型
  -> 截图与结构回读
```

项目根目录的规则和用户当前明确要求始终优先。项目专属品牌、菜单、业务对象、权限边界、目录结构和文件命名应保留在项目内，不应直接写入这些通用 Skills。

## 版本规则

- 版本号格式 `V主.次.补`，主版本锁定 `1`；每个 Skill 独立版本，见上表。
- 大改版 +0.1（次版本位 +1、补位归零，`V1.0.0 → V1.1.0`）；小改版 +0.0.1（补位 +1，`V1.0.0 → V1.0.1`）；内容维护不升版，仅记各自 CHANGELOG。
- 分级判定：新增/重构完整工作阶段、改骨架或输入输出契约、新增一整类资产、旧产物不兼容 → 大改；字段/术语/文案修正、规则细化、单脚本修复且不改骨架契约 → 小改；纯同步、快照更新、错别字 → 不升版。
- 每个 Skill 独立版本，改哪个升哪个，只同步三处：该 Skill 的 `SKILL.md` 版本字段（`metadata.version` 或顶层 `version`，沿用各自现状）、该 Skill 的 `CHANGELOG.md`、仓库根 README 的 Skill 表。仓库根 `VERSION` 属批次版本，单独按下一条随发布批次更新，与单 Skill 版本解耦。
- 仓库根 `VERSION` 与 Git Tag 用「批次版本」，与单 Skill 版本解耦：一次发布含多个 Skill 改动时 tag 记批次号（如 `v1.1`）。当前批次 `V1.1`（`v1.1` 待创建）。
- 只有维护者明确决定后，才创建新的版本 Tag、push 或发布 GitHub Release；普通内容调整不自动改变发布版本。
- 发布前必须检查 Frontmatter、内部引用、私有路径、敏感信息和项目专属内容。
- 完整机制见 `product-work-standards/SKILL.md`「版本更新机制」与 Obsidian `04_方法论与判断规则/产品经理工作流Skill版本管理机制.md`。

## 依赖说明

- 需要支持 Skills 的 Codex 环境。
- PRD 中需要复杂业务图示时，可配合 `archify` 和 `drawio` Skills；环境中没有这些依赖时，应保留 Mermaid 语义源并说明未生成的附件。
- Figma 交付需要可用的 Figma 桌面端、本地插件或官方 Figma MCP，具体路径由 `pm-prototype-workflow` 和当前项目规则决定。

## 仓库结构

```text
product-manager-skills/
├── README.md
├── VERSION
├── CHANGELOG.md
├── product-work-standards/
├── pm-execution-create-prd/
├── pm-execution-write-manual/
├── pm-prototype-workflow/
├── pm-research-industry-market/
├── pm-research-tech-knowledge/
├── pm-research-user-interview/
├── pm-job-research/
├── pm-translation-copy/
└── prompt-writing/
```
