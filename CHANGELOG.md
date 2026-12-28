# 版本记录

## 2026-12-28 · 同步产品工作流 Skill（内容维护，未升版）

- 更新 `pm-execution-create-prd`（版本号保持 `V1.0.2`）：新增三份标准版/精简版共用清单 `assets/操作场景清单.md`、`assets/字段校验场景清单.md`、`assets/功能与交互说明场景清单.md`（合并 12-26「统一字段表与校验场景」「操作说明四项结构」「功能与交互说明场景规范」「新增与注册按实际流程分节」与 12-27「管理类功能按场景分节」）；SKILL.md 新增「功能与交互说明」「字段介绍与校验」「操作说明」三节，字段表统一为固定八列，精简版第 4 章改为按功能场景分节（列表、新增注册等），标准版 6.x.5 改为引用场景清单，`assets/标准产品需求文档框架.md`、`assets/精简产品需求文档框架.md` 与 CHANGELOG 同步。
- 更新 `pm-translation-copy`：SKILL.md 版本 `V1.2.6 → V1.2.11`（飞书表格 ID 与「需求池登记规则」整节按源原样同步）；词条快照由 `2026-12-19` 换为最新 `2026-12-26`（48,142 条唯一 key、25 个语言代码、11 个适用平台、9 个分组），`scripts/查询翻译词条.py` 数据路径同步；旧 `2026-12-19` 快照从当前文件树删除（历史提交可查）。
- 其余 7 个 Skill（`product-work-standards`、`pm-execution-write-manual`、`pm-prototype-workflow`、`pm-research-industry-market`、`pm-research-tech-knowledge`、`pm-research-user-interview`、`pm-job-research`）内容无变更。
- 本次不含 `prompt-writing`（远端保持现状）；`.DS_Store`、`改前` 快照、`备份/` 目录未带入仓库；`README.md`、`VERSION` 不改，未新增/删除 Skill 目录，不打 Tag、不发 Release。

## 2026-12-21 · 同步产品工作流 Skill（内容维护，未升版）

- 更新 `product-work-standards`：同步 12-19「详细需求表格输出前增加可视化对齐」——落表前先在可视化窗口按目标表列口径逐列输出需求卡片（左列字段口径说明、右列起草内容），用户确认后再写表；CHANGELOG 与 SKILL.md 同步。
- 更新 `pm-execution-create-prd`（并入 12-16 未提交的 V1.0.2 改动）：SKILL.md 将输出文件名改为固定规则（`<平台或产品名称>_<功能名称>_PRD_V<版本号>_<日期>.md`，不写评审阶段词与状态词）；精简版交互原型改为放到每个功能小节的「4.x.1 原型参考」子小节（无原型写「暂无」），主流程、字段与校验、业务规则顺延为 4.x.2–4.x.4；同步待办事项默认清空与两份 PRD 模板口径。
- 更新 `pm-prototype-workflow`（并入 12-16 未提交的 V1.1.1 改动）：新增 `references/内嵌页面标准框架.md` 与 `references/内嵌页面标准框架_样例.html`、新增 `scripts/check-ui-copy.mjs` 产品界面说明文字强制检查脚本；同步 SKILL.md、CHANGELOG、`references/HTML原型模板与页面框架.md`、`references/执行清单.md`（内嵌页面、页面说明文字约束与强制检查、页面介绍只写主交互、内联图标引用核对、场景卡壳层避让、交互原型附件放置规则）。
- 更新 `pm-translation-copy`：SKILL.md 版本同步为 `V1.2.6`（飞书表格 ID 与「需求池登记规则」整节按源原样同步）；词条快照由 `2026-12-08` 换为最新 `2026-12-19`（47,621 条唯一 key、25 个语言代码、11 个适用平台、9 个分组），`scripts/查询翻译词条.py` 数据路径同步；旧 `2026-12-08` 快照从当前文件树删除（可从历史提交取回）。
- 其余 5 个 Skill（`pm-execution-write-manual`、`pm-research-industry-market`、`pm-research-tech-knowledge`、`pm-research-user-interview`、`pm-job-research`）源端仅时间戳变化，内容无变更。
- 本次不含 `prompt-writing`（远端保持现状）；`.DS_Store`、`改前` 快照、`备份/` 目录未带入仓库；`VERSION` 不改，不打 Tag、不发 Release。

## 2026-12-16 · pm-execution-create-prd V1.0.2 / pm-prototype-workflow V1.1.1：待办事项默认清空、原型附件放置规则（小改版，批次不变）

- `pm-execution-create-prd` V1.0.1 → V1.0.2：待办事项默认清空、仅保留标题行，非用户主动要求不写条目；精简版交互原型附件默认放在「详细功能需求」二级标题下（标题正下方、首个 4.x 之前，直接放附件、不写说明文字），仅针对具体场景制作的原型放在该节下新增的三级标题「原型参考」下；精简版模板移除 4.x 下「原型：…」占位行；两份模板使用指引与自检项同步。
- `pm-prototype-workflow` V1.1.0 → V1.1.1：§8 补 PRD（含同步飞书文档）中交互原型附件位置规则，§9 补对应自检项。
- 原因：用户明确待办事项默认不写；原型附件改为按位置直接放，并按是否针对具体场景区分二级 / 三级标题。
- 改前备份：`pm-execution-create-prd/备份/2026-12-16_待办事项默认清空与原型放置规则/`、`pm-prototype-workflow/备份/2026-12-16_原型附件放置规则/`。

## 2026-12-15 · 文案翻译词条源按当前项目确定（批次不变）

- `pm-execution-create-prd`（并入未推送的 V1.0.1）：文案翻译总章、精简版第 1a 条与两份模板补「词条源按当前项目确定」——新项目先确认词条源/平台/语言，已有项目沿用已确认方案；「待新增」只用当前项目词条源判定，不跨项目套用；快照注明项目与日期。判定依据列加【项目】占位。
- `pm-translation-copy` 升 `V1.2.0 → V1.2.1` 并首次建立 CHANGELOG：不再写死「AI MATRIX 事实源」，补同样的项目归属规则。翻译 Skill 正文同步规则但保留发布仓库 12-08 快照口径（本地 12-15 快照数据未发布，不在本次范围）。
- 原因：翻译章节的具体词条源随项目而定，原口径写死 AI MATRIX，换项目时无法对上；本次消除跨项目误判风险。PRD Skill 按用户指定并入 V1.0.1，翻译 Skill 按机制定小改；未升批次版本、未新建 tag。
- 改前备份：本地 `pm-execution-create-prd/备份/2026-12-15_文案翻译按项目确认词条源/`、`pm-translation-copy/备份/2026-12-15_词条源按当前项目/`。

## 2026-12-15 · pm-execution-create-prd 升 V1.0.1：精简版补文案翻译按需章节（小改版，批次不变）

- 精简版第 5 章改为按需槽位（历史数据处理／文案翻译），把「文案翻译」从禁用章节清单移除；新增第 1a 条定义启用条件、结构与五列词条表口径；模板与自检同步加入文案翻译形态；「文案翻译」总章补精简版适用说明。
- 原因：组织切换 V1.0 精简版 PRD 已按第 5 章产出「文案翻译 / 5.1 翻译 key 清单」，但 Skill 明确禁止精简版出现该章，产出与标准冲突。按新版本机制定级为小改版 `V1.0.0 → V1.0.1`；未升批次版本、未新建 tag。
- 改前备份：本地 `pm-execution-create-prd/备份/2026-12-15_精简版补文案翻译章节/`。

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
