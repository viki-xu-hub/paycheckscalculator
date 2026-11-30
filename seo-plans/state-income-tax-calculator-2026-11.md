# State income tax calculator 上线与验收（2026-11-30）

## 1. 这一轮只新建一页

- 新建：`/state-income-tax-calculator`
- 承接词族：state income tax calculator / state income tax calculator by state（约 5,400/月）
- 首屏：州选择 + 年收入 + 报税身份 → 州所得税、边际税率、有效税率
- 页面下方：50 州税率表，表格沿用 `/sales-tax` 的 `.table-wrap` 样式，不另做一套
- 上线窗口：2026-12-15 前（1 月峰值约 12,100，必须在峰值前完成收录和首轮排名）
- 不新建：其余 30 多行全部并进现有页面，见第 3 节

## 2. 验收口径

| 时间点 | 指标 | 目标 |
|---|---|---|
| 上线后 3 个月（2027-03-15 前） | GSC 平均排名 | 进前 20 |
| 进前 20 后 | 引用域 | 维持；不额外买量 |
| 冲前十 | 引用域 | 补到 20~40 个引用域 |

判断只看 GSC 的 query filter：`state income tax calculator`、`state income tax calculator by state`，不要和 `state paycheck calculator` 混看。3 个月没进前 20，先改首屏和表格，不要继续加州页。

## 3. 其余词族的承接（不新建页面）

| 词族 | 承接页 | 本轮动作 |
|---|---|---|
| state and federal（10 行） | 首页 + `/paycheck-taxes` | 各加一段“两级扣税”说明：联邦用 IRS 税基/W-4，州用州税基/州表，FICA 单独；九无税州是州级 $0 |
| biweekly paycheck calculator by state | `/biweekly-paycheck-calculator` | 已有 by-state 一节，补对比页链接；对比页 = `/take-home-pay-by-state` |
| hourly paycheck calculator by state（2025-11 起量，仍在涨） | `/hourly-paycheck-calculator` | by-state 一节补全州目录卡 + 对比页链接，正文补 hourly 口径说明 |
| net pay calculator by state（definition 修饰） | `/net-pay-calculator` | 新增 “Net Pay by State” 一节（8 州表 + 50 州对比链接） |

“对比页”统一指 `/take-home-pay-by-state`：50 州同一薪资的净薪排名，是 by-state 对比意图的唯一承接页。

## 4. 已接的内链

- `/state-income-tax-calculator` 进 `INDEXABLE_PATHS`，自动进 sitemap
- 首页：“What Taxes Are Deducted” 下的两级扣税段落，锚文本 `state income tax calculator`
- 全站完整导航 “State Income Tax” 组：`All 50 States →`
- 全站 footer “Take-Home Pay” 组：`State Income Tax Calculator`
- `/state-paycheck-calculators` 正文一段
- `/paycheck-taxes` 新增 “State and Federal Withholding” 一节
- 新页 50 州表每一行链到对应州 paycheck 页面

## 5. 外链节奏（只在前十目标启动后）

- 前 3 个月先不铺引用域，先把 GSC 排名做过前 20；引用域按“进前十”目标再补。
- 目标 20~40 个引用域，按 `seo-plans/internal-link-playbook.md` 的文章互换方式做，不做友链。
- 锚文本优先：state income tax calculator、state income tax calculator by state；不要全站统一精确锚文本。
- 先投财经/个人理财/HR 类站点，单月 2~3 篇，三个月到 6~9 个域；达到 20 个域后再评估是否继续。

## 6. 已知边界

- 计算器只算州所得税，不含 SDI/TDI/FLI/Paid Leave/WA Cares 等工资税，也不含市/县/学区税。
- 计算口径是各州 2026 预扣公式年化，不是报税表；页面和 FAQ 已写明“estimate, not a filing”。
- 50 州表用单身份、$75,000、无依附人、无本地税的同一假设，便于横向比较。
- 州税率来自 `app/data/states.json` 与 `app/lib/payroll.ts`；改州税率时两处要一起看。

## 7. 上线检查

```bash
npx tsc --noEmit
npm run build:vinext
node scripts/check-internal-links.mjs
```

- 首页内链预算 ≤ 45；本轮用新页上下文链接替换了重复的 “All State Calculators” 卡片，保持 45。
- 确认 sitemap 含 `/state-income-tax-calculator`。
- 确认新页 50 行表格、计算器首屏、FAQ schema 均渲染。
- 上线后 48 小时内在 GSC 提交/检查索引，并给 `state income tax calculator` 建 query filter。
