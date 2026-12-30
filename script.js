const KEY = "framequote_simple_v8";

const THEMES = {
    royal: { bg: "#fbf8f1", glow: "rgba(201, 162, 90, 0.14)", gold: "#b59049", accent: "#ede0c2", primary: "#6b1f2e", ink: "#2b211a" },
    sage: { bg: "#f4f7f3", glow: "rgba(116, 148, 119, 0.16)", gold: "#749477", accent: "#d8e5d7", primary: "#234c3a", ink: "#1e2a23" },
    sapphire: { bg: "#f2f5fa", glow: "rgba(111, 140, 181, 0.15)", gold: "#6f8cb5", accent: "#d7e2f0", primary: "#1b355e", ink: "#1b2433" },
    terracotta: { bg: "#fbf4f1", glow: "rgba(194, 138, 116, 0.16)", gold: "#c28a74", accent: "#f0dcd3", primary: "#8c3b30", ink: "#33201c" },
    dark: { bg: "#121212", glow: "rgba(255, 255, 255, 0.05)", gold: "#8a8a8a", accent: "#222222", primary: "#e5e5e5", ink: "#f2f2f2" },
};

function createBlankPage() {
    return {
        theme: "royal",
        client: "",
        studioName: "",
        scheduleMode: "date",
        headerMode: "logo",
        headerText: "",
        price: "",
        priceNote: "",
        logo: "",
        logoScale: 100,
        days: [{ date: "", photo: 0, cine: 0, drone: 0 }],
        items: [""],
    };
}

function normalizePage(p, fallback = {}) {
    const src = p && typeof p === "object" ? p : {};
    return {
        theme: THEMES[src.theme] ? src.theme : (THEMES[fallback.theme] ? fallback.theme : "royal"),
        client: typeof src.client === "string" ? src.client : (typeof fallback.client === "string" ? fallback.client : ""),
        studioName: typeof src.studioName === "string" ? src.studioName : (typeof fallback.studioName === "string" ? fallback.studioName : ""),
        scheduleMode: src.scheduleMode === "day" ? "day" : (src.scheduleMode === "date" ? "date" : (fallback.scheduleMode === "day" ? "day" : "date")),
        headerMode: src.headerMode === "text" ? "text" : (src.headerMode === "logo" ? "logo" : (fallback.headerMode === "text" ? "text" : "logo")),
        headerText: typeof src.headerText === "string" ? src.headerText : (typeof fallback.headerText === "string" ? fallback.headerText : ""),
        price: src.price ?? fallback.price ?? "",
        priceNote: src.priceNote ?? fallback.priceNote ?? "",
        logo: typeof src.logo === "string" ? src.logo : (typeof fallback.logo === "string" ? fallback.logo : ""),
        logoScale: Number.isFinite(Number(src.logoScale)) ? Number(src.logoScale) : (Number.isFinite(Number(fallback.logoScale)) ? Number(fallback.logoScale) : 100),
        days: Array.isArray(src.days) && src.days.length
            ? src.days
            : (Array.isArray(fallback.days) && fallback.days.length ? structuredClone(fallback.days) : [{ date: "", photo: 0, cine: 0, drone: 0 }]),
        items: Array.isArray(src.items) && src.items.length
            ? src.items
            : (Array.isArray(fallback.items) && fallback.items.length ? structuredClone(fallback.items) : [""]),
    };
}

function syncLogoAcrossPages() {
    if (!Array.isArray(state.pages)) return;
    const logoVal = state.logo || "";
    const scaleVal = getLogoScale(state.logoScale);
    state.pages.forEach((p) => {
        p.logo = logoVal;
        p.logoScale = scaleVal;
    });
}

function copyPageToState(target) {
    state.theme = THEMES[target.theme] ? target.theme : "royal";
    state.client = target.client || "";
    state.studioName = target.studioName || "";
    state.scheduleMode = target.scheduleMode === "day" ? "day" : "date";
    state.headerMode = target.headerMode === "text" ? "text" : "logo";
    state.headerText = target.headerText || "";
    state.price = target.price || "";
    state.priceNote = target.priceNote || "";
    state.logo = target.logo || "";
    state.logoScale = Number.isFinite(Number(target.logoScale)) ? Number(target.logoScale) : 100;
    state.days = Array.isArray(target.days) && target.days.length
        ? target.days
        : [{ date: "", photo: 0, cine: 0, drone: 0 }];
    state.items = Array.isArray(target.items) && target.items.length ? target.items : [""];
}

const DEFAULT = {
    ...createBlankPage(),
    showTitle: true,
    activePage: 0,
    pages: [createBlankPage()],
};

function load() {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return structuredClone(DEFAULT);
        const parsed = JSON.parse(raw);
        const base = {
            ...structuredClone(DEFAULT),
            ...parsed,
        };
        if (!Array.isArray(parsed.pages) || parsed.pages.length === 0) {
            base.pages = [normalizePage(base)];
            base.activePage = 0;
        } else {
            // Migrate any legacy pages missing per-page preferences cleanly
            base.pages = parsed.pages.map((p) => normalizePage(p, base));
            const idx = Math.max(0, Math.min(base.pages.length - 1, Number(parsed.activePage) || 0));
            base.activePage = idx;
            const active = base.pages[idx];
            Object.assign(base, active);
        }
        return base;
    } catch {
        return structuredClone(DEFAULT);
    }
}

const state = load();
const $ = (id) => document.getElementById(id);

const layout = document.querySelector(".layout");
const tabs = document.querySelectorAll(".tab");
const desktopMQ = window.matchMedia("(min-width: 960px)");

function isDesktopSplit() {
    return desktopMQ.matches;
}

function syncCurrentPageData() {
    if (!Array.isArray(state.pages) || !state.pages.length) {
        state.pages = [createBlankPage()];
        state.activePage = 0;
    }
    const idx = Math.max(0, Math.min(state.pages.length - 1, Number(state.activePage) || 0));
    state.activePage = idx;
    state.pages[idx] = {
        theme: THEMES[state.theme] ? state.theme : "royal",
        client: state.client || "",
        studioName: state.studioName || "",
        scheduleMode: state.scheduleMode === "day" ? "day" : "date",
        headerMode: state.headerMode === "text" ? "text" : "logo",
        headerText: state.headerText || "",
        price: state.price || "",
        priceNote: state.priceNote || "",
        logo: state.logo || "",
        logoScale: Number.isFinite(Number(state.logoScale)) ? Number(state.logoScale) : 100,
        days: state.days,
        items: state.items,
    };
}

function switchToPage(idx) {
    if (!Array.isArray(state.pages) || idx < 0 || idx >= state.pages.length) return;
    syncCurrentPageData();
    state.activePage = idx;
    copyPageToState(state.pages[idx]);
    save();
    render();
    const editPane = document.querySelector(".split-edit-pane");
    const phoneScreen = document.querySelector(".phone-screen");
    if (isDesktopSplit()) {
        if (editPane) editPane.scrollTo({ top: 0, behavior: "smooth" });
        if (phoneScreen) {
            const targetPageEl = document.querySelector(`.desktop-preview-page[data-page-idx="${idx}"]`);
            if (targetPageEl && idx > 0) {
                const screenRect = phoneScreen.getBoundingClientRect();
                const targetRect = targetPageEl.getBoundingClientRect();
                const nextTop = phoneScreen.scrollTop + (targetRect.top - screenRect.top);
                phoneScreen.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
            } else {
                phoneScreen.scrollTo({ top: 0, behavior: "smooth" });
            }
        }
    } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
        syncActionsHeight();
    }
    const activePageBtn = document.querySelector(`#desktopPagesList .page-num-btn.is-active`);
    if (activePageBtn) {
        activePageBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }
}

const PAGE_ANIM_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const PAGE_ANIM_DUR = 280;

function capturePagesSnapshot() {
    const panel = $("desktopPagesPanel");
    const list = $("desktopPagesList");
    if (!panel || !list) return null;
    const isHoriz = !isDesktopSplit();
    const getPos = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return isHoriz ? r.left : r.top;
    };
    return {
        isHoriz,
        labelPos: isHoriz ? null : getPos(panel.querySelector(".pages-panel-label")),
        addPos: isHoriz ? null : getPos($("addPageBtn")),
        dupPos: isHoriz ? null : getPos($("dupPageBtn")),
        itemPos: Array.from(list.children).map((el) => getPos(el)),
    };
}

function animateShiftAxis(el, firstPos, isHoriz) {
    if (!el || firstPos == null || typeof el.animate !== "function") return;
    const r = el.getBoundingClientRect();
    const lastPos = isHoriz ? r.left : r.top;
    const delta = firstPos - lastPos;
    if (Math.abs(delta) < 0.5) return;
    const fromTransform = isHoriz ? `translateX(${delta}px)` : `translateY(${delta}px)`;
    el.animate(
        [{ transform: fromTransform }, { transform: isHoriz ? "translateX(0)" : "translateY(0)" }],
        { duration: PAGE_ANIM_DUR, easing: PAGE_ANIM_EASE }
    );
}

function playPagesFlip(snapshot, mode, idx) {
    if (!snapshot) return;
    const panel = $("desktopPagesPanel");
    const list = $("desktopPagesList");
    if (!panel || !list) return;

    animateShiftAxis(panel.querySelector(".pages-panel-label"), snapshot.labelPos, snapshot.isHoriz);
    animateShiftAxis($("addPageBtn"), snapshot.addPos, snapshot.isHoriz);
    animateShiftAxis($("dupPageBtn"), snapshot.dupPos, snapshot.isHoriz);

    const newItems = Array.from(list.children);
    newItems.forEach((el, newIdx) => {
        if (mode === "add") {
            if (newIdx === idx) {
                if (typeof el.animate === "function") {
                    el.animate(
                        [
                            { opacity: 0, transform: "scale(0.68)" },
                            { opacity: 1, transform: "scale(1)" },
                        ],
                        { duration: PAGE_ANIM_DUR, easing: PAGE_ANIM_EASE }
                    );
                }
                return;
            }
            const oldIdx = newIdx < idx ? newIdx : newIdx - 1;
            animateShiftAxis(el, snapshot.itemPos[oldIdx], snapshot.isHoriz);
        } else if (mode === "delete") {
            const oldIdx = newIdx < idx ? newIdx : newIdx + 1;
            animateShiftAxis(el, snapshot.itemPos[oldIdx], snapshot.isHoriz);
        }
    });
}

