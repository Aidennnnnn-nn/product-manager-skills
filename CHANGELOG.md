# 版本记录

## V1.1（批次）- 2026-12-15 · 建立版本更新机制并归位原型 Skill 大改版

- 新增版本更新机制：格式 `V主.次.补`、主版本锁定 1；大改 +0.1、小改 +0.0.1、内容维护不升版；三级改动判定；单 Skill 独立版本、升版同步三处版本载体（SKILL.md 版本字段 / 该 Skill CHANGELOG / README Skill 表）、仓库 VERSION 与批次 tag 解耦、发布链路门禁。固化于 `product-work-standards/SKILL.md`「版本更新机制」与 README「版本规则」。
- 全部 Skill 版本字段归一化为三位带 V 格式：`V1.0`/`1.0`→`V1.0.0`、`V1.2`→`V1.2.0`、`1.1.0`→`V1.1.0`、`1.0.0`→`V1.0.0`、`1.0`→`V1.0.0`；`prompt-writing` 补 `V1.0.0`。
- `pm-prototype-workflow` 按大改版由 `V1.0.0` 升 `V1.1.0`：归位 2026-12-15「分屏方案先行、屏号命名与排布形态」方法论增量，不再标「内容维护，未升版」。
- 仓库批次版本 `V1.1`，对应 Git Tag `v1.1`（本次未创建 tag、未 push、未发 Release，待维护者授权）。
- 本仓库正文仍停留在可移植快照状态：翻译词条快照为 `2026-12-08`、本地新增的 12-15 快照与部分原型资产未同步发布；版本字段先归一，业务内容发布另行授权。

## 2026-12-15 · 同步产品工作流 Skill 更新并新增 5 个调研/说明书类 Skill（内容维护，未升版）

- 更新 `product-work-standards`：新增 `references/多语言文案提报流程.md` 与 CHANGELOG，同步总控路由与规则条款。
- 更新 `pm-execution-create-prd`：新增 CHANGELOG 与 `assets/精简产品需求文档框架.md`，同步 SKILL.md、展示配置与标准 PRD 框架。
- 更新 `pm-prototype-workflow`：新增浅色后台整套资源（Token、组件契约、组件样式与交互、图标、基础框架、原型模板/样例数据/预览图、UI 规范）、需求模式规范与样例、确认设计稿复用规范与机制样例，新增 `生成浅色后台原型.mjs`、`校验浅色后台.mjs`、`校验设计稿复用.py`；同步 SKILL.md、CHANGELOG、原型风格档案、执行清单、`audit.mjs` 与包校验脚本。
- 更新 `pm-translation-copy`：同步 SKILL.md、展示配置与查询脚本；词条快照更新为 `2026-12-08`（目录说明同步），公开仓库当前只保留最新一份快照，`2026-10-30`、`2026-11-16` 可从历史提交中取回。
- 新增 `pm-execution-write-manual`：已上线功能的中文功能说明文档工作标准，含功能说明文档框架。
- 新增 `pm-research-industry-market`：行业和市场调研，固定 11 章骨架，第 3 章强制 2 张 SVG 图表。
- 新增 `pm-research-tech-knowledge`：技术知识调研，固定 8 章骨架，含技术总览海报模板与参考示例 PNG。
- 新增 `pm-research-user-interview`：用户访谈大纲八节结构与写法标准。
- 新增 `pm-job-research`：产品经理岗位调研，自包含 HTML 报告模板、关键词矩阵取样与能力版图方法。
- 同步 README 的 Skill 表、安装命令、显式调用示例与仓库结构；按仓库规则不变更版本号、Git Tag 或 GitHub Release。

## 2026-11-20 · 更新原型 Skill 并新增翻译 Skill（内容维护，未升版）

- 同步 `pm-prototype-workflow` 的个人深灰科技风格规范、HTML 模板、Token、组件契约、状态样例、执行清单和包校验脚本。
- 新增 `pm-translation-copy`，包含查询脚本、词条目录说明和 2026-10-30、2026-11-16 两份翻译平台数据快照。
- 按用户明确要求，将翻译词条快照一并发布到公开仓库；不变更版本号、Git Tag 或 GitHub Release。


## V1.0 - 2026-09-26

首个公开版本，包含：

- `product-work-standards`：个人产品工作标准、项目规则分层、全局规范写入确认和专项 Skill 路由。
- `pm-execution-create-prd`：标准中文功能型 PRD、稳定需求编号、字段与按钮文案、状态、权限、异常和验收追踪。
- `pm-prototype-workflow`：HTML-first 原型流程、默认 Web 后台 UI 基线、交互状态、设计参考和 Figma 可编辑交付。
- `prompt-writing`：IOT 业务提示词规范、控制功能标识符命名流程、属性物模型标识符规则和全量控制标识符库。
- 对外可移植性要求：移除公司或项目专属路径、品牌、私有链接和未脱敏业务内容。
- 发布管理要求：后续版本、Tag 和 GitHub Release 只在维护者明确指定后创建。
