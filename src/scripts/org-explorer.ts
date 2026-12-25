type OrgNode = {
  id: string;
  name: string;
  type: string;
  level: number;
  conf?: string;
  category?: string;
  biz?: boolean;
  plain?: string;
  scale?: string[];
  roles?: string[];
  source?: Array<string | { title: string; url?: string }>;
  children?: OrgNode[];
  parent?: OrgNode | null;
  path?: OrgNode[];
  _hit?: boolean;
  _visible?: boolean;
};

type CompanyPayload = {
  id: string;
  name_en: string;
  name_zh: string;
  filter_mode: "huawei" | "category";
  org_tree: OrgNode;
  node_headcount: Record<string, { v: string; acc: string; src: string }>;
  node_intensity: Record<string, { r: string; why: string; unit?: string }>;
  pay_root: string;
  pay_campus: string;
  compensation: any;
  header_layout: string;
};

const TYPE_LABEL: Record<string, string> = {
  parent: "集团母体",
  internal: "内部体系",
  company: "独立公司",
  mixed: "兼有内部体系与独立公司",
  group: "分组",
};
const CAT_LABEL: Record<string, string> = {
  business: "业务板块",
  function: "职能平台",
  china: "中国区",
  governance: "治理/母公司",
  region: "区域",
};
const ACC_CLASS: Record<string, string> = {
  官方年报: "official",
  官方年报推算: "derived",
  "公开披露/媒体估算": "media",
  "公开招聘/职场参考": "ref",
  职场公开反馈: "feedback",
  未公开: "none",
  official: "official",
  derived: "derived",
  media: "media",
  ref: "ref",
  feedback: "feedback",
  none: "none",
};
const ACC_LABEL: Record<string, string> = {
  official: "官方年报",
  derived: "官方年报推算",
  media: "公开披露/媒体估算",
  ref: "公开招聘/职场参考",
  feedback: "职场公开反馈",
  none: "未公开",
};

function esc(s: unknown) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
function accBadge(k: string) {
  const cls = ACC_CLASS[k] || "none";
  const label = ACC_LABEL[k] || k || "未公开";
  return `<span class="acc ${cls}">${esc(label)}</span>`;
}