function spawnDeletedPageGhost(el) {
    if (!el || typeof el.animate !== "function") return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ghost = el.cloneNode(true);
    ghost.querySelectorAll(".page-del-btn").forEach((b) => b.remove());
    ghost.setAttribute("aria-hidden", "true");
    ghost.style.position = "fixed";
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    ghost.style.margin = "0";
    ghost.style.pointerEvents = "none";
    ghost.style.zIndex = "20";
    document.body.appendChild(ghost);

    const anim = ghost.animate(
        [
            { opacity: 1, transform: "scale(1)" },
            { opacity: 0, transform: "scale(0.68)" },
        ],
        { duration: 220, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" }
    );
    anim.finished.catch(() => {}).then(() => ghost.remove());
}

function addNewPage() {
    const snap = capturePagesSnapshot();
    syncCurrentPageData();
    const fresh = createBlankPage();
    const first = state.pages[0];
    if (first) {
        if (state.logo || first.logo) {
            fresh.logo = state.logo || first.logo;
            const srcScale = state.logo ? state.logoScale : first.logoScale;
            fresh.logoScale = getLogoScale(srcScale);
        }
        if ((state.studioName || first.studioName || "").trim()) {
            fresh.studioName = state.studioName || first.studioName;
        }
        if ((first.client || "").trim()) {
            fresh.client = first.client;
        }
    }
    const activeIdx = Math.max(0, Math.min(state.pages.length - 1, Number(state.activePage) || 0));
    const insertIdx = activeIdx + 1;
    state.pages.splice(insertIdx, 0, fresh);
    switchToPage(insertIdx);
    playPagesFlip(snap, "add", insertIdx);
}

function duplicateCurrentPage() {
    const snap = capturePagesSnapshot();
    syncCurrentPageData();
    const srcIdx = Math.max(0, Math.min(state.pages.length - 1, Number(state.activePage) || 0));
    const clone = structuredClone(state.pages[srcIdx]);
    const insertIdx = srcIdx + 1;
    state.pages.splice(insertIdx, 0, clone);
    switchToPage(insertIdx);
    playPagesFlip(snap, "add", insertIdx);
}

function deletePage(idx) {
    if (!Array.isArray(state.pages) || state.pages.length <= 1) return;
    const list = $("desktopPagesList");
    const targetWrap = list ? list.children[idx] : null;
    const snap = capturePagesSnapshot();
    spawnDeletedPageGhost(targetWrap);
    syncCurrentPageData();
    state.pages.splice(idx, 1);
    const nextIdx = Math.max(0, Math.min(state.pages.length - 1, idx >= state.pages.length ? state.pages.length - 1 : state.activePage > idx ? state.activePage - 1 : state.activePage));
    state.activePage = nextIdx;
    copyPageToState(state.pages[nextIdx]);
    save();
    render();
    playPagesFlip(snap, "delete", idx);
}

function renderDesktopPages() {
    const list = $("desktopPagesList");
    if (!list) return;
    list.innerHTML = "";
    if (!Array.isArray(state.pages) || !state.pages.length) {
        state.pages = [createBlankPage()];
        state.activePage = 0;
    }
    state.pages.forEach((_, idx) => {
        const wrap = document.createElement("div");
        wrap.className = "page-item-wrap";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = idx === state.activePage ? "page-num-btn is-active" : "page-num-btn";
        btn.textContent = String(idx + 1);
        btn.setAttribute("aria-label", `Page ${idx + 1}`);
        btn.setAttribute("aria-current", idx === state.activePage ? "page" : "false");
        btn.addEventListener("click", () => {
            if (idx !== state.activePage) switchToPage(idx);
        });
        wrap.appendChild(btn);

        if (state.pages.length > 1) {
            const del = document.createElement("button");
            del.type = "button";
            del.className = "page-del-btn";
            del.innerHTML = "&times;";
            del.setAttribute("aria-label", `Delete page ${idx + 1}`);
            del.title = `Delete page ${idx + 1}`;
            del.addEventListener("click", (e) => {
                e.stopPropagation();
                deletePage(idx);
            });
            wrap.appendChild(del);
        }

        list.appendChild(wrap);
    });
}

function save() {
    syncCurrentPageData();
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
    } catch { }
    syncDesktopPreview();
}

function updateTabIndicator(instant = false) {
    const indicator = document.querySelector(".tab-indicator");
    const activeTab = document.querySelector(".tab.is-active");
    if (!indicator || !activeTab) return;
    if (instant) {
        indicator.classList.remove("is-ready");
    }
    indicator.style.width = `${activeTab.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeTab.offsetLeft}px)`;
    if (instant) {
        // Force reflow before enabling smooth slide transitions
        indicator.getBoundingClientRect();
        indicator.classList.add("is-ready");
    }
}

function setView(view) {
    layout.dataset.view = view;
    tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.view === view));
    updateTabIndicator();
    render();
    syncActionsHeight();
    requestAnimationFrame(updateBottomBlur);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function isEdit() {
    return isDesktopSplit() || layout.dataset.view === "edit";
}

