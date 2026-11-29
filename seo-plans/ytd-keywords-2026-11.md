# /ytd-calculator 词族与落点（2026-11）

口径：美国，Google Ads 搜索量分桶，月均。CPC 为 Ads 报价，仅作变现判断，不是精确值。
难度只对主词有 GoEasy 预筛值；其余词未跑难度，表格留空，不要当成 0。

页面：`app/ytd-calculator/page.tsx`（Title: YTD Calculator 2026 — Year to Date Income，H1: YTD Calculator，canonical 自指）。
站上早就有这页，问题不是缺页面。

## 一、词与落点

| 关键词 | 月搜索量 | CPC(USD) | 预筛难度 | 意图 | 页面承接位置 |
| --- | --- | --- | --- | --- | --- |
| ytd calculator | 1,600 | 3.35 | 32.8（容易） | 工具 | H1 + 首屏计算器 |
| ytd salary calculator | 590 | — | — | 年化/换算 | H2「How to Annualise a YTD Figure」+ 发薪次数模式 |
| ytd income calculator | 590 | — | — | 同上（与上词同组，590 是整组数，不可相加） | H2「How to Calculate YTD Income by Hand」 |
| income ytd calculator | 260 | — | — | 释义 | FAQ「What does YTD mean on a pay stub」 |
| payroll ytd calculator | 110 | 4.01 | — | 薪酬/对账 | H2「Mid-Year Checks Worth Doing」 |
| ytd monthly income calculator | 110 | — | — | 月均 | 计算器「Average monthly income」行 |
| ytd pay | 90 | — | — | 释义 | H2「What YTD Means and Which Number to Use」 |
| ytd earnings | 90 | — | — | 释义 | 同上 |
| ytd calculator income | 90 | — | — | 工具 | 首屏 hero copy |
| ytd paycheck calculator | 50 | 7.61 | — | 工资单 | FAQ「What does a YTD pay calculator do」 |
| hourly 换算类长尾（未逐个核） | 10~30 | — | — | 换算 | 计算器新增「Equivalent hourly rate (2,080 h/yr)」行 |
| ytd to annual salary calculator | 10~30 | — | — | 年化 | 发薪次数模式 |
| ytd to monthly income calculator | 10~30 | — | — | 月均 | 按日期模式 |
| pay stub ytd | 10~30 | — | — | 工资单 | FAQ「What does YTD mean on a pay stub」 |

长尾全部 10~30 量级，不再单列。

## 二、不做

- `gm ytd calculator`（170）：GM Financial 品牌词，站上抢不到，也不该抢。
- `ytd return calculator`、`s&p 500 ytd return calculator`：投资收益口径，和发薪站不搭。
- `ytd tax calculator australia`：澳洲市场。

## 三、页面层动作（本次已改）

1. 计算器补「Equivalent hourly rate (2,080 h/yr)」，接 `ytd hourly rate calculator` 一类。
2. 首段把 `YTD salary calculator`、`YTD paycheck calculator` 两种说法并进去，不再只写 income/pay。
3. 内链：`/income-calculator`、`/net-pay-calculator`、`/hourly-wage-calculator` 三页各加一条指向本页。

## 四、待核实（本地无法判断，要 GSC）

- 本页是否已被收录、被谷歌选哪个规范网址。站点地图里有 `/ytd-calculator`，但收录状态要读 GSC 网址检查。
- 「该网址出词表只有 1 个词、且落地页是 /california-paycheck-calculator」这条是外部工具快照口径，仓库里没有对应数据文件可以复核。
- 上限估算（整族约 2,800/月、第 5 名 × 5% CTR ≈ 140 访问/月）是假设，不是实测。

## 五、优先级

CPC 3.35~7.61 美元，单页变现质量好于多数工具页，但整族量级远小于 `bonus tax calculator`（22,200 / KD 16.3）。
报税季峰值在 2~3 月，先做 bonus 线，ytd 排在其后。
