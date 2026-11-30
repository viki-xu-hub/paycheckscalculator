# GSC 未收录页抢救（2026-11-30）

来源：GSC 里最后抓取于 11/13–11/20、28 天 0 点击的 6 个页面。字体 2 条忽略，robots.txt 不动。

## 决策与改动

| 页面 | 处理 | 结果 |
|---|---|---|
| `/blog/semimonthly-vs-biweekly` | 重写成真正的对比文：两种频率的 2026 付薪日历、$60,000 逐行预扣、三张支票月、27 张支票年、按支票扣款的福利差异 | 正文约 4,150 词；从 `/semimonthly-paycheck-calculator` 和 `/biweekly-pay` 用描述性锚文本链入 |
| `/hourly/27-paycheck-calculator` | 单独做一版，不再用 52 页共用模板：年/月/双周/周四套换算、加班与双周算法、$25 vs $27 vs $28 差异表、州税对比、预算与 BLS 职业 | 正文约 2,550 词；和 25/26/28 的 8-gram 重合度 8.5%–9.1% |
| `/salary/65000-after-tax-calculator` | 定为 65,000 档唯一主页面；补逐周期表、州税对比、6% 401(k)、60k/70k 对比 | `/hourly/31` 是 64,480 的时薪视角，已回链主页面；`/biweekly-pay/65000` 不存在，biweekly 枢纽的 65,000 行指向本页 |
| `/nyc-paycheck-calculator` | 不合并，改做 NYC vs NY State 意图 + 五区差异；不再和 `/biweekly/nyc` 抢同一句 | 新增 NYC-only 区块；标题改为 `NYC Paycheck Calculator 2026 – New York City vs NY State Tax` |
| `/california-paycheck-calculator-with-dependents` | 补 PIT 1%–13.3%、SDI 1.3%、标准扣除 $5,706/$11,412、DE 4 $168.30、dependent exemption credit $491 | 正文 2,545 词，高于 FL 1,617、TX 1,594，不再是同族最薄 |
| `/hourly/85-paycheck-calculator` | 暂不做（词量 1,000/月，优先级最低） | 留在待办 |

## 验收口径

- 重合度：构建后 `<main>` 正文的 8-gram containment；27 页对 25/26/28 均 < 10%，目标 < 50%。
- 词数：构建后 HTML 去标签统计；CA 页已高于 FL/TX。
- 内链：`npm run check:links` 通过；目标页互链已确认。
- 收录：部署后对 5 个改动页各请求一次收录；2 周后在 GSC 看曝光/点击。

## 复跑

```bash
npm run build
npm run check:links
npm run sitemap:lastmod
```
