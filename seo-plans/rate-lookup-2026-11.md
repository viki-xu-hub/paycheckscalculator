# 地址 / ZIP 税率查询（2026-11-29）

## 做了什么

新增 `/sales-tax/rate-lookup`：

- 街道地址：Census geocoder → 经纬度 → 官方税率边界图层
- ZIP：Census ZCTA 中心点 → 同一图层；结果标注 `ZIP centroid`
- 返回：combined rate、state/county/city/special 四层、辖区、县、生效日期、官方来源
- 如果查到的官方税率与站内页面不一致，结果会同时显示两个数字并提示以官方为准

支持范围：

| 州 | 数据源 | 精度 |
|---|---|---|
| California | CDTFA Sales and Use Tax Rates ArcGIS（2026-10-01） | 地址级 |
| Texas | Texas Comptroller Sales Tax Boundaries Q4 2026 + 2026-10 地方税率表 | 地址级 |
| Ohio | 暂不支持；页面链到州官方 Finder | — |

代码：

- `app/api/rate-lookup/route.ts`
- `app/lib/rateLookup.ts`
- `app/components/RateLookup.tsx`
- `app/sales-tax/rate-lookup/page.tsx`
- `app/data/zip-centroids.json`（CA/TX/OH 共 5,024 个 ZCTA 中心点）
- `app/data/tx-rate-codes.json`（1,749 个德州 TAID → local rate）

## 实测

本地 `next start` 后：

```text
350 S Grand Ave, Los Angeles, CA 90071
→ CA 10.25% (state 7.25 / county 3.00 / city 0 / special 0), effective 2026-10-01

3030 Carson St, Torrance, CA 90503
→ CA 10.75% (state 7.25 / county 3.00 / city 0.50), effective 2026-10-01

1001 Avenida de las Americas, Houston, TX 77010
→ TX 8.25% (state 6.25 / county 0 / city 1.00 / special 1.00)

100 S Houston St, Dallas, TX 75202
→ TX 8.25% (state 6.25 / county 0 / city 1.00 / special 1.00)

100 Military Plaza, San Antonio, TX 78205
→ TX 8.25% (state 6.25 / county 0 / city 1.125 / special 0.875)

ZIP 90071 → CA 10.25%, precision ZIP centroid
ZIP 77002 → TX 8.25%, precision ZIP centroid
```

## 重要发现：洛杉矶县页面税率已过期

官方图层当前是 **2026-10-01** 生效的税率。洛杉矶县从 9.75% 上调到 10.25%（Measure ER），
所以：

| 页面 | 站内当前 | 官方当前 |
|---|---:|---:|
| Los Angeles | 9.75% | 10.25% |
| Torrance | 10.25% | 10.75% |
| Pasadena | 10.50% | 11.00% |
| Long Beach | 10.50% | 11.00% |
| Los Angeles County | 9.75% | 10.25% |

查询结果会提示这个差异，但**页面本身需要做一次税率刷新**：rate、components、editorial 里的数字、
FAQ、meta description 和图表都要一起改。否则用户在页面上看到 9.75%、在查询框里看到 10.25%，
会不信任页面。

Orange County、Costa Mesa、Ventura、Austin 等本次实测没有变化。

## 已知限制

- **ZIP 级不是地址级准确**：ZIP 跨城市/特区时只能给中心点税率；页面已明确提示。
- **Ohio 未接入**：需要 Ohio Department of Taxation 的地址级数据；当前链到官方 Finder。
- **第三方依赖**：Census geocoder、CDTFA ArcGIS、Texas Comptroller ArcGIS 都是外部服务；已加 24h/1h 缓存和错误提示。
- **没有速率限制**：公开 API 可能被滥用；如果流量起来，需要加 IP 限流或缓存层。
- **没有自动化 live API 测试**：`check:links` 只检查页面和表单存在；API 用本地 `next start` + curl 手工验证。

## 下一步

1. **刷新洛杉矶县 5 个页面到 2026-10-01 税率**（优先级最高，避免页面与查询结果矛盾）。
2. 接 Ohio 地址级数据，或明确标注“Ohio 暂不支持地址查询”。
3. 如果查询量起来，加 CDN/边缘缓存和限流。
4. 地址查询页可以做 A/B：把查询框放到加州总览页首屏，观察使用率。