export function bootOrgExplorer() {
  const dataEl = document.getElementById("company-data");
  if (!dataEl) return;
  const company = JSON.parse(dataEl.textContent || "{}") as CompanyPayload;
  const DATA = company.org_tree;
  const HC = company.node_headcount || {};
  const WI = company.node_intensity || {};
  const byId: Record<string, OrgNode> = {};

  (function walk(n: OrgNode, parent: OrgNode | null, path: OrgNode[]) {
    n.parent = parent;
    n.path = path.concat([n]);
    byId[n.id] = n;
    (n.children || []).forEach((c) => walk(c, n, n.path!));
  })(DATA, null, []);

  const state = { depth: 2, filter: "all", q: "", selected: DATA.id, expanded: {} as Record<string, boolean> };

  function setDepth(d: number) {
    state.depth = d;
    state.expanded = {};
    (function w(n: OrgNode) {
      if (n.children && n.children.length) state.expanded[n.id] = n.level < d;
      (n.children || []).forEach(w);
    })(DATA);
    state.expanded[DATA.id] = true;
  }

  function textOf(n: OrgNode) {
    const parts = [n.name, n.plain || "", TYPE_LABEL[n.type] || "", CAT_LABEL[n.category || ""] || ""];
    (n.scale || []).forEach((s) => parts.push(s));
    (n.roles || []).forEach((s) => parts.push(s));
    (n.children || []).forEach((c) => {
      parts.push(c.name, c.plain || "");
      (c.roles || []).forEach((r) => parts.push(r));
    });
    return parts.join(" ").toLowerCase();
  }

  function selfMatchFilter(n: OrgNode) {
    if (state.filter === "all") return true;
    if (company.filter_mode === "huawei") {
      if (state.filter === "biz") return !!n.biz;
      if (state.filter === "internal") return n.type === "internal" || n.type === "mixed";
      if (state.filter === "company") return n.type === "company" || n.type === "mixed";
      return true;
    }
    return n.category === state.filter;
  }

  function evaluate(n: OrgNode, q: string): { visible: boolean; hit: boolean } {
    const selfHit = !q || textOf(n).indexOf(q) >= 0;
    let childVisible = false;
    let descHit = false;
    (n.children || []).forEach((c) => {
      const r = evaluate(c, q);
      if (r.visible) childVisible = true;
      if (r.hit) descHit = true;
    });
    n._hit = !!q && selfHit && (company.filter_mode === "huawei" ? selfMatchFilter(n) : true);
    let visible: boolean;
    if (company.filter_mode === "huawei") {
      if (state.filter === "biz") {
        const inBiz = (n.path || []).some((p) => p.biz);
        visible = (inBiz && selfHit) || childVisible;
        if (inBiz && !q) visible = true;
      } else {
        visible = (selfMatchFilter(n) && selfHit) || childVisible;
      }
    } else if (state.filter === "all") {
      visible = selfHit || childVisible;
    } else {
      const inCat = (n.path || []).some((p) => p !== DATA && p.category === state.filter);
      n._hit = !!q && selfHit && (inCat || childVisible);
      visible = (inCat && selfHit) || childVisible;
    }
    if (n === DATA) visible = true;
    n._visible = visible;
    return { visible, hit: !!n._hit || descHit };
  }

  function tagHtml(n: OrgNode) {
    if (n.level === 0) return "";
    if (n.type === "group") return "";
    const label = n.type === "mixed" ? "兼有" : TYPE_LABEL[n.type];
    return `<span class="tag ${n.type}">${esc(label)}</span>`;
  }

  function renderNode(n: OrgNode): string {
    const kids = (n.children || []).filter((c) => c._visible);
    const hasKids = kids.length > 0;
    let open = !!state.expanded[n.id] || (!!state.q && hasKids) || (state.filter !== "all" && hasKids && (company.filter_mode !== "huawei" || n.level < 2));
    if (state.filter !== "all" && hasKids && !state.q) open = true;
    const hc = HC[n.id];
    const wi = WI[n.id];
    let html = `<li class="node" data-level="${n.level}" data-id="${esc(n.id)}">`;
    html += `<div class="row-n${state.selected === n.id ? " sel" : ""}${n._hit ? " hit" : ""}" data-id="${esc(n.id)}">`;
    html += `<button class="tw${hasKids ? "" : " leaf"}" data-toggle="${esc(n.id)}" aria-label="展开或收起" type="button">${open ? "▾" : "▸"}</button>`;
    html += `<span class="nm">${esc(n.name)}</span>`;
    html += tagHtml(n);
    if (n.conf === "public") html += `<span class="conf">公开资料</span>`;
    if (hc) html += `<span class="hc"><b>${esc(hc.v)}</b>${accBadge(hc.acc)}</span>`;
    if (wi) html += `<span class="wi">强度 ${esc(wi.r)}</span>`;
    if (n.level > 0 && n.plain) html += `<span class="desc-inline">${esc(n.plain)}</span>`;
    html += "</div>";
    if (hasKids && open) {
      html += `<ul class="nodes">`;
      kids.forEach((c) => { html += renderNode(c); });
      html += "</ul>";
    }
    html += "</li>";
    return html;
  }

  function list(arr: string[], cls: string) {
    return `<ul class="${cls}">${arr.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
  }

  function srcList(arr: OrgNode["source"]) {
    if (!arr || !arr.length) return "";
    return `<ul class="src">${arr.map((s) => {
      if (s && typeof s === "object") {
        return `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a>` : esc(s.title)}</li>`;
      }
      return `<li>${esc(s)}</li>`;
    }).join("")}</ul>`;
  }

  function chinaPayShort() {
    const ch = company.compensation?.china || {};
    const bands = ch.bands || [];
    if (!bands.length) return `<div><span class="acc none">未公开</span></div>`;
    let h = `<div>${accBadge(ch.accuracy)} 中国区岗位参考：</div><ul class="scale">`;
    bands.slice(0, 4).forEach((b: any) => { h += `<li>${esc(b.role)}：${esc(b.range)}</li>`; });
    if (bands.length > 4) h += `<li>……共 ${bands.length} 条，见“人数 · 薪资 · 强度”页</li>`;
    return h + "</ul>";
  }

  function renderDrawer() {
    const n = byId[state.selected] || DATA;
    const d = document.getElementById("drawer")!;
    const crumb = (n.path || []).slice(0, -1).map((p) => esc(p.name)).join(" › ");
    let h = `<button class="close" id="closeDrawer" type="button">关闭</button>`;
    h += `<div class="d-head">`;
    h += `<div class="crumb">${crumb || esc(company.header_layout === "huawei" ? "华为组织架构" : company.name_en + " 组织架构")}${n.level ? " · 第 " + n.level + " 层" : ""}</div>`;
    h += `<h2 class="d-title">${esc(n.name)}</h2><div class="d-tags">`;
    if (n.level > 0 && n.type !== "group") h += `<span class="tag ${n.type}">${esc(TYPE_LABEL[n.type] || n.type)}</span>`;
    if (company.filter_mode === "huawei" && n.biz) h += `<span class="tag biz">五大业务板块</span>`;
    if (company.filter_mode !== "huawei" && n.level > 0 && CAT_LABEL[n.category || ""]) h += `<span class="tag biz">${esc(CAT_LABEL[n.category || ""])}</span>`;
    if (n.conf === "public") h += `<span class="conf">公开资料，非官方组织图</span>`;
    h += `</div></div><div class="d-body">`;
    h += `<div class="d-sec"><h3>一句话大白话解释</h3><div class="plain">${esc(n.plain || "")}</div></div>`;
    if (n.scale && n.scale.length) h += `<div class="d-sec"><h3>体量 / 规模</h3>${list(n.scale, "scale")}</div>`;
    const kids = n.children || [];
    if (kids.length) {
      h += `<div class="d-sec"><h3>${n.level >= 2 ? "第 3 层细分" : "下辖"}（${kids.length}）</h3><ul class="l3">`;
      kids.forEach((c) => {
        h += `<li><div class="n"><a href="#" data-goto="${esc(c.id)}">${esc(c.name)}</a>`;
        if (c.type !== "group") h += `<span class="tag ${c.type}">${esc(c.type === "mixed" ? "兼有" : TYPE_LABEL[c.type])}</span>`;
        if (c.conf === "public") h += `<span class="conf">公开资料</span>`;
        h += `</div>${c.plain ? `<div class="d">${esc(c.plain)}</div>` : ""}</li>`;
      });
      h += `</ul></div>`;
    }
    const hc = HC[n.id];
    if (company.header_layout === "huawei") {
      if (hc) h += `<div class="d-sec"><h3>人数</h3><div>${esc(hc.v)} ${accBadge(hc.acc)}</div><div class="src" style="margin-top:4px">${esc(hc.src)}</div></div>`;
      if (n.id === DATA.id) h += `<div class="d-sec"><h3>薪资水平</h3><div>${esc(company.pay_root)} ${accBadge("derived")}</div><div style="margin-top:6px">${esc(company.pay_campus)} ${accBadge("ref")}</div></div>`;
      else if (hc || WI[n.id]) h += `<div class="d-sec"><h3>薪资水平</h3><div><span class="acc none">未公开</span> 华为不按部门披露薪资。全公司人均雇员费用与校招参考见“人数 · 薪资 · 强度”页。</div></div>`;
      const wi = WI[n.id];
      if (wi) h += `<div class="d-sec"><h3>工作强度</h3><div><span class="wi">强度：${esc(wi.r)}</span> ${accBadge("feedback")}</div><div class="src" style="margin-top:4px">${esc(wi.why)} 来源为职场公开反馈，非官方数据。</div></div>`;
    } else {
      h += `<div class="d-sec"><h3>人数</h3>`;
      if (hc) h += `<div>${esc(hc.v)} ${accBadge(hc.acc)}</div><div class="src" style="margin-top:4px">${esc(hc.src)}</div>`;
      else h += `<div><span class="acc none">未公开</span> 没有找到该部门可靠的公开人数。</div>`;
      h += `</div>`;
      h += `<div class="d-sec"><h3>薪资水平</h3>`;
      if (n.level === 0) h += chinaPayShort();
      else h += `<div><span class="acc none">未公开</span> 公司不按部门披露薪资。中国区岗位参考区间见“人数 · 薪资 · 强度”页。</div>`;
      h += `</div>`;
      const wi = WI[n.id];
      h += `<div class="d-sec"><h3>工作强度</h3>`;
      if (wi) h += `<div><span class="wi">强度：${esc(wi.r)}</span> ${accBadge("职场公开反馈")}</div><div class="src" style="margin-top:4px">${esc(wi.unit || "")}：${esc(wi.why)}</div>`;
      else h += `<div><span class="wi">反馈不足</span> ${accBadge("职场公开反馈")}</div><div class="src" style="margin-top:4px">没有找到该节点对应的可靠公开强度反馈。</div>`;
      h += `</div>`;
    }
    const roles = (n.roles || []).slice();
    kids.forEach((c) => { (c.roles || []).forEach((r) => { if (roles.indexOf(r) < 0) roles.push(r); }); });
    if (roles.length) h += `<div class="d-sec"><h3>典型岗位</h3><div class="roles">${roles.map((r) => `<span>${esc(r)}</span>`).join("")}</div></div>`;
    if (n.source && n.source.length) h += `<div class="d-sec"><h3>数据来源</h3>${srcList(n.source)}</div>`;
    h += `</div>`;
    d.innerHTML = h;
  }

  function render() {
    const q = state.q.trim().toLowerCase();
    evaluate(DATA, q);
    document.getElementById("tree")!.innerHTML = renderNode(DATA);
    let count = 0;
    (function w(n: OrgNode) { if (n !== DATA && n._visible) count++; (n.children || []).forEach(w); })(DATA);
    (document.getElementById("empty") as HTMLElement).hidden = count > 0;
    document.getElementById("status")!.textContent = "显示 " + count + " 个节点";
    renderDrawer();
  }

  function select(id: string, openMobile: boolean) {
    state.selected = id;
    const n = byId[id];
    if (n) (n.path || []).slice(0, -1).forEach((p) => { state.expanded[p.id] = true; });
    render();
    if (openMobile && window.innerWidth <= 980) document.getElementById("drawer")!.classList.add("open");
  }

  function showView(v: string) {
    (document.getElementById("panel-fin") as HTMLElement).hidden = v !== "fin";
    (document.getElementById("panel-people") as HTMLElement).hidden = v !== "people";
    (document.getElementById("orgToolbar") as HTMLElement).hidden = v !== "org";
    (document.getElementById("orgLayout") as HTMLElement).hidden = v !== "org";
    document.querySelectorAll("#viewTabs button").forEach((b) => b.classList.toggle("on", (b as HTMLElement).dataset.view === v));
  }

  document.getElementById("tree")!.addEventListener("click", (e) => {
    const t = (e.target as HTMLElement).closest("[data-toggle]") as HTMLElement | null;
    if (t) {
      const id = t.getAttribute("data-toggle")!;
      state.expanded[id] = !state.expanded[id];
      state.selected = id;
      render();
      return;
    }
    const row = (e.target as HTMLElement).closest(".row-n") as HTMLElement | null;
    if (row) select(row.getAttribute("data-id")!, true);
  });

  document.getElementById("drawer")!.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (target.id === "closeDrawer") { document.getElementById("drawer")!.classList.remove("open"); return; }
    const g = target.closest("[data-goto]") as HTMLElement | null;
    if (g) {
      e.preventDefault();
      const id = g.getAttribute("data-goto")!;
      state.expanded[id] = true;
      select(id, false);
      const row = document.querySelector(`.row-n[data-id="${id}"]`);
      if (row && window.innerWidth > 980) row.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  });

  document.getElementById("depthSeg")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button[data-depth]") as HTMLElement | null;
    if (!b) return;
    setDepth(parseInt(b.getAttribute("data-depth")!, 10));
    document.querySelectorAll("#depthSeg button").forEach((x) => x.classList.toggle("on", x === b));
    render();
  });

  document.getElementById("filterPills")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button[data-filter]") as HTMLElement | null;
    if (!b) return;
    state.filter = b.getAttribute("data-filter")!;
    document.querySelectorAll("#filterPills button").forEach((x) => x.classList.toggle("on", x === b));
    render();
  });

  document.getElementById("q")!.addEventListener("input", function (this: HTMLInputElement) {
    state.q = this.value;
    render();
  });

  document.getElementById("viewTabs")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button[data-view]") as HTMLElement | null;
    if (b) showView(b.getAttribute("data-view")!);
  });

  document.getElementById("panel-people")?.addEventListener("click", (e) => {
    const g = (e.target as HTMLElement).closest("[data-goto]") as HTMLElement | null;
    if (!g) return;
    e.preventDefault();
    showView("org");
    select(g.getAttribute("data-goto")!, true);
  });

  setDepth(2);
  render();
}