function fmtPrice(val, fallback = "₹0") {
    const clean = String(val ?? "").trim().replace(/^₹\s*/, "");
    if (!clean) return fallback;
    const numeric = clean.replace(/,/g, "");
    if (/^\d+(\.\d+)?$/.test(numeric)) {
        return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(Number(numeric))}`;
    }
    return `₹${clean}`;
}

function plural(n, singular, pluralWord) {
    return n <= 1 ? singular : pluralWord;
}

function nextDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return "";
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

const measureCanvas = document.createElement("canvas");

function sizeToText(input, extraPx = 2, minPx = 12, fontWeight = null) {
    if (!input) return;
    const rawText = input.value || input.placeholder || "";
    const style = getComputedStyle(input);
    const text = style.textTransform === "uppercase" ? rawText.toUpperCase() : rawText;
    const weight = fontWeight || style.fontWeight;
    const ctx = measureCanvas.getContext("2d");
    ctx.font = `${style.fontStyle} ${weight} ${style.fontSize} ${style.fontFamily}`;
    const letterSpacing = parseFloat(style.letterSpacing) || 0;
    const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
    const spacingWidth = text.length > 0 ? letterSpacing * (text.length - 1) : 0;
    const width = ctx.measureText(text).width + spacingWidth + padX + extraPx;
    input.style.width = `${Math.max(minPx, Math.ceil(width))}px`;
}

function sizeClientInput(input) {
    sizeToText(input, 12, 16);
}

function fitHeaderText(el, maxWidth = 224, baseSize = 28, minSize = 14) {
    if (!el) return;
    const text = (el.textContent || "").trim();
    if (!text) return;
    const ctx = measureCanvas.getContext("2d");
    ctx.font = `600 ${baseSize}px "Fraunces", Georgia, serif`;
    // Account for letter-spacing (-0.015em)
    const measured = ctx.measureText(text).width + Math.max(0, text.length - 1) * (-0.015 * baseSize);
    el.style.maxWidth = `${maxWidth}px`;
    if (measured <= maxWidth || measured === 0) {
        el.style.fontSize = `${baseSize}px`;
        el.style.whiteSpace = "nowrap";
    } else {
        const fitted = (baseSize * maxWidth) / measured;
        if (fitted >= minSize) {
            el.style.fontSize = `${fitted.toFixed(2)}px`;
            el.style.whiteSpace = "nowrap";
        } else {
            el.style.fontSize = `${minSize}px`;
            el.style.whiteSpace = "normal";
        }
    }
}

function fitMobileHeaderText() {
    const pv = $("pvHeaderText");
    if (!pv || pv.hidden || isDesktopSplit()) return;
    const sheetEl = $("sheet");
    const sheetW = sheetEl ? sheetEl.clientWidth : 358;
    const maxW = Math.min(224, Math.max(180, Math.round(sheetW * 0.62)));
    fitHeaderText(pv, maxW, 28, 14);
}
function sizeHeaderTextInput(input) {
    if (!input) return;
    sizeToText(input, 2, 24, input.value ? null : "500");
}

function sizePriceNoteInput(input) {
    sizeToText(input, 2, 20);
}

function sizeAllTextInputs() {
    sizeHeaderTextInput($("headerTextInput"));
    sizeClientInput($("clientName"));
    sizePriceInput($("price"));
    sizePriceNoteInput($("priceNote"));
    sizeFooterInput($("studioName"));
}

function sizePriceInput(input) {
    const text = input.value || input.placeholder || "0";
    const style = getComputedStyle(input);
    const ctx = measureCanvas.getContext("2d");
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const width = ctx.measureText(text).width - text.length * 0.6;
    input.style.width = `${Math.max(18, Math.ceil(width + 2))}px`;
}

function createDateMarkup(val) {
    if (!val) {
        return `
      <span class="date-col-day">--</span>
      <span class="date-col-month">DATE</span>
    `;
    }
    const d = new Date(`${val}T00:00:00`);
    if (Number.isNaN(d.getTime())) {
        return `<span class="date-col-month">${val}</span>`;
    }
    const day = d.toLocaleDateString("en-GB", { day: "2-digit" });
    const month = d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase();
    const year = d.getFullYear();
    return `
    <span class="date-col-day">${day}</span>
    <span class="date-col-month">${month}</span>
    <span class="date-col-year">${year}</span>
  `;
}

function flipShift(selectors, mutate) {
    const els = selectors.map((sel) => document.querySelector(sel)).filter(Boolean);
    const before = els.map((el) => el.getBoundingClientRect().top);
    mutate();
    els.forEach((el, idx) => {
        const after = el.getBoundingClientRect().top;
        const delta = before[idx] - after;
        if (Math.abs(delta) < 0.5) return;
        el.style.transition = "none";
        el.style.transform = `translateY(${delta}px)`;
        // Force reflow so transition plays from delta back to 0
        el.getBoundingClientRect();
        el.style.transition = "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "translateY(0)";
        const clear = () => {
            el.style.transition = "";
            el.style.transform = "";
            el.removeEventListener("transitionend", clear);
        };
        el.addEventListener("transitionend", clear);
    });
}

let isAnimatingShoot = false;
const SHOOT_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const SHOOT_DUR = 320;

function updateShootGhostRow() {
    const ghostDate = $("shootGhostDate");
    if (!ghostDate) return;
    if (state.scheduleMode === "day") {
        ghostDate.innerHTML = `
            <span class="date-col-month">DAY</span>
            <span class="date-col-day">${state.days.length + 1}</span>
        `;
    } else {
        ghostDate.innerHTML = `
            <span class="date-col-day">--</span>
            <span class="date-col-month">DATE</span>
        `;
    }
}

function updateEditDayMeta() {
    const list = $("daysEditList");
    if (!list) return;
    const isDayMode = state.scheduleMode === "day";
    const activeItems = Array.from(list.children).filter(
        (el) => !el.classList.contains("is-blurring-out")
    );
    activeItems.forEach((item, idx) => {
        const del = item.querySelector(".mini-del");
        if (del) del.disabled = state.days.length <= 1;
        if (isDayMode) {
            const num = item.querySelector(".date-col-day");
            if (num) num.textContent = String(idx + 1);
        }
    });
    updateShootGhostRow();
}

function buildEditDayItem(day, idx, startCollapsed = false) {
    const isDayMode = state.scheduleMode === "day";

    const item = document.createElement("div");
    item.className = startCollapsed ? "shoot-item is-collapsed" : "shoot-item";

    const clip = document.createElement("div");
    clip.className = "shoot-item-inner";

    const rowEl = document.createElement("div");
    rowEl.className = "shoot-row-edit";

    // Date / Day cell
    const dateCell = document.createElement("div");
    dateCell.className = "shoot-date-cell-edit";

    const label = document.createElement("label");
    label.className = "date-tap";

    const dateCol = document.createElement("div");
    dateCol.className = "date-col";
    if (isDayMode) {
        dateCol.innerHTML = `
            <span class="date-col-month">DAY</span>
            <span class="date-col-day">${idx + 1}</span>
        `;
    } else {
        dateCol.innerHTML = createDateMarkup(day.date);
    }
    label.appendChild(dateCol);

    if (!isDayMode) {
        const picker = document.createElement("input");
        picker.type = "date";
        picker.className = "date-hidden-input";
        picker.value = day.date || "";
        picker.tabIndex = -1;
        picker.setAttribute("aria-label", `Event date ${idx + 1}`);
        const updateDate = (e) => {
            day.date = e.target.value;
            dateCol.innerHTML = createDateMarkup(day.date);
            save();
        };
        picker.addEventListener("input", updateDate);
        picker.addEventListener("change", updateDate);
        label.appendChild(picker);

        label.addEventListener("click", (e) => {
            e.preventDefault();
            if (typeof picker.showPicker === "function") {
                try {
                    picker.showPicker();
                } catch {
                    picker.focus();
                    picker.click();
                }
            } else {
                picker.focus();
                picker.click();
            }
        });
    } else {
        label.style.cursor = "default";
    }

    dateCell.appendChild(label);

    // Crew cell
    const crewCell = document.createElement("div");
    crewCell.className = "shoot-crew-cell-edit";

    const inner = document.createElement("div");
    inner.className = "crew-cell-inner";

    const lines = document.createElement("div");
    lines.className = "crew-lines";

    const addCrewLine = (key, singular, pluralWord) => {
        const count = Math.max(0, Number(day[key]) || 0);
        const row = document.createElement("div");
        row.className = count === 0 ? "pv-count-row is-zero" : "pv-count-row";

        const txt = document.createElement("span");
        txt.textContent = plural(count, singular, pluralWord);

        const ctrls = document.createElement("span");
        ctrls.className = "inline-steppers";

        const val = document.createElement("span");
        val.className = "inline-count";
        val.textContent = count;

        const updateCount = (next) => {
            day[key] = Math.max(0, next);
            val.textContent = day[key];
            txt.textContent = plural(day[key], singular, pluralWord);
            row.classList.toggle("is-zero", day[key] === 0);
            save();
        };

        const dec = document.createElement("button");
        dec.type = "button";
        dec.className = "mini-btn";
        dec.textContent = "−";
        dec.setAttribute("aria-label", `Decrease ${singular}`);
        dec.addEventListener("click", () => updateCount((Number(day[key]) || 0) - 1));

        const inc = document.createElement("button");
        inc.type = "button";
        inc.className = "mini-btn";
        inc.textContent = "+";
        inc.setAttribute("aria-label", `Increase ${singular}`);
        inc.addEventListener("click", () => updateCount((Number(day[key]) || 0) + 1));

        ctrls.append(dec, val, inc);
        row.append(ctrls, txt);
        lines.appendChild(row);
    };

    addCrewLine("photo", "Photographer", "Photographers");
    addCrewLine("cine", "Cinematographer", "Cinematographers");
    addCrewLine("drone", "Drone", "Drones");

    inner.appendChild(lines);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "mini-del";
    del.innerHTML = "&times;";
    del.disabled = state.days.length <= 1;
    del.setAttribute("aria-label", "Remove event day");
    del.addEventListener("click", () => {
        if (isAnimatingShoot || state.days.length <= 1 || item.classList.contains("is-blurring-out")) return;
        const removeIdx = state.days.indexOf(day);
        if (removeIdx === -1) return;

        const rowH = item.getBoundingClientRect().height;
        const list = $("daysEditList");
        const addRow = document.querySelector(".shoot-add-row");
        const ghostEl = addRow ? addRow.querySelector(".shoot-add-ghost") : null;
        const rowsBelow = list
            ? Array.from(list.children).slice(Array.from(list.children).indexOf(item) + 1)
            : [];
        const slidingEls = [...rowsBelow, addRow, $("pvDeliverablesSection"), $("pvFooterWrap")].filter(Boolean);

        state.days.splice(removeIdx, 1);
        save();

        if (typeof item.animate !== "function") {
            item.remove();
            updateEditDayMeta();
            return;
        }

        isAnimatingShoot = true;
        item.classList.add("is-blurring-out");

        const anims = [];
        // Fade only the inner text/controls so horizontal & vertical grid lines stay razor-sharp at 100% opacity
        rowEl.querySelectorAll(".date-col, .crew-cell-inner").forEach((part) => {
            anims.push(
                part.animate([{ opacity: 1 }, { opacity: 0.15 }], {
                    duration: SHOOT_DUR,
                    easing: SHOOT_EASE,
                    fill: "forwards",
                })
            );
        });
        if (ghostEl) {
            ghostEl.querySelectorAll(".date-col, .crew-cell-inner").forEach((part) => {
                anims.push(
                    part.animate([{ opacity: 0.15 }, { opacity: 0 }], {
                        duration: 90,
                        easing: "ease-out",
                        fill: "forwards",
                    })
                );
            });
        }
        const rowIndex = list ? Array.from(list.children).indexOf(item) : 0;
        const nextRowEl = rowsBelow[0] ? rowsBelow[0].querySelector(".shoot-row-edit") : addRow;
        if (rowIndex > 0 && nextRowEl) {
            // Prevent next row's moving border-top from stacking onto the deleted row's 1px border-top
            anims.push(
                nextRowEl.animate(
                    [{ borderTopColor: "transparent" }, { borderTopColor: "transparent" }],
                    { duration: SHOOT_DUR, fill: "forwards" }
                )
            );
        }
        slidingEls.forEach((el) => {
            anims.push(
                el.animate(
                    [{ transform: "translateY(0)" }, { transform: `translateY(${-rowH}px)` }],
                    { duration: SHOOT_DUR, easing: SHOOT_EASE, fill: "forwards" }
                )
            );
        });

        Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
            item.remove();
            anims.forEach((a) => a.cancel());
            updateEditDayMeta();
            isAnimatingShoot = false;
        });
    });
    inner.appendChild(del);

    crewCell.appendChild(inner);
    rowEl.append(dateCell, crewCell);
    clip.appendChild(rowEl);
    item.appendChild(clip);

    return item;
}

function renderDays(animateLast = false) {
    const tbody = $("daysBody");
    const editList = $("daysEditList");
    const editing = isEdit();
    const isDayMode = state.scheduleMode === "day";

    document.querySelectorAll('input[name="scheduleMode"]').forEach((radio) => {
        radio.checked = radio.value === (isDayMode ? "day" : "date");
    });

    if (editing && editList) {
        $("pvShootingSection").hidden = false;
        editList.innerHTML = "";
        state.days.forEach((day, i) => {
            const isNew = animateLast && i === state.days.length - 1;
            const item = buildEditDayItem(day, i, isNew);
            editList.appendChild(item);
            if (isNew) {
                // Force reflow so 0fr -> 1fr expands smoothly
                item.getBoundingClientRect();
                item.classList.remove("is-collapsed");
            }
        });
        updateShootGhostRow();
        return;
    }

    tbody.innerHTML = "";
    const daysToRender = state.days.map((day, i) => ({ day, i }));

    $("pvShootingSection").hidden = daysToRender.length === 0;

    daysToRender.forEach(({ day }, visibleIdx) => {
        const tr = document.createElement("tr");

        const tdDate = document.createElement("td");
        tdDate.className = "td-date-cell";

        const label = document.createElement("div");
        label.className = "date-tap";

        const dateCol = document.createElement("div");
        dateCol.className = "date-col";
        if (isDayMode) {
            dateCol.innerHTML = `
                <span class="date-col-month">DAY</span>
                <span class="date-col-day">${visibleIdx + 1}</span>
            `;
        } else {
            dateCol.innerHTML = createDateMarkup(day.date);
        }
        label.appendChild(dateCol);
        tdDate.appendChild(label);

        const tdCrew = document.createElement("td");
        tdCrew.className = "td-crew-cell";

        const inner = document.createElement("div");
        inner.className = "crew-cell-inner";

        const lines = document.createElement("div");
        lines.className = "crew-lines";

        const addCrewLine = (key, singular, pluralWord) => {
            const count = Math.max(0, Number(day[key]) || 0);
            if (count === 0) return;

            const row = document.createElement("div");
            row.className = "pv-count-row";

            const txt = document.createElement("span");
            txt.textContent = `${count} ${plural(count, singular, pluralWord)}`;
            row.appendChild(txt);
            lines.appendChild(row);
        };

        addCrewLine("photo", "Photographer", "Photographers");
        addCrewLine("cine", "Cinematographer", "Cinematographers");
        addCrewLine("drone", "Drone", "Drones");

        if (!lines.children.length) {
            const empty = document.createElement("div");
            empty.className = "pv-count-row is-zero is-empty-dash";
            const dash = document.createElement("span");
            dash.className = "crew-empty-dash";
            dash.setAttribute("aria-label", "No crew selected");
            empty.appendChild(dash);
            lines.appendChild(empty);
        }

        inner.appendChild(lines);
        tdCrew.appendChild(inner);

        const leftSpacer = document.createElement("td");
        leftSpacer.className = "td-spacer";
        const rightSpacer = document.createElement("td");
        rightSpacer.className = "td-spacer";
        tr.append(leftSpacer, tdDate, tdCrew, rightSpacer);
        tbody.appendChild(tr);
    });
}

const DELIVERABLE_SUGGESTIONS = [
    "All Photos (via Google Drive)",
    "100 High Quality Edited Photos",
    "1 Premium Big Size Album (12×36)",
    "1 Cinematic Teaser",
    "1 Cinematic Full Video",
    "3 Reel Videos",
];

function addSuggestedDeliverable(text) {
    const ul = $("pvItems");
    if (!ul) return;

    // Fill the first empty deliverable field if one already exists
    const emptyIdx = state.items.findIndex((s) => !String(s || "").trim());
    if (emptyIdx !== -1) {
        state.items[emptyIdx] = text;
        save();
        const activeInputs = Array.from(ul.children)
            .filter((el) => !el.classList.contains("is-collapsed"))
            .map((el) => el.querySelector("input"));
        if (activeInputs[emptyIdx]) {
            activeInputs[emptyIdx].value = text;
        }
        renderDeliverableSuggestions();
        return;
    }

    // Otherwise smoothly expand a new row with the suggested text
    state.items.push(text);
    save();
    const li = buildEditDeliverableItem(ul, text, true);
    ul.appendChild(li);
    updateEditDeliverableMeta();
    li.getBoundingClientRect();
    li.classList.remove("is-collapsed");
}

function renderDeliverableSuggestions() {
    const wrap = $("delivSuggestions");
    if (!wrap) return;
    wrap.innerHTML = "";
    if (!isEdit()) return;

    const existing = new Set(
        state.items.map((s) => String(s || "").trim().toLowerCase()).filter(Boolean)
    );

    DELIVERABLE_SUGGESTIONS.forEach((label) => {
        if (existing.has(label.toLowerCase())) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "deliv-chip";

        const plus = document.createElement("span");
        plus.className = "deliv-chip-plus";
        plus.textContent = "+";
        btn.appendChild(plus);

        const body = document.createElement("span");
        label.split(/(\([^)]*\))/g).forEach((part) => {
            if (!part) return;
            if (part.startsWith("(") && part.endsWith(")")) {
                const note = document.createElement("span");
                note.className = "deliv-chip-note";
                note.textContent = part;
                body.appendChild(note);
            } else {
                body.appendChild(document.createTextNode(part));
            }
        });
        btn.appendChild(body);

        btn.addEventListener("click", () => addSuggestedDeliverable(label));
        wrap.appendChild(btn);
    });
}

function updateEditDeliverableMeta() {
    const ul = $("pvItems");
    if (!ul) return;
    const activeItems = Array.from(ul.children).filter(
        (el) => !el.classList.contains("is-collapsed")
    );
    activeItems.forEach((li) => {
        const del = li.querySelector(".mini-del");
        if (del) del.disabled = state.items.length <= 1;
    });
    renderDeliverableSuggestions();
}

function getActiveDelivIndex(ul, li) {
    return Array.from(ul.children)
        .filter((el) => !el.classList.contains("is-collapsed"))
        .indexOf(li);
}

function buildEditDeliverableItem(ul, text, startCollapsed = false) {
    const li = document.createElement("li");
    li.className = startCollapsed ? "deliv-item is-collapsed" : "deliv-item";

    const clip = document.createElement("div");
    clip.className = "deliv-item-inner";

    const row = document.createElement("div");
    row.className = "deliv-row";

    const input = document.createElement("input");
    input.type = "text";
    input.className = "deliv-inline-input";
    input.placeholder = "Add a new item";
    input.value = text;
    input.addEventListener("input", (e) => {
        const idx = getActiveDelivIndex(ul, li);
        if (idx !== -1) {
            state.items[idx] = e.target.value;
            save();
            renderDeliverableSuggestions();
        }
    });

    const del = document.createElement("button");
    del.type = "button";
    del.className = "mini-del";
    del.innerHTML = "&times;";
    del.disabled = state.items.length <= 1;
    del.setAttribute("aria-label", "Remove deliverable");
    del.addEventListener("click", () => {
        if (state.items.length <= 1 || li.classList.contains("is-collapsed")) return;
        const idx = getActiveDelivIndex(ul, li);
        if (idx === -1) return;

        state.items.splice(idx, 1);
        save();

        // Exact smooth collapse matching the appearing animation (zero snap/jerk)
        li.classList.add("is-collapsed");
        updateEditDeliverableMeta();

        let removed = false;
        const finish = (e) => {
            if (e && (e.target !== li || e.propertyName !== "grid-template-rows")) return;
            if (removed) return;
            removed = true;
            li.removeEventListener("transitionend", finish);
            li.remove();
            updateEditDeliverableMeta();
        };
        li.addEventListener("transitionend", finish);
        setTimeout(() => finish(), 340);
    });

    row.append(input, del);
    clip.appendChild(row);
    li.appendChild(clip);
    return li;
}

function renderDeliverables(animateLast = false) {
    const ul = $("pvItems");
    ul.innerHTML = "";
    const editing = isEdit();

    const visibleCount = state.items.filter((s) => s.trim()).length;
    $("pvDeliverablesSection").hidden = false;

    if (!editing && visibleCount === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "deliv-empty-dash-row";
        const dash = document.createElement("span");
        dash.className = "crew-empty-dash";
        dash.setAttribute("aria-label", "No deliverables added");
        emptyLi.appendChild(dash);
        ul.appendChild(emptyLi);
        renderDeliverableSuggestions();
        return;
    }

    state.items.forEach((text, i) => {
        if (!editing && !text.trim()) return;

        if (editing) {
            const isNew = animateLast && i === state.items.length - 1;
            const li = buildEditDeliverableItem(ul, text, isNew);
            ul.appendChild(li);
            if (isNew) {
                li.getBoundingClientRect();
                li.classList.remove("is-collapsed");
            }
            return;
        }

        const li = document.createElement("li");
        const body = document.createElement("span");
        body.className = "deliv-text";
        text.trim().split(/(\([^)]*\))/g).forEach((part) => {
            if (!part) return;
            if (part.startsWith("(") && part.endsWith(")")) {
                const note = document.createElement("span");
                note.className = "deliv-note";
                note.textContent = part;
                body.appendChild(note);
            } else {
                body.appendChild(document.createTextNode(part));
            }
        });
        li.appendChild(body);
        ul.appendChild(li);
    });
    renderDeliverableSuggestions();
}

function getLogoScale(rawVal = state.logoScale) {
    const raw = Number(rawVal);
    if (!Number.isFinite(raw)) return 100;
    return Math.min(220, Math.max(50, Math.round(raw)));
}

function applyLogoSize(img, isThumb = false, scaleOverride = state.logoScale) {
    if (!img) return;
    const scale = getLogoScale(scaleOverride) / 100;
    const maxH = Math.min(isThumb ? 70 : 120, Math.round(38 * scale));
    const maxW = Math.min(isThumb ? 152 : 220, Math.round(140 * scale));
    img.style.maxHeight = `${maxH}px`;
    img.style.maxWidth = `${maxW}px`;
}

function renderLogo() {
    const editing = isEdit();
    const isTextMode = state.headerMode === "text";
    const src = state.logo || "";
    const hasLogo = Boolean(src);
    const headerText = (state.headerText || "").trim();
    const hasText = Boolean(headerText);
    const scale = getLogoScale();
    state.logoScale = scale;

    document.querySelectorAll('input[name="headerMode"]').forEach((radio) => {
        radio.checked = radio.value === (isTextMode ? "text" : "logo");
    });

    const hasPreviewContent = isTextMode ? hasText : hasLogo;
    $("logoSection").hidden = !editing && !hasPreviewContent;

    // Preview elements (strictly one or the other)
    $("pvLogo").hidden = isTextMode || !hasLogo;
    $("pvHeaderText").hidden = !isTextMode || !hasText;
    $("pvHeaderText").textContent = headerText;
    fitMobileHeaderText();

    // Edit elements
    $("logoEditorWrap").hidden = isTextMode;
    $("headerTextInput").hidden = !isTextMode;
    $("headerTextInput").value = state.headerText || "";

    $("logoThumb").hidden = !hasLogo;
    $("logoPlaceholder").hidden = hasLogo;
    $("removeLogoBtn").hidden = !hasLogo;
    $("logoSizeDecBtn").hidden = !hasLogo;
    $("logoSizeIncBtn").hidden = !hasLogo;
    $("logoSizeDecBtn").disabled = scale <= 50;
    $("logoSizeIncBtn").disabled = scale >= 220;

    if (hasLogo) {
        $("pvLogo").src = src;
        $("logoThumb").src = src;
        applyLogoSize($("pvLogo"), false);
        applyLogoSize($("logoThumb"), true);
    } else {
        $("pvLogo").removeAttribute("src");
        $("logoThumb").removeAttribute("src");
    }
}

function trimAndResizeLogo(dataUrl, maxWidth = 720) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            try {
                const w = img.naturalWidth || img.width;
                const h = img.naturalHeight || img.height;
                const srcCanvas = document.createElement("canvas");
                srcCanvas.width = w;
                srcCanvas.height = h;
                const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
                srcCtx.drawImage(img, 0, 0);

                const pixels = srcCtx.getImageData(0, 0, w, h).data;
                let minX = w, minY = h, maxX = -1, maxY = -1;

                for (let y = 0; y < h; y++) {
                    for (let x = 0; x < w; x++) {
                        const alpha = pixels[(y * w + x) * 4 + 3];
                        if (alpha > 8) {
                            if (x < minX) minX = x;
                            if (x > maxX) maxX = x;
                            if (y < minY) minY = y;
                            if (y > maxY) maxY = y;
                        }
                    }
                }

                const cropX = maxX >= minX ? minX : 0;
                const cropY = maxY >= minY ? minY : 0;
                const cropW = maxX >= minX ? maxX - minX + 1 : w;
                const cropH = maxY >= minY ? maxY - minY + 1 : h;

                const scale = Math.min(1, maxWidth / cropW);
                const outCanvas = document.createElement("canvas");
                outCanvas.width = Math.max(1, Math.round(cropW * scale));
                outCanvas.height = Math.max(1, Math.round(cropH * scale));
                outCanvas
                    .getContext("2d")
                    .drawImage(srcCanvas, cropX, cropY, cropW, cropH, 0, 0, outCanvas.width, outCanvas.height);

                resolve(outCanvas.toDataURL("image/png"));
            } catch {
                resolve(dataUrl);
            }
        };
        img.onerror = reject;
        img.src = dataUrl;
    });
}

function resizeLogoFile(file, maxWidth = 720) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            trimAndResizeLogo(reader.result, maxWidth).then(resolve, reject);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function shouldShowTitle() {
    return (Number(state.activePage) || 0) === 0 && Boolean(state.client.trim());
}

function fmtPriceNumber(val) {
    const clean = String(val ?? "").replace(/^₹\s*/, "").replace(/,/g, "").trim();
    if (!clean) return "";
    if (!/^\d*(\.\d*)?$/.test(clean)) return clean;
    const [intPart, decPart] = clean.split(".");
    const formattedInt = intPart ? new Intl.NumberFormat("en-IN").format(Number(intPart)) : "";
    return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

function renderHeaderAndPrice() {
    const isFirstPage = (Number(state.activePage) || 0) === 0;
    $("titleEditRow").hidden = !isFirstPage;
    $("pvTitleLine").hidden = !shouldShowTitle();
    $("pvClient").textContent = state.client.trim();
    $("clientName").value = state.client;
    sizeClientInput($("clientName"));

    $("pvPrice").textContent = fmtPrice(state.price);
    $("price").value = fmtPriceNumber(state.price);
    sizePriceInput($("price"));

    const noteText = (state.priceNote || "").trim();
    $("pvPriceNote").hidden = !noteText;
    $("pvPriceNote").textContent = noteText;
    $("priceNote").value = state.priceNote || "";
    sizePriceNoteInput($("priceNote"));
}

function sizeFooterInput(input) {
    sizeToText(input, 2, 20);
}

function renderFooter() {
    const name = (state.studioName || "").trim();
    $("pvFooter").textContent = name;
    $("pvFooter").hidden = false;
    $("pvFooterWrap").hidden = false;
    $("studioName").value = state.studioName || "";
    sizeFooterInput($("studioName"));
}

function createDesktopPreviewPage(idx) {
    const pageEl = document.createElement("div");
    pageEl.className = "desktop-preview-page";
    pageEl.dataset.pageIdx = String(idx);

    const realArch = document.querySelector("#sheet .gate-arch");
    if (realArch) {
        pageEl.appendChild(realArch.cloneNode(true));
    }

    const body = document.createElement("div");
    body.className = "desktop-preview-body";
    pageEl.appendChild(body);

    const mandalaWrap = document.createElement("div");
    mandalaWrap.className = "mandala-wrap";
    mandalaWrap.setAttribute("aria-hidden", "true");
    const mImg = document.createElement("img");
    mImg.src = MANDALA_URL;
    mImg.alt = "";
    mImg.className = "mandala-corner";
    mandalaWrap.appendChild(mImg);
    pageEl.appendChild(mandalaWrap);

    return pageEl;
}

function syncDesktopPreview() {
    const pvSheet = $("desktopPreviewSheet");
    if (!pvSheet || !isDesktopSplit()) return;
    syncCurrentPageData();
    const pages = Array.isArray(state.pages) && state.pages.length ? state.pages : [state];

    // Add or remove stacked page containers without recreating existing arch/mandala chrome
    while (pvSheet.children.length > pages.length) {
        pvSheet.lastElementChild.remove();
    }
    while (pvSheet.children.length < pages.length) {
        pvSheet.appendChild(createDesktopPreviewPage(pvSheet.children.length));
    }

    pages.forEach((pageData, idx) => {
        const pageEl = pvSheet.children[idx];
        pageEl.dataset.pageIdx = String(idx);
        const pageThemeKey = THEMES[pageData.theme] ? pageData.theme : "royal";
        pageEl.dataset.theme = pageThemeKey;
        const body = pageEl.querySelector(".desktop-preview-body");
        if (body) buildPreviewBodyInto(body, pageData, idx);
    });
    updatePreviewPageIndicator();
}

function updatePreviewPageIndicator() {
    const numEl = $("previewPageNum");
    const totalEl = $("previewPageTotal");
    const screen = document.querySelector(".phone-screen");
    const pvSheet = $("desktopPreviewSheet");
    if (!numEl || !totalEl || !screen || !pvSheet || !isDesktopSplit()) return;

    const pages = Array.from(pvSheet.children);
    const total = pages.length || 1;
    let visibleIdx = 0;

    if (pages.length > 1) {
        const sRect = screen.getBoundingClientRect();
        let bestOverlap = -1;
        pages.forEach((el, idx) => {
            const r = el.getBoundingClientRect();
            const overlap = Math.min(r.bottom, sRect.bottom) - Math.max(r.top, sRect.top);
            if (overlap > bestOverlap) {
                bestOverlap = overlap;
                visibleIdx = idx;
            }
        });
    }

    numEl.textContent = String(visibleIdx + 1);
    totalEl.textContent = `of ${total}`;
}

function buildPreviewBodyInto(body, pageData = state, pageIdx = 0) {
    const isFirstPage = pageIdx === 0;
    const isTextMode = pageData.headerMode === "text";
    const headerText = (pageData.headerText || "").trim();
    const logoSrc = pageData.logo || "";
    const showLogo = !isTextMode && Boolean(logoSrc);
    const showHeaderText = isTextMode && Boolean(headerText);

    const clientName = (pageData.client || "").trim();
    const showTitle = isFirstPage && Boolean(clientName);
    const priceNote = (pageData.priceNote || "").trim();
    const isDayMode = pageData.scheduleMode === "day";

    const daysToRender = Array.isArray(pageData.days) ? pageData.days : [];
    const visibleItems = (Array.isArray(pageData.items) ? pageData.items : []).filter((s) => s.trim());
    const studioName = (pageData.studioName || "").trim();

    body.innerHTML = "";

    // Logo / Bold Header Text
    const logoDiv = document.createElement("div");
    logoDiv.className = "sheet-logo";
    if (!showLogo && !showHeaderText) logoDiv.hidden = true;
    if (showLogo) {
        const img = document.createElement("img");
        img.src = logoSrc;
        img.alt = "Studio logo";
        applyLogoSize(img, false, pageData.logoScale);
        logoDiv.appendChild(img);
    } else if (showHeaderText) {
        const p = document.createElement("p");
        p.className = "pv-header-text";
        p.textContent = headerText;
        fitHeaderText(p, 224, 28, 14);
        logoDiv.appendChild(p);
    }
    body.appendChild(logoDiv);

    // Title line
    const titleEl = document.createElement("h1");
    titleEl.className = "sheet-client";
    titleEl.hidden = !showTitle;
    titleEl.appendChild(document.createTextNode("Quotation for "));
    const clientSpan = document.createElement("span");
    clientSpan.style.color = "var(--royal)";
    clientSpan.textContent = clientName;
    titleEl.appendChild(clientSpan);
    body.appendChild(titleEl);

    // Price block
    const priceDiv = document.createElement("div");
    priceDiv.className = "sheet-price";
    const strong = document.createElement("strong");
    strong.className = "pv-price-val";
    strong.textContent = fmtPrice(pageData.price);
    priceDiv.appendChild(strong);
    if (priceNote) {
        const noteP = document.createElement("p");
        noteP.className = "price-note";
        noteP.textContent = priceNote;
        priceDiv.appendChild(noteP);
    }
    body.appendChild(priceDiv);

    // Shooting section
    if (daysToRender.length > 0) {
        const shootSec = document.createElement("section");
        shootSec.className = "sheet-section";
        shootSec.innerHTML = "<h2><span>Shooting</span></h2>";
        const wrap = document.createElement("div");
        wrap.className = "shoot-table-wrap";
        const table = document.createElement("table");
        table.className = "shoot-table";
        const tbody = document.createElement("tbody");

        daysToRender.forEach((day, visibleIdx) => {
            const tr = document.createElement("tr");
            const leftSpacer = document.createElement("td");
            leftSpacer.className = "td-spacer";

            const tdDate = document.createElement("td");
            tdDate.className = "td-date-cell";
            const dateCol = document.createElement("div");
            dateCol.className = "date-col";
            if (isDayMode) {
                dateCol.innerHTML = `
                    <span class="date-col-month">DAY</span>
                    <span class="date-col-day">${visibleIdx + 1}</span>
                `;
            } else {
                dateCol.innerHTML = createDateMarkup(day.date);
            }
            tdDate.appendChild(dateCol);

            const tdCrew = document.createElement("td");
            tdCrew.className = "td-crew-cell";
            const lines = document.createElement("div");
            lines.className = "crew-lines";
            [
                ["photo", "Photographer", "Photographers"],
                ["cine", "Cinematographer", "Cinematographers"],
                ["drone", "Drone", "Drones"],
            ].forEach(([key, singular, pluralWord]) => {
                const count = Math.max(0, Number(day[key]) || 0);
                if (count === 0) return;
                const row = document.createElement("div");
                row.className = "pv-count-row";
                row.textContent = `${count} ${plural(count, singular, pluralWord)}`;
                lines.appendChild(row);
            });
            if (!lines.children.length) {
                const empty = document.createElement("div");
                empty.className = "pv-count-row is-zero is-empty-dash";
                const dash = document.createElement("span");
                dash.className = "crew-empty-dash";
                dash.setAttribute("aria-label", "No crew selected");
                empty.appendChild(dash);
                lines.appendChild(empty);
            }
            tdCrew.appendChild(lines);

            const rightSpacer = document.createElement("td");
            rightSpacer.className = "td-spacer";
            tr.append(leftSpacer, tdDate, tdCrew, rightSpacer);
            tbody.appendChild(tr);
        });

        table.appendChild(tbody);
        wrap.appendChild(table);
        shootSec.appendChild(wrap);
        body.appendChild(shootSec);
    }

    // Deliverables section
    const delivSec = document.createElement("section");
    delivSec.className = "sheet-section";
    delivSec.innerHTML = "<h2><span>Deliverables</span></h2>";
    const ul = document.createElement("ul");
    ul.className = "pv-items";
    if (visibleItems.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "deliv-empty-dash-row";
        const dash = document.createElement("span");
        dash.className = "crew-empty-dash";
        dash.setAttribute("aria-label", "No deliverables added");
        emptyLi.appendChild(dash);
        ul.appendChild(emptyLi);
    } else {
        visibleItems.forEach((text) => {
            const li = document.createElement("li");
            const itemBody = document.createElement("span");
            itemBody.className = "deliv-text";
            text.trim().split(/(\([^)]*\))/g).forEach((part) => {
                if (!part) return;
                if (part.startsWith("(") && part.endsWith(")")) {
                    const note = document.createElement("span");
                    note.className = "deliv-note";
                    note.textContent = part;
                    itemBody.appendChild(note);
                } else {
                    itemBody.appendChild(document.createTextNode(part));
                }
            });
            li.appendChild(itemBody);
            ul.appendChild(li);
        });
    }
    delivSec.appendChild(ul);
    body.appendChild(delivSec);

    // Footer
    const footer = document.createElement("footer");
    footer.className = "sheet-footer";
    const footerSpan = document.createElement("span");
    footerSpan.style.display = "inline-block";
    footerSpan.style.minHeight = "1.25em";
    footerSpan.textContent = studioName;
    footer.appendChild(footerSpan);
    body.appendChild(footer);
}

function setMobileThemePopoverOpen(open) {
    const btn = $("mobileThemeBtn");
    const pop = $("mobileThemePopover");
    if (!btn || !pop) return;
    pop.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
}

function applyTheme() {
    const key = THEMES[state.theme] ? state.theme : "royal";
    state.theme = key;
    const t = THEMES[key];
    // Keep the app shell and Editor permanently in the neutral Royal light theme;
    // only the quotation Preview (and exported PDF) reflect each page's theme.
    document.documentElement.dataset.theme = "royal";
    const sheetEl = $("sheet");
    if (sheetEl) {
        sheetEl.dataset.theme = isDesktopSplit() || isEdit() ? "royal" : key;
    }
    document.querySelectorAll(".theme-swatch").forEach((btn) => {
        const active = btn.dataset.themeChoice === key;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
    });
    const dot = $("mobileThemeDot");
    if (dot) {
        dot.style.background = `linear-gradient(135deg, ${t.accent} 50%, ${t.primary} 50%)`;
    }
}

function render() {
    applyTheme();
    renderHeaderAndPrice();
    renderDays();
    renderDeliverables();
    renderLogo();
    renderFooter();
    sizeAllTextInputs();
    renderDesktopPages();
    syncDesktopPreview();
}

// Events
document.querySelectorAll('input[name="headerMode"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
        if (!e.target.checked) return;
        state.headerMode = e.target.value;
        save();
        renderLogo();
        if (state.headerMode === "text") {
            sizeHeaderTextInput($("headerTextInput"));
            $("headerTextInput").focus();
        }
    });
});

$("headerTextInput").addEventListener("input", (e) => {
    state.headerText = e.target.value;
    sizeHeaderTextInput(e.target);
    $("pvHeaderText").textContent = state.headerText.trim();
    fitMobileHeaderText();
    save();
});

$("studioName").addEventListener("input", (e) => {
    state.studioName = e.target.value;
    if (Array.isArray(state.pages)) {
        state.pages.forEach((p) => {
            p.studioName = state.studioName;
        });
    }
    sizeFooterInput(e.target);
    const name = state.studioName.trim();
    $("pvFooter").textContent = name;
    $("pvFooter").hidden = false;
    $("pvFooterWrap").hidden = false;
    save();
});

$("clientName").addEventListener("input", (e) => {
    state.client = e.target.value;
    $("pvTitleLine").hidden = !shouldShowTitle();
    $("pvClient").textContent = state.client.trim();
    sizeClientInput(e.target);
    save();
});

$("price").addEventListener("input", (e) => {
    const input = e.target;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const digitsBefore = raw.slice(0, caret).replace(/[^\d.]/g, "").length;

    const formatted = fmtPriceNumber(raw);
    input.value = formatted;
    state.price = formatted;

    // Restore cursor after the same number of digits/dots
    if (document.activeElement === input) {
        let count = 0;
        let nextPos = 0;
        for (; nextPos < formatted.length && count < digitsBefore; nextPos++) {
            if (/[\d.]/.test(formatted[nextPos])) count++;
        }
        try {
            input.setSelectionRange(nextPos, nextPos);
        } catch { }
    }

    sizePriceInput(input);
    $("pvPrice").textContent = fmtPrice(state.price);
    save();
});

$("priceNote").addEventListener("input", (e) => {
    state.priceNote = e.target.value;
    sizePriceNoteInput(e.target);
    const noteText = state.priceNote.trim();
    $("pvPriceNote").hidden = !noteText;
    $("pvPriceNote").textContent = noteText;
    save();
});

document.querySelectorAll('input[name="scheduleMode"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
        if (!e.target.checked) return;
        state.scheduleMode = e.target.value;
        save();
        renderDays();
    });
});

$("addEventDayBtn").addEventListener("click", () => {
    if (isAnimatingShoot) return;
    const last = state.days[state.days.length - 1];
    const newDay = {
        date: last?.date ? nextDate(last.date) : "",
        photo: 0,
        cine: 0,
        drone: 0,
    };
    state.days.push(newDay);
    save();

    const editList = $("daysEditList");
    if (isEdit() && editList) {
        const addRow = document.querySelector(".shoot-add-row");
        const ghostEl = addRow ? addRow.querySelector(".shoot-add-ghost") : null;
        const shiftingEls = [addRow, $("pvDeliverablesSection"), $("pvFooterWrap")].filter(Boolean);
        const beforeTops = shiftingEls.map((el) => el.getBoundingClientRect().top);

        const item = buildEditDayItem(newDay, state.days.length - 1, false);
        editList.appendChild(item);
        updateEditDayMeta();

        if (typeof item.animate !== "function") return;

        isAnimatingShoot = true;
        const rowEl = item.querySelector(".shoot-row-edit");
        const anims = [];

        if (rowEl) {
            // Fade in only the inner text/controls so horizontal & vertical grid lines never blink or dim
            rowEl.querySelectorAll(".date-col, .crew-cell-inner").forEach((part) => {
                anims.push(
                    part.animate([{ opacity: 0.15 }, { opacity: 1 }], {
                        duration: SHOOT_DUR,
                        easing: SHOOT_EASE,
                    })
                );
            });
        }
        if (ghostEl) {
            ghostEl.querySelectorAll(".date-col, .crew-cell-inner").forEach((part) => {
                anims.push(
                    part.animate(
                        [
                            { opacity: 0, offset: 0 },
                            { opacity: 0, offset: 0.25 },
                            { opacity: 0.15, offset: 1 },
                        ],
                        { duration: SHOOT_DUR, easing: "ease-out" }
                    )
                );
            });
        }
        shiftingEls.forEach((el, idx) => {
            const delta = beforeTops[idx] - el.getBoundingClientRect().top;
            if (Math.abs(delta) < 0.5) return;
            anims.push(
                el.animate(
                    [{ transform: `translateY(${delta}px)` }, { transform: "translateY(0)" }],
                    { duration: SHOOT_DUR, easing: SHOOT_EASE }
                )
            );
        });

        Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
            isAnimatingShoot = false;
        });
    } else {
        renderDays(true);
    }
});

function getDocumentTop(el) {
    let top = 0;
    let node = el;
    while (node) {
        top += node.offsetTop;
        node = node.offsetParent;
    }
    return top;
}

function scrollDeliverableOnce(el) {
    if (!el || document.activeElement !== el || isDesktopSplit()) return;
    const vv = window.visualViewport;
    const viewTop = vv ? vv.offsetTop : 0;
    const viewHeight = vv ? vv.height : window.innerHeight;
    const headerClearance = 80; // 64px sticky header + breathing room
    const bottomClearance = 96; // clearance above keyboard / floating action bar

    const visibleTop = headerClearance;
    const visibleBottom = viewHeight - bottomClearance;
    const docTop = getDocumentTop(el);
    const relTop = docTop - (window.scrollY + viewTop);
    const relBottom = relTop + el.offsetHeight;

    if (relBottom <= visibleBottom && relTop >= visibleTop) return;

    const targetRelTop = visibleTop + Math.max(0, (visibleBottom - visibleTop) * 0.45);
    const targetScrollY = Math.max(0, window.scrollY + (relTop - targetRelTop));
    if (Math.abs(targetScrollY - window.scrollY) < 8) return;

    // Give the page just enough temporary room to reach targetScrollY in one smooth glide
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (targetScrollY > maxScroll) {
        const extra = Math.ceil(targetScrollY - maxScroll + 24);
        const currentPad = parseFloat(document.body.style.paddingBottom) || 0;
        if (extra > currentPad) {
            document.body.style.paddingBottom = `${extra}px`;
        }
    }

    window.scrollTo({ top: targetScrollY, behavior: "smooth" });
}

function focusNewDeliverable(input) {
    if (!input) return;

    if (isDesktopSplit()) {
        input.focus({ preventScroll: true });
        const pane = input.closest(".split-edit-pane");
        if (pane) {
            setTimeout(() => {
                if (document.activeElement !== input) return;
                const paneRect = pane.getBoundingClientRect();
                const inputRect = input.getBoundingClientRect();
                if (inputRect.bottom > paneRect.bottom - 56) {
                    pane.scrollBy({
                        top: inputRect.bottom - (paneRect.bottom - 56),
                        behavior: "smooth",
                    });
                } else if (inputRect.top < paneRect.top + 24) {
                    pane.scrollBy({
                        top: inputRect.top - (paneRect.top + 24),
                        behavior: "smooth",
                    });
                }
            }, 60);
        }
        return;
    }

    const vv = window.visualViewport;
    const keyboardAlreadyOpen = Boolean(vv && window.innerHeight - vv.height > 80);

    // Focus synchronously inside the tap gesture so mobile keyboards open cleanly without native jump
    input.focus({ preventScroll: true });

    let scrolled = false;
    let settleTimer = null;

    const runOnce = () => {
        if (scrolled) return;
        scrolled = true;
        if (settleTimer) clearTimeout(settleTimer);
        if (vv) vv.removeEventListener("resize", onVvResize);
        scrollDeliverableOnce(input);
    };

    const onVvResize = () => {
        if (scrolled) return;
        // Wait for keyboard slide animation to finish resizing before scrolling once
        if (settleTimer) clearTimeout(settleTimer);
        settleTimer = setTimeout(runOnce, 90);
    };

    const cleanup = () => {
        if (settleTimer) clearTimeout(settleTimer);
        if (vv) vv.removeEventListener("resize", onVvResize);
        document.body.style.paddingBottom = "";
        input.removeEventListener("blur", cleanup);
    };

    input.addEventListener("blur", cleanup);

    if (keyboardAlreadyOpen) {
        // Keyboard is already visible — perform one immediate smooth scroll using transform-free offset
        settleTimer = setTimeout(runOnce, 20);
    } else if (vv) {
        vv.addEventListener("resize", onVvResize);
        // Fallback if visualViewport doesn't fire resize on this browser
        settleTimer = setTimeout(runOnce, 380);
    } else {
        settleTimer = setTimeout(runOnce, 340);
    }
}

$("addItemBtn").addEventListener("click", () => {
    state.items.push("");
    save();

    const ul = $("pvItems");
    if (isEdit() && ul) {
        const li = buildEditDeliverableItem(ul, "", true);
        ul.appendChild(li);
        updateEditDeliverableMeta();
        li.getBoundingClientRect();
        li.classList.remove("is-collapsed");
        const input = li.querySelector("input");
        focusNewDeliverable(input);
    } else {
        renderDeliverables(true);
        const last = $("pvItems").querySelector("li:last-child input");
        focusNewDeliverable(last);
    }
});

$("logoInput").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
        state.logo = await resizeLogoFile(file);
        syncLogoAcrossPages();
        save();
        renderLogo();
    } catch { }
    e.target.value = "";
});

$("removeLogoBtn").addEventListener("click", () => {
    state.logo = "";
    state.logoScale = 100;
    syncLogoAcrossPages();
    save();
    renderLogo();
});

$("logoSizeDecBtn").addEventListener("click", () => {
    state.logoScale = Math.max(50, getLogoScale() - 10);
    syncLogoAcrossPages();
    save();
    renderLogo();
});

$("logoSizeIncBtn").addEventListener("click", () => {
    state.logoScale = Math.min(220, getLogoScale() + 10);
    syncLogoAcrossPages();
    save();
    renderLogo();
});

document.querySelectorAll(".theme-swatch").forEach((btn) => {
    btn.addEventListener("click", () => {
        const choice = btn.dataset.themeChoice;
        if (!THEMES[choice]) return;
        state.theme = choice;
        applyTheme();
        save();
        setMobileThemePopoverOpen(false);
    });
});

const mobileThemeBtn = $("mobileThemeBtn");
const mobileThemePopover = $("mobileThemePopover");
if (mobileThemeBtn) {
    mobileThemeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = Boolean(mobileThemePopover && mobileThemePopover.classList.contains("is-open"));
        setMobileThemePopoverOpen(!isOpen);
    });
}
if (mobileThemePopover) {
    mobileThemePopover.addEventListener("click", (e) => {
        e.stopPropagation();
    });
}

document.addEventListener("click", (e) => {
    const wrap = $("mobileThemeWrap");
    if (
        (!wrap || !wrap.contains(e.target)) &&
        (!mobileThemePopover || !mobileThemePopover.contains(e.target))
    ) {
        setMobileThemePopoverOpen(false);
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMobileThemePopoverOpen(false);
});

const addPageBtn = $("addPageBtn");
if (addPageBtn) {
    addPageBtn.addEventListener("click", addNewPage);
}

const dupPageBtn = $("dupPageBtn");
if (dupPageBtn) {
    dupPageBtn.addEventListener("click", duplicateCurrentPage);
}

tabs.forEach((t) => t.addEventListener("click", () => setView(t.dataset.view)));

const MANDALA_URL = "https://ik.imagekit.io/d3ycnoiwd/PrantikWebsite/mandala-white.png";

function makeTintedMandalaDataUrl(url, color = "#b59049", opacity = 0.22, rotateDeg = 22.5) {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            try {
                const size = Math.min(1200, Math.max(img.width, img.height, 900));
                const canvas = document.createElement("canvas");
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext("2d");
                ctx.save();
                ctx.translate(size / 2, size / 2);
                ctx.rotate((rotateDeg * Math.PI) / 180);
                ctx.drawImage(img, -size / 2, -size / 2, size, size);
                ctx.restore();
                ctx.globalCompositeOperation = "source-in";
                ctx.globalAlpha = opacity;
                ctx.fillStyle = color;
                ctx.fillRect(0, 0, size, size);
                resolve(canvas.toDataURL("image/png"));
            } catch {
                resolve("");
            }
        };
        img.onerror = () => resolve("");
        img.src = url;
    });
}

async function downloadMobilePdf() {
    const btn = $("printBtn");
    const originalHtml = btn.innerHTML;

    if (typeof window.html2canvas !== "function" || !window.jspdf?.jsPDF) {
        window.print();
        return;
    }

    btn.disabled = true;
    btn.textContent = "Generating PDF...";

    const desktopSplit = isDesktopSplit();
    const prevView = layout.dataset.view;
    if (!desktopSplit && prevView !== "preview") {
        layout.dataset.view = "preview";
        render();
    }

    let frame = null;
    try {
        if (document.fonts?.ready) await document.fonts.ready;

        syncCurrentPageData();
        const pagesToExport = Array.isArray(state.pages) && state.pages.length ? state.pages : [state];
        const mandalaCache = new Map();
        const { jsPDF } = window.jspdf;
        const pdfWidth = 390;
        const maxDataLen = (4.5 * 1024 * 1024 * 1.33) / pagesToExport.length;
        let pdf = null;

        for (let pIdx = 0; pIdx < pagesToExport.length; pIdx++) {
            const pageData = pagesToExport[pIdx];
            const pageThemeKey = THEMES[pageData.theme] ? pageData.theme : "royal";
            const activeTheme = THEMES[pageThemeKey];
            if (!mandalaCache.has(pageThemeKey)) {
                mandalaCache.set(pageThemeKey, await makeTintedMandalaDataUrl(MANDALA_URL, activeTheme.gold, 0.52));
            }
            const mandalaData = mandalaCache.get(pageThemeKey);

            frame = document.createElement("div");
            frame.dataset.theme = pageThemeKey;
            frame.style.position = "fixed";
            frame.style.left = "-99999px";
            frame.style.top = "0";
            frame.style.width = "390px";
            frame.style.padding = "0 20px 88px";
            frame.style.boxSizing = "border-box";
            frame.style.overflow = "hidden";
            frame.style.borderBottom = "0";
            frame.style.background =
                `radial-gradient(circle at 85% 8%, ${activeTheme.glow}, transparent 46%), ${activeTheme.bg}`;
            frame.style.color = activeTheme.ink;
            frame.style.fontFamily = '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';

            if (mandalaData) {
                const mImg = document.createElement("img");
                mImg.src = mandalaData;
                mImg.alt = "";
                mImg.style.position = "absolute";
                mImg.style.bottom = "-226px";
                mImg.style.left = "45px";
                mImg.style.width = "300px";
                mImg.style.height = "300px";
                mImg.style.objectFit = "contain";
                mImg.style.pointerEvents = "none";
                mImg.style.zIndex = "0";
                frame.appendChild(mImg);
            }

            const sheetClone = document.createElement("article");
            sheetClone.className = "sheet";
            sheetClone.style.position = "relative";
            sheetClone.style.zIndex = "1";
            sheetClone.style.width = "100%";
            sheetClone.style.padding = "0";
            sheetClone.style.border = "0";
            sheetClone.style.background = "transparent";
            sheetClone.style.overflow = "visible";

            const realArch = document.querySelector("#sheet .gate-arch");
            if (realArch) {
                const cloneArch = realArch.cloneNode(true);
                cloneArch.style.width = "calc(100% + 40px)";
                cloneArch.style.margin = "0 -20px -82px";
                cloneArch.querySelectorAll(".arch-fill").forEach((el) => {
                    el.setAttribute("fill", activeTheme.accent);
                    el.style.fill = activeTheme.accent;
                });
                cloneArch.querySelectorAll(".arch-stroke").forEach((el) => {
                    el.setAttribute("stroke", activeTheme.gold);
                    el.style.stroke = activeTheme.gold;
                });
                cloneArch.querySelectorAll(".arch-diamond").forEach((el) => {
                    el.setAttribute("fill", activeTheme.gold);
                    el.style.fill = activeTheme.gold;
                });
                sheetClone.appendChild(cloneArch);
            }

            const pageBody = document.createElement("div");
            buildPreviewBodyInto(pageBody, pageData, pIdx);
            const cloneTitle = pageBody.querySelector(".sheet-client");
            if (cloneTitle) {
                cloneTitle.style.fontSize = "24px";
                cloneTitle.style.lineHeight = "1.2";
            }
            const cloneHeaderText = pageBody.querySelector(".pv-header-text");
            if (cloneHeaderText) {
                fitHeaderText(cloneHeaderText, 224, 28, 14);
            }
            const cloneFinalPrice = pageBody.querySelector(".pv-price-val");
            if (cloneFinalPrice) {
                cloneFinalPrice.style.fontSize = "38px";
            }
            sheetClone.appendChild(pageBody);

            frame.appendChild(sheetClone);
            document.body.appendChild(frame);

            const canvas = await window.html2canvas(frame, {
                scale: 4,
                useCORS: true,
                allowTaint: false,
                backgroundColor: activeTheme.bg,
                width: 390,
                windowWidth: 390,
            });

            let format = "PNG";
            let imgData = canvas.toDataURL("image/png");
            if (imgData.length > maxDataLen) {
                format = "JPEG";
                let quality = 0.95;
                imgData = canvas.toDataURL("image/jpeg", quality);
                while (imgData.length > maxDataLen && quality > 0.72) {
                    quality -= 0.05;
                    imgData = canvas.toDataURL("image/jpeg", quality);
                }
            }

            const pdfHeight = Math.round((canvas.height / canvas.width) * pdfWidth);
            const orientation = pdfHeight >= pdfWidth ? "portrait" : "landscape";
            if (!pdf) {
                pdf = new jsPDF({
                    orientation,
                    unit: "pt",
                    format: [pdfWidth, pdfHeight],
                    compress: true,
                });
            } else {
                pdf.addPage([pdfWidth, pdfHeight], orientation);
            }
            pdf.addImage(imgData, format, 0, 0, pdfWidth, pdfHeight, undefined, "FAST");

            frame.remove();
            frame = null;
        }

        const firstClient = (pagesToExport[0]?.client || state.client || "").trim();
        const safeName = (firstClient || "Client")
            .replace(/[^a-z0-9]+/gi, "-")
            .replace(/^-|-$/g, "");
        pdf.save(`Quotation-${safeName || "Client"}.pdf`);
    } catch (err) {
        console.error("PDF export failed:", err);
        window.print();
    } finally {
        if (frame) frame.remove();
        if (!desktopSplit && prevView !== "preview") {
            layout.dataset.view = prevView;
            render();
        }
        btn.disabled = false;
        btn.innerHTML = originalHtml;
    }
}

$("printBtn").addEventListener("click", downloadMobilePdf);

$("resetBtn").addEventListener("click", () => {
    if (!Array.isArray(state.pages) || !state.pages.length) {
        state.pages = [createBlankPage()];
        state.activePage = 0;
    }
    const idx = Math.max(0, Math.min(state.pages.length - 1, Number(state.activePage) || 0));
    const msg = state.pages.length > 1 ? `Reset all fields on page ${idx + 1}?` : "Reset all fields?";
    if (!confirm(msg)) return;
    const blank = createBlankPage();
    if (state.pages.length > 1) {
        blank.studioName = state.studioName || "";
        blank.logo = state.logo || "";
        blank.logoScale = getLogoScale(state.logoScale);
    }
    state.pages[idx] = blank;
    state.activePage = idx;
    copyPageToState(blank);
    save();
    render();
});

let viewBeforePrint = null;
window.addEventListener("beforeprint", () => {
    viewBeforePrint = layout.dataset.view;
    if (viewBeforePrint !== "preview") {
        layout.dataset.view = "preview";
        render();
    }
});
window.addEventListener("afterprint", () => {
    if (viewBeforePrint && viewBeforePrint !== "preview") {
        layout.dataset.view = viewBeforePrint;
        render();
    }
    viewBeforePrint = null;
});

function syncPhoneScale() {
    const screen = document.querySelector(".phone-screen");
    const pvSheet = $("desktopPreviewSheet");
    if (!screen || !pvSheet || !isDesktopSplit()) return;
    const screenW = screen.clientWidth;
    const screenH = screen.clientHeight;
    if (screenW > 0 && screenH > 0) {
        const scale = screenW / 390;
        pvSheet.style.setProperty("--phone-scale", String(scale));
        // Set exact unzoomed min-height in px so empty/short quotes always fill each page cleanly
        pvSheet.style.setProperty("--phone-page-min-h", `${Math.ceil(screenH / scale)}px`);
    }
}

function handleDesktopModeChange() {
    if (isDesktopSplit()) {
        document.body.style.paddingBottom = "";
        window.scrollTo(0, 0);
    }
    render();
    syncPhoneScale();
    updateTabIndicator(true);
    syncActionsHeight();
    updateBottomBlur();
}

if (typeof desktopMQ.addEventListener === "function") {
    desktopMQ.addEventListener("change", handleDesktopModeChange);
} else if (typeof desktopMQ.addListener === "function") {
    desktopMQ.addListener(handleDesktopModeChange);
}

function syncActionsHeight() {
    const app = document.querySelector(".app");
    const pagesPanel = $("desktopPagesPanel");
    if (!app) return;
    if (isDesktopSplit()) {
        app.style.removeProperty("--actions-height");
        app.style.removeProperty("--pages-bar-height");
        return;
    }
    const pagesH = pagesPanel ? pagesPanel.getBoundingClientRect().height : 0;
    if (pagesH > 0) {
        app.style.setProperty("--pages-bar-height", `${Math.round(pagesH)}px`);
        app.style.setProperty("--actions-height", `${Math.round(pagesH)}px`);
    } else {
        app.style.removeProperty("--actions-height");
        app.style.removeProperty("--pages-bar-height");
    }
}

function updateBottomBlur() {
    const blur = document.querySelector(".bottom-blur");
    if (!blur) return;
    const distanceFromBottom =
        document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
    blur.classList.toggle("is-hidden", distanceFromBottom <= 28);
}

window.addEventListener("scroll", updateBottomBlur, { passive: true });
const phoneScreenScrollEl = document.querySelector(".phone-screen");
if (phoneScreenScrollEl) {
    let pvPageRaf = null;
    phoneScreenScrollEl.addEventListener(
        "scroll",
        () => {
            if (pvPageRaf) return;
            pvPageRaf = requestAnimationFrame(() => {
                pvPageRaf = null;
                updatePreviewPageIndicator();
            });
        },
        { passive: true }
    );
}
window.addEventListener("resize", () => {
    syncPhoneScale();
    updateTabIndicator(true);
    sizeAllTextInputs();
    syncActionsHeight();
    updateBottomBlur();
}, { passive: true });

render();
syncPhoneScale();
updateTabIndicator(true);
syncActionsHeight();
requestAnimationFrame(() => {
    syncPhoneScale();
    updateTabIndicator(true);
    sizeAllTextInputs();
    syncActionsHeight();
    updateBottomBlur();
});

if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
        syncPhoneScale();
        sizeAllTextInputs();
        fitMobileHeaderText();
        syncDesktopPreview();
        updateTabIndicator(true);
        syncActionsHeight();
        updateBottomBlur();
    });
}

// Auto-trim any transparent padding on an already-saved PNG logo (runs once on boot)
if (state.logo) {
    trimAndResizeLogo(state.logo, 720)
        .then((trimmed) => {
            if (trimmed && trimmed !== state.logo) {
                state.logo = trimmed;
                syncLogoAcrossPages();
                save();
                renderLogo();
            }
        })
        .catch(() => { });
}
