# Take-home pay 上线记录（2026-11-29）

目标：先把 NC / NJ 两个州页做出结果（KD 17.3 / 20.2），再上 `/take-home-pay-calculator`（6 周进前 30），然后扩到 CA / NY / TX / FL / IL / GA / WA / OH，最后用 `/take-home-pay-by-state` 给 50 州页补足入站内链。

## 0. 先解决互抢

| 页面 | 定位 | 改动 |
|---|---|---|
| `/` | 只承接 paycheck calculator | Title / OG 改为 `Paycheck Calculator 2026 – Free After-Tax Pay Estimator`，H1 改为 `Paycheck Calculator 2026`，Title 不再出现 take-home |
| `/take-home-pay-calculator` | 口语化 take-home 主页面 | 新建，首屏就是计算器 |
| `/net-pay-calculator` | net pay 定义 / 公式内容页 | 去掉首屏交互计算器，Title 改为 `Net Pay: Definition, Formula, and Gross-to-Net Example (2026)`，正文保留 net pay 表并导向 take-home 计算器 |
| `/hourly-paycheck-calculator`、`/hourly-wage-calculator` | 不再把 "net pay calculator" 作为锚文本指向 net-pay | 指向 take-home 计算器 |

## 1. 新页面

| URL | Title | 首屏 / 内容 | 结构 |
|---|---|---|---|
| `/take-home-pay-calculator` | `Take-Home Pay Calculator 2026 – After-Tax Pay by State` | 年薪/时薪切换 + 州 + 报税身份 + 401(k)，结果即时 | 周期换算表、$50k/$75k/$100k/$150k 表、五州对比、what is、how to、10 条 FAQ |
| `/take-home-pay-by-state` | `Take-Home Pay by State 2026 – All 50 States Compared` | 50 州一张表，按 $75k 税后排名 | 每行链到州页、州税、双周税后、有效税率；另有 no-income-tax 与 highest/lowest 段 |

两页都已加入 `INDEXABLE_PATHS`，自动进 sitemap，canonical 为自身。

## 2. 十个州页

统一 Title 结构：`{State} Paycheck Calculator 2026 – {ST} Take-Home Pay & Net Pay`，原主词保持在最前。

| 州 | URL | 新增正文 |
|---|---|---|
| NC | `/north-carolina-paycheck-calculator` | 4.09% flat + $12,750 标准扣除；$80k 税种明细 + 年/月/双周/周表 |
| NJ | `/new-jersey-paycheck-calculator` | 1.4%–10.75% 累进 + UI/WF、TDI、FLI；$80k 表 |
| CA | `/california-paycheck-calculator` | 1%–13.3% + 1.3% SDI；$80k 表 |
| NY | `/new-york-paycheck-calculator` | NYS 4%–10.9% + PFL；NYC 市税作为页内差异表，不另建页 |
| TX | `/texas-paycheck-calculator` | 无州所得税；只有联邦 + FICA；$80k 表 |
| FL | `/florida-paycheck-calculator` | 无州所得税；$80k 表 |
| IL | `/illinois-paycheck-calculator` | 4.95% flat；$80k 表 |
| GA | `/georgia-paycheck-calculator` | 4.99%（2026-05-11 起）；$80k 表；同步修正旧 5.39% 文案 |
| WA | `/washington-paycheck-calculator` | 无所得税 + Paid Leave / WA Cares；$80k 表 |
| OH | `/ohio-paycheck-calculator` | 1.6%–3.4%（2026-08-01 起）+ 地方税说明；$80k 表 |

$80k 表由 `app/components/TakeHomeBreakdown.tsx` 用 `calculatePaycheck` 服务端渲染，和计算器同一引擎，不手写数字。州税文案在 `app/lib/takeHomePay.ts`。

## 3. 内链

- 50 州枢纽表链接全部 50 个州页。
- `/state-paycheck-calculators` 新增 take-home 枢纽和计算器链接。
- 每个州页正文新增到 `/take-home-pay-by-state` 与 `/take-home-pay-calculator` 的链接。
- 全站非首页 footer 增加 Take-Home Pay 组；首页保持 compact footer，不增加首页链接预算。
- 校验脚本：`scripts/check-take-home-links.mjs`，要求每个州页至少 2 个上下文入站来源（枢纽 + 州目录）。

## 4. 验证

```bash
npm run build
npm run check:take-home
npm run check:links
```

- `check:take-home`：Title、50 州表、10 个 $80k 示例、每州 ≥2 入站，全部通过。
- `check:links`：当前失败 1 条 `homepage internal links = 47 (max 45)`。这与本次改动无关（首页只改 Title/H1，未加链接）；是 2026-11-29 七个销售税新页的 5 天首页临时位仍在窗口内，首页链接数从 45 涨到 47。窗口结束后重建会回到预算内。

## 5. 排名验收（需要 GSC）

- NC / NJ：上线后 2–4 周看 `take home pay calculator nc`、`take home pay calculator nj` 是否进前 20；本次只完成页面与索引层。
- `/take-home-pay-calculator`：6 周看 `take home pay calculator` 是否进前 30。
- 50 州页：看每页是否至少从枢纽和州目录拿到 2 条入站；排名要等抓取/索引后再判断。
- 建议在 GSC 里对两页分别建 query filter，避免和 `net pay calculator`、`paycheck calculator` 混看。

## 6. 后续

1. 5 天销售税首页窗口结束后重跑 `npm run check:links`，确认回到 45。
2. NC / NJ 先单独观察 2 周；如果进前 20，再把同样结构复制到剩余 40 州。
3. 如果 `/take-home-pay-calculator` 六周没进前 30，优先加“州 × 薪资”可交互表和 FAQ，而不是继续加字数。
4. `/net-pay-calculator` 观察是否仍抢 `net pay calculator`；如果掉得太多，可把表格页脚改成“net pay definition”锚文本，但不恢复首屏计算器。
