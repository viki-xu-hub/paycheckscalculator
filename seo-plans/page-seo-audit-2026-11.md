# 新页内容长度与 Modern Page SEO 审计（2026-11-29）

范围：本轮新增的 6 个页面

- `/sales-tax/san-bernardino-county-ca`
- `/sales-tax/alameda-county-ca`
- `/sales-tax/riverside-county-ca`
- `/sales-tax/houston-tx`
- `/sales-tax/dallas-tx`
- `/sales-tax/san-antonio-tx`
- `/california-sales-tax-rates`（加州总览枢纽，本轮新增）

## 结论

第一版**不够 1500 字**。用渲染后的 HTML 统计，6 个州县/城市页正文（h1/h2/h3/p/li/td/th）
只有约 755–852 词，整页可见文字约 994–1104 词；加州总览枢纽也只有约 421 词正文。
已补写税率示例、地址规则、大额购买检查、家庭预算影响、地方语境、区域对比和 FAQ，
现在 7 个新页正文全部 ≥1500 词。

| 页面 | 整页可见词数 | 正文字数 | 结果 |
|---|---:|---:|---|
| San Bernardino County | 1902 | 1617 | 通过 |
| Alameda County | 1825 | 1537 | 通过 |
| Riverside County | 1791 | 1503 | 通过 |
| Houston | 1781 | 1504 | 通过 |
| Dallas | 1843 | 1520 | 通过 |
| San Antonio | 1819 | 1502 | 通过 |
| California overview hub | 1794 | 1620 | 通过 |

统计口径：构建后的 `.next/server/app/sales-tax/*.html`，取 `<main>` 内文字；
正文只计 h1/h2/h3/p/li/td/th，避免把计算器按钮和表单标签算成内容。

## 对照现代页面 SEO 的检查

按 Google Search Essentials、helpful content 和 page experience 的现代页面标准逐项看：

| 检查项 | 状态 | 说明 |
|---|---|---|
| 搜索意图匹配 | 通过 | 税率查询 + 算税 + 本地县市差异，正文直接回答 |
| Title | 通过 | 地名 + 2026 + 具体税率；Orange County 单独改成 `7.75% Rate by City` |
| Meta description | 通过 | 120–160 字符，含税率、年份和页面差异点 |
| H1 / H2 层级 | 通过 | 每页一个 H1，H2 按“构成 → 城市差异 → 示例 → 地址规则 → 检查方法”展开 |
| 内容深度 | 通过 | 7 个新页正文 1500+ 词，非模板复制；每页有自己的数字和本地语境 |
| 原创价值 | 通过 | state/county/city 三层税率、$100/$1,000/$40,000 等算例、县市对比 |
| 内链 | 通过 | 加州总览枢纽、县页、同州 spotlight、州 paycheck 页、全国目录 |
| E-E-A-T | 通过 | 官方机构来源、生效日期、Last updated、Reviewed by、免责声明 |
| 结构化数据 | 通过 | SoftwareApplication + FAQPage + BreadcrumbList + dateModified/author/publisher |
| 图片 | 通过 | 每页一张税率构成 SVG，带 alt 和 figcaption |
| Canonical / indexability | 通过 | 自 canonical、index/follow、进 sitemap |
| 页面体验 | 基本通过 | 静态 HTML、响应式；未做真实 CWV 字段数据测试 |
| 反垃圾内容 | 通过 | 无关键词堆砌；每页独立文案；未批量复制同一段模板 |
| 可访问性 | 基本通过 | 图片 alt、表单 label、语义 heading；未跑完整 axe 审计 |

## Usefulness / Utility 检查

字数是门槛，不是有用性本身。按“用户打开页面能不能完成任务”再看一遍：

| 任务 | 页面是否支持 | 说明 |
|---|---|---|
| 查到我所在城市的税率 | 通过 | 加州总览页按县分组，县页有城市表，市页有面包屑 |
| 直接算一笔税 | 通过 | 每页 calculator 在首屏，默认 $100，可改金额和税率 |
| 县页上切换城市 | 通过 | 县页 calculator 新增城市下拉，第一项是县基线，选中城市即换税率 |
| 看税率由哪几层组成 | 通过 | state/county/city 三层表 + calculator 分项金额 |
| 知道什么时候生效 | 通过 | 税率表下 `Effective …`，reviewer 区有 `Last updated` |
| 判断网上订单/车辆/服务怎么算 | 通过 | 每页有 delivery address、vehicle registration、service 规则段落 |
| 知道哪些商品免税 | 通过 | 每页有 exemptions 列表 |
| 下一步去算工资 | 通过 | 州 paycheck calculator 链接 |
| 手机端可用 | 基本通过 | 响应式布局；未做真机全流程测试 |
| 按 ZIP / 地址直接查 | **未做** | 目前要自己选城市；地址级查询需要接 CDTFA/Comptroller 数据或第三方 API |
| 保存/分享计算结果 | 未做 | 不是本轮目标 |

内容有用性上，核心是“税率 + 拆解 + 算例 + 地址规则 + 豁免 + FAQ”，这些直接回答用户问题。
预算影响、商业记录、区域对比属于辅助上下文，不是每段都同等重要，但也不是纯关键词填充。
如果下一步要再提高 utility，优先级最高的是 **ZIP/地址级税率查询**，而不是继续加字数。

## 这轮补的东西

- 6 页各加 3–4 个正文 section 和 2–4 个 FAQ：具体金额算例、配送地址/车辆登记地址规则、在线订单、服务与食品豁免、预算影响、地方语境。
- 税率表下面明确写生效日期；reviewer 区块加 `Last updated: November 29, 2026`。
- `SoftwareApplication` schema 加 `dateModified`、`author`、`publisher`。
- Torrance、Long Beach、Santa Clara County 的 meta description 补到 120–160 字符。
- 加州总览枢纽补了税率构成、区域对比、最高/最低、豁免、读表方法和 5 个 FAQ，正文从 421 词扩到 1620 词。
- 校验脚本新增 1500 词硬检查（6 个新页 + 加州总览枢纽），防止以后改内容时掉回去。

## 还没做的

- **真实 Core Web Vitals 字段数据**：需要线上 CrUX/GSC 数据，构建阶段只能保证静态输出和响应式布局。
- **排名结果**：内容长度和页面 SEO 是必要项，不保证 6 页平均排名进前 5；按 `city-top5-push-2026-12.md` 在 2026-12-13 看 GSC。
- **相似度自动检查**：目前是人工保证每页文案不同；如果要工程化，可以加一个 8-gram 重叠检查脚本。

复跑：

```bash
npm run build
npm run check:links
```
