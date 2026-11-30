
import csv, json
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.utils import get_column_letter

SRC = "seo-plans/keyword-candidates-2026-11-29.csv"
OUT = "seo-plans/take-home-pay-keywords-2026-11-29.xlsx"

rows = []
with open(SRC, newline="", encoding="utf-8") as f:
    for r in csv.DictReader(f):
        r["hits"] = int(r["hits"]); r["foreign"] = int(r["foreign"])
        rows.append(r)

FAM_LABEL = {
    "take-home": "take home pay",
    "2027-tax-year": "2027 税年",
    "policy": "no tax on overtime / tips",
    "by-state": "州间对比",
    "adjacent": "其他相邻词",
    "2028-tax-year": "2028 税年",
}

def sheet(wb, title, data, note=None):
    ws = wb.create_sheet(title)
    headers = ["关键词", "词族", "州", "城市", "修饰", "出现次数", "非美国", "来源种子"]
    ws.append(headers)
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="305496")
        c.alignment = Alignment(vertical="center")
    for r in data:
        ws.append([r["term"], FAM_LABEL.get(r["family"], r["family"]), r["state"], r["city"], r["mods"], r["hits"], r["foreign"], r["seeds"]])
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = "A1:H%d" % (len(data) + 1)
    widths = [52, 18, 16, 14, 18, 9, 8, 40]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    if note:
        ws["J2"] = note
        ws["J2"].alignment = Alignment(wrap_text=True, vertical="top")
        ws.column_dimensions["J"].width = 38
    return ws

wb = Workbook()
ov = wb.active
ov.title = "总览"
ov["A1"] = "take home pay / 2027 税年 拓词结果（2026-11-29）"
ov["A1"].font = Font(bold=True, size=14)
ov["A2"] = "来源：Google 自动补全（美国 / 英文），792 条种子查询 → 4,166 个去重候选词。只有需求结构，没有搜索量和 KD。"
ov["A2"].alignment = Alignment(wrap_text=True)
ov.column_dimensions["A"].width = 30
ov.column_dimensions["B"].width = 16
ov.column_dimensions["C"].width = 62

us = [r for r in rows if not r["foreign"]]
stats = [
    ("词族（美国向）", "词数", "说明"),
    ("take home pay", sum(1 for r in us if r["family"]=="take-home"), "站内 0 覆盖，主词 + 49 州 + 22 城市 + 周期/金额变体"),
    ("2027 税年", sum(1 for r in us if r["family"]=="2027-tax-year"), "已公布（11/5），税率表/标准扣除/W-4/州级"),
    ("no tax on overtime / tips", sum(1 for r in us if r["family"]=="policy"), "站上已有 /no-tax-on-overtime，只维护不新建"),
    ("州间对比", sum(1 for r in us if r["family"]=="by-state"), "by state / between states，一个对比页"),
    ("其他相邻词", sum(1 for r in us if r["family"]=="adjacent"), "paycheck / income tax / net pay 等既有词族"),
]
for i, (a, b, c) in enumerate(stats, start=4):
    ov.cell(row=i, column=1, value=a)
    ov.cell(row=i, column=2, value=b if i > 4 else b)
    ov.cell(row=i, column=3, value=c)
    ov.cell(row=i, column=3).alignment = Alignment(wrap_text=True, vertical="top")
    if i == 4:
        for col in (1, 2, 3):
            ov.cell(row=i, column=col).font = Font(bold=True)

ov["A10"] = "美国向合计"
ov["B10"] = len(us)
ov["C10"] = "表内另保留 %d 条非美国查询（标在“非美国”列），默认排在每个 sheet 末尾" % (len(rows) - len(us))
ov["A10"].font = Font(bold=True)
ov["C10"].alignment = Alignment(wrap_text=True)
ov["A2"].alignment = Alignment(wrap_text=True, vertical="top")

th = [r for r in rows if r["family"] == "take-home"]
th.sort(key=lambda r: (r["foreign"], -r["hits"], r["state"], r["term"]))
sheet(wb, "take-home", th, "州 568 条，覆盖 49 个州；城市 93；周期 105；金额 60；问句 77；对比 20+")

