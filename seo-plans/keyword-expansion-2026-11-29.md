# 拓词结果：take home pay / 2027 税年 / 政策新词（2026-11-29）

口径：Google 自动补全批量抓取（美国，英文），792 条种子查询 → **4,166 个去重候选词（3,812 条美国向）**。
自动补全只证明"有人在搜、且够密"，**不给搜索量和 KD**——量价和难度是第二步的事，这里只做结构和方向判断。
原始数据：`seo-plans/keyword-candidates-2026-11-29.csv`（全量 4,166 条，带 family/州/城市/修饰词标签）。

---

## 0. 先说一个会影响排期的事实

**2027 年的税率和标准扣除已经公布了，不是"等 12 月 10 日"。**

IRS 在 **2026-11-05** 就发了 2027 税年的通胀调整（Rev. Proc. 2026-35），主流媒体当天跟报（money.com 11/5、Barron's、KPMG、Journal of Accountancy）。关键数字：

- 10% 档上限：单身 **$12,800**（比 2026 年上调）
- 37% 起征：单身 **$661,375**、夫妻合报 **$793,650**
- 标准扣除：单身 **$16,600**、户主 **$24,925**

这直接改写了上一轮的第 3 条建议：原来写"12 月 10 日前上线，吃 IRS 公布这一波"——**公布已经发生，窗口现在是开着的，而且在关**。
新闻站（money.com、Barron's、KPMG）已经用"公布"这件事占住了信息类 SERP，它们有表格但没有计算器。
所以这条线的打法不是"抢公布"，而是"**抢计算 + 精确到 2027 数字**"，上线时间从"12/10 前"提前到"本周"。
拖到 12 月，等于把最热的一段让给新闻站和已经上线的同行。

---

## 1. take home pay：不是一个页面，是一个站中站

美国向 **1,092 条**，结构比上一轮估的"主词 + 州"要宽得多：

| 修饰维度 | 条数 | 例子 |
|---|---:|---|
| 州 | 568（覆盖 49 个州） | take home pay calculator california / in texas / new jersey |
| 城市 | 93 | take home pay calculator nyc / chicago / boston / seattle / denver / washington dc |
| 发薪周期 | 105 | weekly / biweekly / monthly / hourly / yearly take home pay calculator |
| 金额 | 60 | take home pay on 100k salary / 50k / 150k / 200k |
| 问句 | 77 | is take home pay gross or net / does it include tax / how to calculate from w2 |
| 州间对比 | 20+ | take home pay calculator texas vs california / comparison between states |

几个判断：

1. **州不是 50 个都要做。** 补全里 49 个州都有词，但密度差异很大：california(31)、texas(25)、florida(20)、illinois(19)、washington(17)、new york(16)、colorado(15)、ohio(14)、georgia(13) 是第一梯队，和上一轮的量级排序基本吻合。**先做 CA / TX / FL / IL / NY 五个，再看 GSC。**
2. **城市词是白捡的。** nyc、chicago、boston、seattle、dc、denver 都有独立补全，而且本地税率确实不同（NYC 有市税、芝加哥有市税）。这批词量小但难度低，适合挂在州页下面做子页，不用单独建栏目。
3. **周期词和金额词是"同一个计算器的不同入口"**，不要各建一页——挂参数即可，否则就是自己跟自己抢。这一点和上一轮说的"整族收进一个页面"一致。
4. **问句词（77 条）是 FAQ 素材，不是页面。** "is take home pay gross or net""does take home pay include tax"这类是定义型意图，塞进主页面 FAQ 就行。

**站内覆盖：0。** 313 条 sitemap 里没有任何 take-home URL；擦边的只有 `/net-pay-calculator` 和 44 个 `/salary/*-after-tax-calculator`。所以这条线是从零开始，不存在"改现有页"的省事路径。

---

## 2. 2027 税年：495 条，是这一批里唯一"成体系"的新词族

| 子族 | 条数 | 说明 |
|---|---:|---|
| 税率表（含申报身份） | 226 | 2027 tax brackets + married filing jointly / single / head of household / mfj / over 65 |
| 其中：按申报身份 | 109 | 只覆盖身份变体的那部分 |
| 时间问句 | 24 | when will 2027 brackets be released / are they out yet / announced |
| 州级 2027 | 24 | 2027 california income tax brackets、hawaii、nebraska、ohio、oregon、virginia、wisconsin |
| 标准扣除 | 60 | 2027 standard deduction + mfj / over 65 / seniors |
| W-4 | 14 | 2027 w4 form / w4p / release date / pdf |
| paycheck 周边 | 17 | 2027 paycheck calculator、2027 paycheck calendar、2027 3 paycheck months |

判断：

- **"when will 2027 brackets be released" 有 24 种写法**，说明用户还没普遍意识到已经公布了——这正是"公布了但没人讲清楚"的缝。页面第一段直接回答"已公布，数字如下"，CTR 会好。
- **"2027 paycheck calendar / 3 paycheck months"（17 条里的一部分）是独立机会**：这是"哪几个月发三次工资"的日历需求，站上现在有 `/biweekly-paycheck-calculator` 但没有 2027 日历。量不大，但转化路径极短，适合做 2027 页的一个模块，不单独建站。
- **W-4 2027（14 条）**：站上只有 `/w4v-form`，没有 2027 版。IRS 通常 12 月才发新版 W-4，这批词现在搜的人是在找"新版出了没"，属于可以等、但要在 12 月中补一页的。
- **州级 2027（24 条）**：加州、夏威夷、内布拉斯加、俄亥俄、俄勒冈、弗吉尼亚、威斯康星。税局公布各州 2027 税率的时间参差，这批词要按州跟进，不能一次铺。

