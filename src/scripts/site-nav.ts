type SearchItem = {
  id: string;
  href: string;
  name_zh: string;
  name_en: string;
  nav_label: string;
  nav_sub: string;
  group: string;
  haystack: string;
};

function qs<T extends Element>(sel: string, root: ParentNode = document): T | null {
  return root.querySelector(sel);
}

function qsa<T extends Element>(sel: string, root: ParentNode = document): T[] {
  return [...root.querySelectorAll(sel)] as T[];
}

export function bootSiteNav() {
  const nav = qs<HTMLElement>("#coNav");
  if (!nav) return;

  const toggle = qs<HTMLButtonElement>("#navToggle", nav);
  const mobile = qs<HTMLElement>("#navMobile", nav);
  const searchRoot = qs<HTMLElement>("#navSearch", nav);
  const searchInput = qs<HTMLInputElement>("#navSearchInput", nav);
  const searchList = qs<HTMLElement>("#navSearchList", nav);
  const dataEl = qs<HTMLScriptElement>("#nav-search-data");
  const items: SearchItem[] = dataEl ? JSON.parse(dataEl.textContent || "[]") : [];

  const groupButtons = qsa<HTMLButtonElement>(".navbtn", nav);
  const menus = qsa<HTMLElement>(".navmenu", nav);

  let activeIndex = -1;
  let visibleItems: SearchItem[] = [];

  const syncNavHeight = () => {
    const inner = qs<HTMLElement>(".inner", nav);
    const here = qs<HTMLElement>(".nav-here", nav);
    const height = (inner?.offsetHeight || 0) + (here?.offsetHeight || 0);
    document.documentElement.style.setProperty("--nav-h", `${height}px`);
  };

  const closeMenus = (except?: HTMLElement) => {
    for (const menu of menus) {
      if (menu === except) continue;
      menu.hidden = true;
      const btn = qs<HTMLButtonElement>(`[aria-controls="${menu.id}"]`, nav);
      btn?.setAttribute("aria-expanded", "false");
      btn?.classList.remove("open");
    }
  };

  const closeSearch = () => {
    if (!searchList || !searchInput) return;
    searchList.hidden = true;
    searchInput.setAttribute("aria-expanded", "false");
    searchInput.removeAttribute("aria-activedescendant");
    activeIndex = -1;
  };

  const closeMobile = () => {
    if (!mobile || !toggle) return;
    mobile.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "菜单";
    nav.classList.remove("mobile-open");
    syncNavHeight();
  };

  const openMobile = () => {
    if (!mobile || !toggle) return;
    closeMenus();
    closeSearch();
    mobile.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    toggle.textContent = "关闭";
    nav.classList.add("mobile-open");
    syncNavHeight();
  };

  const openMenu = (btn: HTMLButtonElement) => {
    const menu = qs<HTMLElement>(`#${btn.getAttribute("aria-controls")}`, nav);
    if (!menu) return;
    const willOpen = menu.hidden;
    closeMenus();
    closeSearch();
    closeMobile();
    if (!willOpen) return;
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    btn.classList.add("open");
  };

  const renderSearch = (query: string) => {
    if (!searchList || !searchInput) return;
    const q = query.trim().toLowerCase();
    visibleItems = q ? items.filter((item) => item.haystack.includes(q)) : items;
    activeIndex = visibleItems.length ? 0 : -1;
    searchList.replaceChildren();

    if (!visibleItems.length) {
      const empty = document.createElement("li");
      empty.className = "nav-search-empty";
      empty.textContent = "没有匹配的公司";
      searchList.append(empty);
    } else {
      visibleItems.forEach((item, index) => {
        const li = document.createElement("li");
        li.setAttribute("role", "none");
        const a = document.createElement("a");
        a.href = item.href;
        a.id = `nav-search-opt-${item.id}`;
        a.setAttribute("role", "option");
        a.setAttribute("aria-selected", index === activeIndex ? "true" : "false");
        const strong = document.createElement("strong");
        strong.textContent = item.name_zh;
        const small = document.createElement("small");
        small.textContent = `${item.name_en} · ${item.nav_sub}`;
        const group = document.createElement("span");
        group.textContent = item.group;
        a.append(strong, small, group);
        if (index === activeIndex) a.classList.add("active");
        li.append(a);
        searchList.append(li);
      });
    }

    searchList.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
    if (activeIndex >= 0) {
      searchInput.setAttribute("aria-activedescendant", `nav-search-opt-${visibleItems[activeIndex].id}`);
    } else {
      searchInput.removeAttribute("aria-activedescendant");
    }
  };

  const moveSearch = (delta: number) => {
    if (!visibleItems.length || !searchInput || !searchList) return;
    activeIndex = (activeIndex + delta + visibleItems.length) % visibleItems.length;
    qsa<HTMLElement>("[role='option']", searchList).forEach((el, index) => {
      const on = index === activeIndex;
      el.classList.toggle("active", on);
      el.setAttribute("aria-selected", on ? "true" : "false");
      if (on) {
        searchInput.setAttribute("aria-activedescendant", el.id);
        el.scrollIntoView({ block: "nearest" });
      }
    });
  };

  for (const btn of groupButtons) {
    btn.addEventListener("click", () => openMenu(btn));
    btn.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const menu = qs<HTMLElement>(`#${btn.getAttribute("aria-controls")}`, nav);
        if (menu?.hidden) openMenu(btn);
        const first = menu ? qs<HTMLElement>("a", menu) : null;
        first?.focus();
      }
    });
  }

  for (const menu of menus) {
    menu.addEventListener("keydown", (event) => {
      const links = qsa<HTMLAnchorElement>("a", menu);
      const index = links.indexOf(document.activeElement as HTMLAnchorElement);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        links[Math.min(index + 1, links.length - 1)]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (index <= 0) {
          qs<HTMLButtonElement>(`[aria-controls="${menu.id}"]`, nav)?.focus();
        } else {
          links[index - 1]?.focus();
        }
      } else if (event.key === "Home") {
        event.preventDefault();
        links[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        links[links.length - 1]?.focus();
      } else if (event.key === "Escape") {
        event.preventDefault();
        closeMenus();
        qs<HTMLButtonElement>(`[aria-controls="${menu.id}"]`, nav)?.focus();
      }
    });
  }

  toggle?.addEventListener("click", () => {
    if (mobile?.hidden) openMobile();
    else closeMobile();
  });

  searchInput?.addEventListener("focus", () => {
    closeMenus();
    closeMobile();
    renderSearch(searchInput.value);
  });
  searchInput?.addEventListener("input", () => renderSearch(searchInput.value));
  searchInput?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (searchList?.hidden) renderSearch(searchInput.value);
      else moveSearch(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveSearch(-1);
    } else if (event.key === "Enter") {
      const current = visibleItems[activeIndex];
      if (current && searchList && !searchList.hidden) {
        event.preventDefault();
        window.location.href = current.href;
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
      searchInput.blur();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target as Node;
    if (!nav.contains(target)) {
      closeMenus();
      closeSearch();
      closeMobile();
      return;
    }
    if (searchRoot && !searchRoot.contains(target)) closeSearch();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openBtn = groupButtons.find((btn) => btn.getAttribute("aria-expanded") === "true");
    closeMenus();
    closeSearch();
    if (mobile && !mobile.hidden) {
      closeMobile();
      toggle?.focus();
    } else if (openBtn) {
      openBtn.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 981px)").matches) closeMobile();
    syncNavHeight();
  });

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(syncNavHeight).observe(nav);
  }
  syncNavHeight();
}