y27 = [r for r in rows if r["family"] == "2027-tax-year"]
y27.sort(key=lambda r: (r["foreign"], -r["hits"], r["term"]))
sheet(wb, "2027税年", y27, "税率表 226 条，标准扣除 60，时间问句 24，W-4 14，州级 24")

pol = [r for r in rows if r["family"] == "policy"]
pol.sort(key=lambda r: (r["foreign"], -r["hits"], r["term"]))
sheet(wb, "政策词", pol, "no tax on overtime 283 / no tax on tips 272；站上已有页，只更新年份口径")

by = [r for r in rows if r["family"] == "by-state"]
by.sort(key=lambda r: -r["hits"])
sheet(wb, "州间对比", by, "take home pay by state / between states 一组，建议并进主页面对比表")

allrows = sorted(rows, key=lambda r: (r["foreign"], r["family"], -r["hits"]))
ws = wb.create_sheet("全部 4166 条")
ws.append(["关键词", "词族", "州", "城市", "修饰", "出现次数", "非美国", "来源种子"])
for c in ws[1]:
    c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="305496")
for r in allrows:
    ws.append([r["term"], FAM_LABEL.get(r["family"], r["family"]), r["state"], r["city"], r["mods"], r["hits"], r["foreign"], r["seeds"]])
ws.freeze_panes = "A2"; ws.auto_filter.ref = "A1:H%d" % (len(allrows)+1)
for i, w in enumerate([52,18,16,14,18,9,8,40], start=1):
    ws.column_dimensions[get_column_letter(i)].width = w

ws2 = wb.create_sheet("短名单24")
ws2.append(["#", "关键词", "承接方式", "已知 KD", "备注"])
for c in ws2[1]:
    c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="C00000")
short = [
 (1,"take home pay calculator","新主页 /take-home-pay-calculator","39.8","零覆盖，主词"),
 (2,"take home pay calculator california","州页","26.2","最弱占位 DR 2"),
 (3,"take home pay calculator texas","州页","待查","德州无州税"),
 (4,"take home pay calculator florida","州页","待查","无州税"),
 (5,"take home pay calculator illinois","州页","37.0","已有 IL 所得税页可互链"),
 (6,"take home pay calculator new york","州页","待查","NYC 市税可做子页"),
 (7,"take home pay calculator nc","州页","待查","第二批"),
 (8,"take home pay calculator nj","州页","待查","与 new jersey 同组"),
 (9,"take home pay by state","主页模块/对比页","待查","对比意图"),
 (10,"take home pay calculator nyc","子页","待查","市税差异化"),
 (11,"2027 income tax brackets","新页 /2027-income-tax-brackets","42.3","已公布，本周上线"),
 (12,"2027 tax brackets married filing jointly","同页分节","待查","身份变体最大"),
 (13,"2027 standard deduction","同页分节","待查","60 条"),
 (14,"2027 paycheck calculator","同页模块","待查","17 条周边"),
 (15,"when will 2027 tax brackets be released","FAQ","—","24 种时间问句"),
 (16,"2027 california income tax brackets","州节","待查","州级 2027 最密"),
 (17,"does texas have state income tax","独立问答页","35.9","SERP 有 Reddit 帖"),
 (18,"take home pay calculator weekly","参数，不建页","—","周期变体"),
 (19,"take home pay on 100k salary","参数，不建页","—","金额变体"),
 (20,"is take home pay gross or net","FAQ","—","定义型"),
 (21,"net pay calculator","已有页，查重叠","32.4","先定归属"),
 (22,"2027 w4 form","12 月中一页","待查","等 IRS 新版"),
 (23,"2027 paycheck calendar","模块","待查","3 paycheck months"),
 (24,"take home pay calculator chicago","子页","待查","市税，量小难度低"),
]
for row in short:
    ws2.append(list(row))
ws2.freeze_panes = "A2"
for i, w in enumerate([5,46,32,10,40], start=1):
    ws2.column_dimensions[get_column_letter(i)].width = w

wb.save(OUT)
print("saved", OUT, len(rows), "rows")