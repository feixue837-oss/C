# 公司组织架构图谱

这是一个用 [Astro](https://astro.build/) 构建的静态站点，把华为和 6 家外企的组织架构、财务、人数、薪资与工作强度拆成独立数据文件和可复用页面。站点按 GitHub Pages 项目页配置，发布地址为：

**https://feixue837-oss.github.io/C/**

页面全部为简体中文，不依赖外部 CDN。

## 站点路由

| 路径 | 内容 |
| --- | --- |
| `/C/` | 首页：进入原 7 家公司、假发供应链、食品原料产业链或教培（新东方） |
| `/C/compare/` | 原 7 家公司并排对比表 |
| `/C/wig/` | 中国假发供应链图谱，可下钻到已建档公司 |
| `/C/food/` | 植脂末、可可粉、抹茶粉产业链图谱，可下钻到已建档公司 |
| `/C/edu/` | 教培产业链图谱，以新东方为中心，可下钻到已建档公司 |
| `/C/huawei/` | 华为 Huawei |
| `/C/kuoni-tumlare/` | Kuoni Tumlare |
| `/C/ricoh/` | Ricoh 理光 |
| `/C/airbnb/` | Airbnb 爱彼迎 |
| `/C/karla-otto/` | Karla Otto |
| `/C/wiley/` | Wiley 威立 |
| `/C/dnv/` | DNV 挪威船级社 |

每家公司页都有三个标签：**组织架构**、**收入与成本费用**、**人数 · 薪资 · 强度**。组织架构支持第 1 / 2 / 3 层展开、筛选、搜索和详情抽屉。

## 本地开发

需要 Node.js 22 或更新版本。

```bash
npm install
npm run dev
```

开发服务器默认在 `http://localhost:4321/C/`。

生产构建与本地预览：

```bash
npm run build
npm run preview
```

`npm run build` 会把静态文件写到 `dist/`，并生成上述全部路由。

## 如何新增一家公司

数据和页面已经解耦。新增第 8 家公司时：

1. 在 `src/data/companies/` 下新增一个 JSON 文件，文件名就是路由 slug，例如 `src/data/companies/example-co.json`。
2. 保证 JSON 里的 `id` 与文件名一致，并填写共享字段：`name_zh`、`name_en`、`nav_label`、`nav_sub`、`sort`、`org_tree`、`financials`、`headcount`、`compensation`、`work_intensity`、`careers_url`。
3. 字段约定见 `src/data/schema.ts`。构建时会自动生成 `/C/example-co/`，顶部导航的对应分组菜单和公司搜索也会读到这家公司。原 7 家对比表只读取未设置 `atlas_group` 的公司。
4. 若这家公司属于某个行业，设置 `"atlas_group"` 为行业 id（例如 `wig`、`food`、`edu`），并填写 `chain`（所在环节、产业集群、法律主体）。行业 JSON 放在 `src/data/industries/`，文件名必须等于 `meta.id`。首页和顶部导航会自动读到新行业；行业页本身仍按该行业的内容来写。

不需要改页面组件。数字请继续带来源和精确度标注（`官方年报`、`官方年报推算`、`公开披露/媒体估算`、`公开招聘/职场参考`、`职场公开反馈`、`未公开`、`反馈不足`）；无法核实的内容标为“未公开”，不要推测。

当前 7 家公司的数据文件：

- `src/data/companies/huawei.json`
- `src/data/companies/kuoni-tumlare.json`
- `src/data/companies/ricoh.json`
- `src/data/companies/airbnb.json`
- `src/data/companies/karla-otto.json`
- `src/data/companies/wiley.json`
- `src/data/companies/dnv.json`

假发行业第一批公司：

- `src/data/companies/rebecca.json`：瑞贝卡，全产业链上市龙头
- `src/data/companies/seaforest.json`：青岛海森林，制造出口与上市辅导
- `src/data/companies/longqi.json`：许昌龙祁 / UNice，跨境品牌
- `src/data/companies/skytree.json`：天空树，国内假发片品牌
- `src/data/companies/yuantai.json`：邵阳元泰，非洲出口
- `src/data/industries/wig.json`：供应链图谱数据

食品原料第一批公司：

- `src/data/companies/jiahe.json`：佳禾食品，上市粉末油脂企业
- `src/data/companies/tianjiao.json`：天骄生物，新三板粉末油脂企业
- `src/data/companies/barry.json`：百乐嘉利宝中国，可可与巧克力原料
- `src/data/companies/ofi.json`：ofi 中国可可
- `src/data/companies/guicha.json`：贵州贵茶，抹茶
- `src/data/companies/xiangyu.json`：浙江乡雨茶业，武义抹茶
- `src/data/industries/food.json`：食品原料产业链数据

教培第一批公司：

- `src/data/companies/neworiental.json`：新东方，集团中心
- `src/data/companies/tal.json`：好未来，竞争对手
- `src/data/companies/gaotu.json`：高途，竞争对手
- `src/data/companies/eastbuy.json`：东方甄选，新东方控股的直播电商
- `src/data/companies/britishcouncil.json`：英国文化教育协会中国，雅思考试
- `src/data/companies/fltrp.json`：外研社，外语教材出版
- `src/data/industries/edu.json`：教培产业链数据

外企原始调研口径仍来自 2026-12-24 的结构化数据集；华为数字来自 2025 年年报及原页面已核实口径。

## 部署到 GitHub Pages

仓库已包含 `.github/workflows/deploy.yml`。每次推送到 `main` 时，GitHub Actions 会安装依赖、执行 `npm run build`，并把 `dist/` 发布到 GitHub Pages。

**本 PR 合并后，请把 Pages 来源改成 GitHub Actions：**

1. 打开仓库 **Settings → Pages**
2. 在 **Build and deployment** 里，将 **Source** 设为 **GitHub Actions**
3. 等待 `Deploy to GitHub Pages` 工作流跑完
4. 访问 https://feixue837-oss.github.io/C/

如果 Pages 仍指向旧的分支根目录，站点会继续找已经移除的单文件 `index.html`，新路由不会生效。

`astro.config.mjs` 中的关键配置：

```js
site: "https://feixue837-oss.github.io",
base: "/C",
```

站内链接使用 `import.meta.env.BASE_URL`，因此本地 `/C/` 和 GitHub Pages 项目页都能正确跳转。

## 7 家公司对比要点

| 公司 | 最新营收与利润率 | 全球人数 | 中国区人数 | 整体工作强度（职场公开反馈） |
| --- | --- | --- | --- | --- |
| 华为 | 2025 年 8,809.41 亿元人民币；营业利润率 11.0%，净利率 7.7% | 约 21.3 万人（官方年报） | 未公开 | 未给整体评级；终端、车 BU 高 |
| Kuoni Tumlare | 未公开；母公司 JTB 集团 FY2025 销售额 1.1333 万亿日元 | 2,000 多名（官网） | 未公开（智联平台区间 100–299 人，仅参考） | 中 |
| 理光 | FY2025 2.6083 万亿日元（+3.2%）；营业利润率 3.5%，本期利润率 2.2% | 75,635 人（官方，2026-03-31） | 7,000 多名（理光中国，2024-02） | 中 |
| 爱彼迎 | 2025 年 122.41 亿美元（+10%）；营业利润率 20.8%，净利率 20.5% | 约 8,200 人（10-K） | 未公开 | 中 |
| Karla Otto | 未公开；母公司 The Independents 收入也未公开 | 约 470–500 人（第三方估算） | 未公开（猎聘平台区间 50–99 人，仅参考） | 中高（六家外企中最低的工作生活平衡评分） |
| 威立 | FY2026 16.77 亿美元（基本持平）；营业利润率 16.5%，净利率 13.2% | 约 4,500 人（10-K） | 未公开 | 偏低 |
| DNV | 2025 年 352.91 亿挪威克朗（+0.9%）；营业利润率 12.3%，年度利润率 8.9% | 15,380 人（官方年报） | 1,080 人（官方年报） | 中 |

DNV 是唯一按业务领域公开员工人数的外企（能源系统 5,131、海事 3,629、全球共享服务与集团职能 2,053 等）。

## 核实提示

- Kuoni Tumlare“员工 70% 是女性”是官网 2023 年 4 月的口径；2026 年 WEPs 页面只给 51%–80% 的区间。官网说的是混合办公和短期旅居办公，不是完全远程。
- 理光“年假 15 天起”、爱彼迎“年假 15 天”和设备补贴、威立夏季周五半天及冥想健身课程、DNV 不打卡 / 每周两天居家 / 免费自助午餐，都没有在官方页面核实。
- 用户提供的 `mvc.wiley.cn` 是 MaterialsViews China 科研资讯社区，不是招聘页。威立官方招聘入口是 https://www.wiley.com/en-us/about-us/careers/ 。
- Kuoni Tumlare 和 Karla Otto 是私营公司，不公开收入、成本和利润，页面如实标注“未公开”，只列出母公司背景。

本项目与上述公司无关联，仅用于公开信息整理与学习。
