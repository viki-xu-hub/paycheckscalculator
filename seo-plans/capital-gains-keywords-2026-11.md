# 资本利得词族：三个新页方案（2026-11-18）

相关：`seo-plans/roadmap-2026-q4.md`（阶段 3 "不加新页面"、红线）、现有页 `/qualified-dividends-and-capital-gain-tax-worksheet`、引擎 `app/lib/qualifiedDividends.ts` + `app/data/capital-gains.json`。

> 关键词数据来自外部工具的调研结果（第三方），未在 GSC/Ahrefs 里二次核对；上线前至少复核一次 KD 和 SERP。

## 一、三个候选词

| # | 关键词 | 美国月搜 | KD | 第一页门槛 | 建议 URL |
|---|---|---|---|---|---|
| 1 | how much tax on capital gains | 14,800（全年 14,800–18,100，稳定） | 29.5 | 约 DR 23、25–55 个引用域；前 9 全是内页，最弱第 9 名 taxstra.com（DR 31） | `/how-much-tax-on-capital-gains` |
| 2 | tax liability calculator | 1,900（+284%） | 24.2（全族最低） | 前 8 全是内页；第 5 名 freedomfirst.com DR 37、第 6 名 artisansbank.com DR 29 | `/tax-liability-calculator` |
| 3 | schedule d tax worksheet | 880（3 月峰值 2,400） | 26.9 | 第 3 名 form8949.com，DR 9、月访问 3,571 | `/schedule-d-tax-worksheet` |

本站现在 DR 19。三个词的门槛都在 DR 9–31 之间，内页可以打。

**结论更正：** 之前说的"六个 worksheet 都别单独建页"不成立。`schedule d tax worksheet` 有独立的 KD 和 SERP，第一页上有 DR 9 的站点，应该单独建页。其他 worksheet 词仍然并入现有的 Qualified Dividends 页。

## 二、每页方案

### 1. `/how-much-tax-on-capital-gains`（优先级最高）

- **意图：** 问答型，用户想看"我卖掉 X 要交多少"。首屏直接放一个小计算器：输入持有期（短期/长期）、利得金额、其他应税收入、申报身份，输出联邦税额、实际税率和适用的 0/15/20% 档。
- **引擎：** 直接复用 `runWorksheet()`、`ordinaryTax()`、`niit()`，不需要新数据。短期利得按普通收入算，走 `ordinaryTax`。
- **与现有页的分工：** 现有 worksheet 页讲的是逐行填表；这一页回答"多少钱"。两页互链，标题和 H1 不能重叠。
- **内容要点：** 2026 年各申报身份的 0/15/20% 阈值表（从 JSON 导出）、短期和长期的区别、3.8% NIIT、出售自住房 $250k/$500k 免税额、州税提示（链到州页）、3 个算例。
- **门槛提醒：** 这个词要 25–55 个引用域，我们靠内容拿不下来，要把 PR #2 外链方案的一部分锚点导到这一页。

### 2. `/tax-liability-calculator`

- **意图先核实：** 前十里有银行（freedomfirst、artisansbank），说明结果偏个人"总税负"计算，不是企业税。上线前手动看一遍前 10，确认是"联邦所得税总额 = 普通收入税 + 资本利得税 − 抵免"这个口径。
- **引擎：** `ordinaryTax` + `runWorksheet`，再加标准扣除（JSON 里已经有）和儿童税收抵免（需要新增字段，数字要从 Rev. Proc. 2025-32 核实）。
- **内链：** 链到 `/how-much-tax-is-taken-from-my-paycheck`、`/self-employment-tax-calculator`，用"预扣 vs 实际税负"的角度区分，避免和工资页蚕食。

### 3. `/schedule-d-tax-worksheet`

- **意图：** 和现有 QD&CG 页同类，是逐行填表的工具。
- **引擎缺口：** Schedule D Tax Worksheet 比 QD&CG 多两类收入：28% 税率利得（收藏品、§1202 排除部分）和未回收的 §1250 利得（25% 上限）。需要在 `qualifiedDividends.ts` 里新增一个 `runScheduleDWorksheet()`，行号按 2025 版 1040 Schedule D 说明书逐行核对，不凭记忆写。
- **季节性：** 3 月是峰值，**必须在 2 月前上线并被收录**。
- **与现有页的关系：** 现有页的 FAQ 里已经写了"有 28% 或 §1250 利得时改用 Schedule D Tax Worksheet"，上线后把这句改成链接。

## 三、和 Q4 路线图的冲突

- 路线图阶段 3（11/24–12/14）写的是"不加新页面"，目的是让批次 A–D 的信号干净。
- 红线写的是"没过决策关卡的方向不批量铺页面"。资本利得是一个新方向，现有的 worksheet 页在 pvuv 上 60 天访问为 0（有可能是统计没埋点，需要和 GSC 对一下），所以这个方向目前**没有验证信号**。

**建议排期：**

1. 现在先做第 1 页（`how-much-tax-on-capital-gains`）。它是单页，不算批量；搜索量最大、全年稳定，也可以当这个方向的验证页。
2. 12/15 决策关卡时，一起看第 1 页和现有 worksheet 页的 GSC 数据。
3. 第 3 页（Schedule D）不管关卡结果如何，都要在 1 月中旬前上线，赶 3 月峰值；引擎扩展可以 12 月先做。
4. 第 2 页（tax liability）排在最后：要先核实意图，还要补抵免数据。

## 四、上线清单（每页）

- 加进 `app/lib/indexableRoutes.ts` 和 sitemap。
- 和现有 worksheet 页双向互链，在 `/paycheck-taxes` 或博客入口加链接。
- 跑 `scripts/indexnow-new-states.sh`，在 GSC 里请求编入索引。
- 页面上的数字全部从 `capital-gains.json` 导出。
- 相似度检查：任意两页不能有 8 个以上连续相同的单词。