---

## 3. 政策词：量大，但站上已有页，不新建

`no tax on overtime`（283 条）和 `no tax on tips`（272 条）是这批里体量最大的两个族，里面全是"bill passed / expiration date / income limit / calculator / how does it work"。

但：站上已经有 `/no-tax-on-overtime`，而且上一轮已经定了"不再投入"。这次拓词只确认了一件事——**这两个族的搜索还在高位，且出现了 2026 口径的词（no tax on overtime 2026 / no tax on tips 2026）**。所以处理方式是：**不新建，把现有页的年份口径从 2025 更新到 2026/2027，并补一个"我能省多少"的计算模块**。这是维护动作，不占这轮的新建额度。

---

## 4. 顺带冒出来的两小簇

- **2027 exempt salary threshold（CA / WA）**：2027 exempt salary threshold california、2027 minimum salary washington state 这一簇，是" exempt 员工最低年薪"的劳动法口径，不是所得税。站上没有任何承接页。属于"看到了，但这轮不碰"——它和工资单计算器的主线偏离，且各州每年 10-12 月才定数。
- **by-state 对比词**（38 条）：take home pay by state、paycheck calculator between states、salary calculator between states。这是**一个页面**的天然承接词（交互对比表），不是 50 个页面。建议并进 take home pay 主页面做一张"选两个州对比"的表，单独建 `/take-home-pay-by-state` 也可以。

---

## 5. 给第二步的候选池（24 条，按优先级）

第二步做难度预筛，就从这里挑。已标注上一轮已核实过的 KD。

| # | 关键词 | 承接方式 | 已知 KD | 备注 |
|---|---|---|---:|---|
| 1 | take home pay calculator | 新主页 `/take-home-pay-calculator` | 39.8 | 零覆盖，主词 |
| 2 | take home pay calculator california | 州页 | 26.2 | 最弱占位 DR 2 |
| 3 | take home pay calculator texas | 州页 | 待查 | 德州无州税，好写 |
| 4 | take home pay calculator florida | 州页 | 待查 | 同上 |
| 5 | take home pay calculator illinois | 州页 | 37.0 | 已有 IL 所得税页可互链 |
| 6 | take home pay calculator new york | 州页 | 待查 | NYC 市税可做子页 |
| 7 | take home pay calculator nc | 州页 | 待查 | 上一轮列为第二批 |
| 8 | take home pay calculator nj | 州页 | 待查 | 与 new jersey 同组，只算一次 |
| 9 | take home pay by state | 主页模块或对比页 | 待查 | 对比意图 |
| 10 | take home pay calculator nyc | 子页 | 待查 | 市税差异化 |
| 11 | 2027 income tax brackets | 新页 `/2027-income-tax-brackets` | 42.3 | 已公布，本周上线 |
| 12 | 2027 tax brackets married filing jointly | 同页分节/锚点 | 待查 | 109 条身份变体里最大 |
| 13 | 2027 standard deduction | 同页分节 | 待查 | 74 条 |
| 14 | 2027 paycheck calculator | 同页模块 | 待查 | 131 条周边 |
| 15 | when will 2027 tax brackets be released | FAQ | — | 24 种时间问句，回答"已公布" |
| 16 | 2027 california income tax brackets | 州节 | 待查 | 州级 2027 里最密 |
| 17 | does texas have state income tax | 独立问答页 | 35.9 | 上一轮已定，SERP 有 Reddit |
| 18 | take home pay calculator weekly | 参数，不建页 | — | 周期变体，别单独建 |
| 19 | take home pay on 100k salary | 参数，不建页 | — | 金额变体 |
| 20 | is take home pay gross or net | FAQ | — | 定义型 |
| 21 | net pay calculator | 已有页，查重叠 | 32.4 | 和 take home 语义近，先定归属 |
| 22 | 2027 w4 form | 12 月中一页 | 待查 | 等 IRS 发新版 |
| 23 | 2027 paycheck calendar | 模块 | 待查 | 3 paycheck months |
| 24 | take home pay calculator chicago | 子页 | 待查 | 市税，量小难度低 |

**明确不做**（沿用上一轮结论，这轮拓词没有推翻）：hourly wage to annual salary calculator、salary to hourly calculator、gross pay calculator、overtime pay calculator。补全里这些族依然在，但没有出现新的变体，说明需求结构没变。

---

## 6. 待核实

1. **量价和 KD 全部待查**：这轮只有结构，没有搜索量。第二步至少要拿到 #1–#11 的量价，否则州页排序还是拍脑袋。
2. **`/net-pay-calculator` 和 take home pay 主页面谁承接主词**：两页语义高度重叠，必须先定一个，否则新页上线就是自己打自己。建议 net pay 页保留"净薪计算"的技术口径，take home 页承接口语化搜索。
3. **2027 页的 SERP 现状**：公布后新闻站涌入，KD 42.3 是公布前测的，**现在大概率更高**，第二步要重测。
4. GSC 里的"新出现查询"这轮没拿到（没有 GSC 导出），如果能导一份近 28 天的 query 报表，可以和这批补全词做交集，优先级会更准。