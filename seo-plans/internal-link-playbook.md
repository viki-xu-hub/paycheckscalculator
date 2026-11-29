# 内链层级与扩页规则（2026-11）

这份文档把站内链接的几条硬规则固定下来，避免每次扩页靠记忆：

1. **场景页（with-bonus / with-dependents / with-child-support）只从各自的州计算页链过去。**
   首页和 biweekly 汇总页不再铺 18 个州×场景链接。州页上的 `StateSituationLinks` 是唯一入口。
2. **首页只保留两类销售税链接：** 6 个处于 8–12 名区间的城市页，加上新上线页面的 5 天临时位。
   其余城市、县页一律从 `/sales-tax` 目录和所属县页进入。
3. **州主力页只留 4 个地理最相关的城市链接 + 一个 `/sales-tax` 的“see all city rates”。**
   `/california-paycheck-calculator` 的 4 个是 Los Angeles、Orange County、Costa Mesa、Torrance。
4. **县页 ↔ 市页是父子关系。**
   - 县页的城市表里，凡是有独立页面的城市都渲染成链接（`placeCell` / `salesTaxPageFor`）。
   - 市页正文顶部有一条面包屑回链：有独立县页就链县页，没有就链 `/sales-tax#county-…` 的县分组锚点（`countyHref`）。
5. **每个市页至少 3 个入站内链：目录页 + 县页（或县分组）+ 主力页/相关页。**
   `relatedSalesTaxLocations` 每次给 5 条相关链接，其中一条跨州轮换，保证像 Austin 这种单州页面也能拿到同辈链接。

## 新县 / 新市上线清单

新页面写完、构建通过后，按顺序做：

- [ ] **父级页加链接。** 市页加到所属县页的城市表；县页加到 `/sales-tax` 的县分组。
- [ ] **同州 2–3 个已有页加链接。** 优先同县兄弟页，其次同州主力页。没有旧页链接的新页等于没有入口。
- [ ] **首页挂 5 天。** 在 `app/data/sales-tax.json` 给新页写 `launchedAt: "YYYY-MM-DD"`。
      `newSalesTaxPages()` 只在 `launchedAt` 起 5 天内（`HOMEPAGE_NEW_PAGE_DAYS`）返回该页，首页自动出现、到期自动消失。
      站点是静态构建，窗口在 `next build` 时计算；到期后需要重新构建部署，链接才会真正撤下。
- [ ] **进 sitemap。** `app/lib/indexableRoutes.ts` 从 `salesTaxLocations` 自动派生，无需手改。
- [ ] **跑 IndexNow。** `scripts/indexnow-new-states.sh`。
- [ ] **相似度检查。** 任意两页不能有 8 个以上连续相同单词；县页要有自己的税率差、城市表和问答。

## 当前基线（2026-11-29）

- 首页全页内链：45 个（含 7 个新页的 5 天临时位；到期后 38 个）。首页用精简版 header/footer（`compact`），
  不再在首页铺 52 个州页和全部销售税页；完整导航保留在其他页面。
- 首页销售税区块：Costa Mesa、Torrance、Ventura County、Austin、Orange County、Los Angeles +
  `/sales-tax`；这 6 个就是当前排名 8.0–12.1 的目标页。5 天临时位依次放新页。
- `/california-paycheck-calculator` 销售税区块：Los Angeles、Orange County、Costa Mesa、Torrance +
  `/california-sales-tax-rates`（4 + 1）。
- 新增 `/california-sales-tax-rates`：加州 19 个城市/县页的总览枢纽，按县分组，所有加州页都回链它。
- `/sales-tax` 改成导航页：去掉计算器，Title 改为 “Sales Tax Rates by City and County 2026 — Directory”。
- 新增县页：Los Angeles、San Bernardino、Alameda、Riverside；新增德州城市页：Houston、Dallas、San Antonio。
- 校验脚本：`node scripts/check-internal-links.mjs`（构建后运行）。
