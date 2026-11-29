# 销售税城市页冲前 5 与扩页（2026-11-29）

数据依据：本轮给出的 GSC 平均排名与曝光。目标是在 2026-12-13 前后复盘，
看 6 个页面是否进入前 5，以及 Orange County 的 CTR 是否随标题改动上升。

## 1. 先推这 6 页

| 页面 | 当前平均排名 | 主要动作 |
|---|---|---|
| Costa Mesa | 8.0 | 补州/县/市三层税率构成、生效日期、计算器明细、同州互链 |
| Torrance | 8.7 | 同上；明确 7.25% 州 + 2.5% 洛杉矶县 + 0.5% 托伦斯市 |
| Ventura County | 9.6 | 同上；说明县基线 7.25%，城市加成另计 |
| Austin | 10.0 | 沿用已有 6.25% + 1% 市 + 1% METRO 构成，补同州城市互链 |
| Orange County | 10.7 | 同上；另改 Title/Description |
| Los Angeles | 12.1 | 同上；明确 7.25% 州 + 2.5% 县 + 0% 市 |

每页都落在 `app/data/sales-tax.json` 的 `components` 数组里，页面模板会把
每一层显示在税率表和计算器结果里，并在表下写明 `effective` 日期。
同州互链走 `spotlight` 字段，页面正文出现「More California/Texas Sales Tax Rates」区块。
首页销售税区块也改成这 6 页（不再用上一轮的猜测名单），首页 + 州页 + 总览枢纽三处
同时指向它们。

## 2. Orange County 标题单独改

- 旧：`Orange County Sales Tax 2026 — 7.75% Rate & Calculator`
- 新：`Orange County Sales Tax 2026: 7.75% Rate by City`
- 描述：`Orange County sales tax is 7.75% in 2026: 7.25% California base plus 0.5% county district. See which of the 34 cities charge more and calculate tax.`

排名不变时，标题里的具体数字和年份是少数还能动 CTR 的杠杆。两周后只看 CTR，
不把排名变化混在一起判断。

## 3. 继续铺：只铺县和大城市

判断门槛：目标词月搜 ≥ 500 才建页。本轮新增：

- 加州县页：San Bernardino（基线 7.75%）、Alameda（基线 10.25%，城市到 10.75%）、Riverside（基线 7.75%，Riverside 市 8.75%）。
- 德州城市页：Houston（8.25%）、Dallas（8.25%）、San Antonio（8.25%），三者都到德州 2% 地方税上限。

新页上线动作：`launchedAt` 写入当天日期，首页 5 天临时位自动出现；
同时在 2–3 个同州旧页加链接（`spotlight`）。这批的入口：
LA/OC/SD → San Bernardino、Riverside；SF/SJ/Sacramento → Alameda；
Austin → Houston、Dallas、San Antonio；Texas 州页 → 四个德州城市页。

## 4. 新的内链枢纽

- 新页 `/california-sales-tax-rates`：把全部加州城市/县页收进一张按县分组的表。
- `/sales-tax` 改成导航页：去掉计算器，Title 从「Sales Tax Calculator」改为
  「Sales Tax Rates by City and County 2026 — Directory」，不再和难度 68 的
  calculator 词硬抢。
- 加州州页的「see all California city rates」和每个加州城市/县页的
  「California sales tax rates overview」都指向新枢纽。

## 5. 复盘口径

- 2026-12-13 导出 GSC：6 个目标页的平均排名、点击、曝光、CTR。
- 6 页平均排名进前 5 才算这一轮达标；Orange County 单独看 CTR 是否从 0.08% 上升。
- 新页看 2–3 周内是否进前 20；没曝光的词不再扩。
