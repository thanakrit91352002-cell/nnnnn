import { useMemo, useState } from "react";
import {
  Percent, Banknote, TrendingDown, TrendingUp, CheckSquare, Square,
  Search, ArrowLeft, SlidersHorizontal, RotateCcw, Check, ChevronRight,
  Package, Wallet, AlertCircle
} from "lucide-react";
import { clamp0, fmtMoney } from "../utils.js";

const CATEGORY_FIELDS = [
  { key: "type", field: "pokemonType", title: "ประเภท", fallback: ["ปกติ", "Shiny"] },
  { key: "rarity", field: "pokemonRarity", title: "ความแรร์", fallback: ["ตำนาน", "ไดแม็ก", "กิกะแม็ก"] },
  { key: "background", field: "pokemonBackground", title: "พื้นหลัง", fallback: ["ไม่มีพื้นหลัง"] },
  { key: "size", field: "pokemonSize", title: "ขนาด", fallback: ["ปกติ", "XXL", "XXS"] },
];

const DEFAULT_CATEGORIES = {
  type: ["ปกติ", "Shiny"],
  rarity: ["ตำนาน", "ไดแม็ก", "กิกะแม็ก"],
  background: ["ไม่มีพื้นหลัง"],
  size: ["ปกติ", "XXL", "XXS"],
};

function identityOf(item) {
  return [item.name, item.pokemonType, item.pokemonRarity, item.pokemonBackground || "ไม่มีพื้นหลัง", item.pokemonSize || ""]
    .map(v => String(v || "").trim().toLowerCase()).join("|");
}

function categoryBadges(item) {
  const values = [
    { key: "type", label: item.pokemonType, background: item.pokemonType === "Shiny" ? "rgba(249, 115, 22, .16)" : "rgba(34, 197, 94, .16)", color: item.pokemonType === "Shiny" ? "#fb923c" : "#4ade80", border: item.pokemonType === "Shiny" ? "rgba(249,115,22,.3)" : "rgba(34,197,94,.3)" },
    { key: "rarity", label: item.pokemonRarity, background: "rgba(59, 130, 246, .16)", color: "#60a5fa", border: "rgba(59,130,246,.3)" },
    { key: "background", label: item.pokemonBackground || "ไม่มีพื้นหลัง", background: "rgba(148, 163, 184, .13)", color: "#cbd5e1", border: "rgba(148,163,184,.25)" },
    { key: "size", label: item.pokemonSize, background: "rgba(168, 85, 247, .14)", color: "#c084fc", border: "rgba(168,85,247,.3)" },
  ];
  return values.filter(tag => Boolean(tag.label));
}

function CategoryBadges({ item, compact = false }) {
  const badges = categoryBadges(item);
  if (!badges.length) return <span style={{ color: "var(--muted)", fontSize: 10 }}>ไม่ระบุคุณสมบัติ</span>;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 4, marginTop: compact ? 3 : 4 }}>
      {badges.map(tag => (
        <span key={tag.key} style={{ display: "inline-flex", alignItems: "center", borderRadius: 999, padding: compact ? "2px 6px" : "3px 7px", fontSize: compact ? 9 : 10, lineHeight: 1.35, fontWeight: 650, whiteSpace: "nowrap", background: tag.background, color: tag.color, border: `1px solid ${tag.border}` }}>
          {tag.label}
        </span>
      ))}
    </div>
  );
}

export default function BulkPriceModal({ data, onClose, onApply, showToast }) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({ type: "", rarity: "", background: "", size: "" });
  const [selected, setSelected] = useState(() => new Set());
  const [adjustMode, setAdjustMode] = useState("percent");
  const [direction, setDirection] = useState("decrease");
  const [value, setValue] = useState("");
  const [confirming, setConfirming] = useState(false);

  const allStock = useMemo(() => {
    const rows = [];
    (data.gameAccounts || []).forEach(account => {
      (account.stock || []).forEach(item => rows.push({
        ...item,
        accountId: account.id,
        accountName: account.name || "ไม่มีชื่อไอดี",
      }));
    });
    return rows;
  }, [data.gameAccounts]);

  // รวมสินค้าชนิดเดียวกันข้ามไอดี แต่แยกตามคุณสมบัติทั้ง 3 หมวด
  const groups = useMemo(() => {
    const map = new Map();
    allStock.forEach(item => {
      // แยกกลุ่มตามคุณสมบัติด้วย ป้องกันสินค้ารหัสเดียวกันแต่คนละรูปแบบถูกรวมเป็นรายการเดียว
      const key = `${item.productCode || "no-code"}|${identityOf(item)}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          productCode: item.productCode || "",
          name: item.name || "(ไม่มีชื่อ Pokémon)",
          pokemonType: item.pokemonType || "",
          pokemonRarity: item.pokemonRarity || "",
          pokemonBackground: item.pokemonBackground || "ไม่มีพื้นหลัง",
          pokemonSize: item.pokemonSize || "",
          items: [],
        });
      }
      map.get(key).items.push(item);
    });
    return Array.from(map.values());
  }, [allStock]);

  const categories = useMemo(() => ({
    type: [...new Set([...(data.pokemonCategories?.type || DEFAULT_CATEGORIES.type), ...groups.map(g => g.pokemonType).filter(Boolean)])],
    rarity: [...new Set([...(data.pokemonCategories?.rarity || DEFAULT_CATEGORIES.rarity), ...groups.map(g => g.pokemonRarity).filter(Boolean)])],
    background: [...new Set([...(data.pokemonCategories?.background || DEFAULT_CATEGORIES.background), ...groups.map(g => g.pokemonBackground).filter(Boolean)])],
    size: [...new Set([...(data.pokemonCategories?.size || DEFAULT_CATEGORIES.size), ...groups.map(g => g.pokemonSize).filter(Boolean)])],
  }), [data.pokemonCategories, groups]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups.filter(group => {
      if (filters.type && group.pokemonType !== filters.type) return false;
      if (filters.rarity && group.pokemonRarity !== filters.rarity) return false;
      if (filters.background && group.pokemonBackground !== filters.background) return false;
      if (filters.size && group.pokemonSize !== filters.size) return false;
      if (!q) return true;
      return group.name.toLowerCase().includes(q)
        || group.productCode.toLowerCase().includes(q)
        || group.items.some(item => item.accountName.toLowerCase().includes(q));
    });
  }, [groups, filters, query]);

  const allFilteredSelected = filteredGroups.length > 0 && filteredGroups.every(group => selected.has(group.key));
  const hasAttributeFilter = Boolean(filters.type || filters.rarity || filters.background || filters.size);
  const activeAttributeFilters = CATEGORY_FIELDS
    .filter(category => filters[category.key])
    .map(category => ({ key: category.key, title: category.title, value: filters[category.key] }));
  const selectedGroups = groups.filter(group => selected.has(group.key));
  const selectedItems = selectedGroups.flatMap(group => group.items);
  const numValue = Number(value) || 0;
  const maxValue = adjustMode === "percent" && direction === "decrease" ? 100 : undefined;
  const validValue = Number.isFinite(Number(value)) && value.trim() !== "" && numValue > 0
    && (maxValue === undefined || numValue <= maxValue);

  function computeNewPrice(price) {
    const oldPrice = Number(price) || 0;
    let nextPrice = oldPrice;
    if (adjustMode === "percent") {
      nextPrice = direction === "decrease"
        ? oldPrice * (1 - numValue / 100)
        : oldPrice * (1 + numValue / 100);
    } else {
      nextPrice = direction === "decrease" ? oldPrice - numValue : oldPrice + numValue;
    }
    return clamp0(Math.round(nextPrice));
  }

  function priceRange(items) {
    const prices = items.map(item => Number(item.price) || 0);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max ? fmtMoney(min) : `${fmtMoney(min)} – ${fmtMoney(max)}`;
  }

  const totalOld = selectedItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const totalNew = selectedItems.reduce((sum, item) => sum + computeNewPrice(item.price), 0);
  const totalDiff = totalNew - totalOld;

  function toggleOne(key) {
    setSelected(previous => {
      const next = new Set(previous);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  function toggleAllFiltered() {
    setSelected(previous => {
      const next = new Set(previous);
      if (allFilteredSelected) filteredGroups.forEach(group => next.delete(group.key));
      else filteredGroups.forEach(group => next.add(group.key));
      return next;
    });
  }

  function clearFilters() {
    setQuery("");
    setFilters({ type: "", rarity: "", background: "", size: "" });
  }

  function handleApply() {
    if (!selectedItems.length || !validValue) return;
    const updates = selectedItems.map(item => ({
      accountId: item.accountId,
      stockItemId: item.id,
      newPrice: computeNewPrice(item.price),
    }));
    onApply(updates);
    showToast?.(`ปรับราคาเรียบร้อย ${updates.length} รายการ`);
    onClose();
  }

  const fieldStyle = { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 };
  const smallLabel = { display: "block", fontSize: 11, color: "var(--muted)", marginBottom: 6 };
  const summaryCard = { background: "var(--surface-2, rgba(255,255,255,.035))", border: "1px solid var(--border)", borderRadius: 12, padding: 12 };

  return (
    <div className="pgs-scroll">
      <div className="pgs-row" style={{ justifyContent: "flex-start", gap: 12, marginBottom: 18 }}>
        <button type="button" className="pgs-btn pgs-btn-outline" onClick={confirming ? () => setConfirming(false) : onClose} style={{ padding: 9 }} aria-label="ย้อนกลับ">
          <ArrowLeft size={16} />
        </button>
        <div style={{ minWidth: 0 }}>
          <h2 className="pgs-display" style={{ margin: 0, fontSize: 22 }}>ปรับราคาสินค้าทั้งหมด</h2>
          <div style={{ color: "var(--muted)", fontSize: 11, marginTop: 3 }}>จัดการราคาสต๊อก Pokémon ทุกไอดีในครั้งเดียว</div>
        </div>
      </div>

      {!confirming ? (
        <>
          <div className="pgs-card" style={{ padding: 12, marginBottom: 12 }}>
            <div className="pgs-row" style={{ gap: 8, marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 700, fontSize: 13 }}><SlidersHorizontal size={15} /> ค้นหาและกรองสินค้า</div>
              <button type="button" className="pgs-btn pgs-btn-outline" onClick={clearFilters} style={{ padding: "5px 8px", fontSize: 11 }}><RotateCcw size={12} /> ล้างตัวกรอง</button>
            </div>
            <div style={{ position: "relative", marginBottom: 12 }}>
              <Search size={15} style={{ position: "absolute", left: 11, top: 12, color: "var(--muted)" }} />
              <input className="pgs-input" style={{ paddingLeft: 34 }} value={query} onChange={event => setQuery(event.target.value)} placeholder="ค้นหาชื่อ Pokémon / รหัสสินค้า / ชื่อไอดี" />
            </div>
            <div style={fieldStyle}>
              {CATEGORY_FIELDS.map(category => (
                <div key={category.key} style={{ minWidth: 0 }}>
                  <label style={smallLabel}>{category.title}</label>
                  <select className="pgs-input" value={filters[category.key]} onChange={event => setFilters(previous => ({ ...previous, [category.key]: event.target.value }))} style={{ width: "100%", minWidth: 0, padding: "9px 7px", fontSize: 12 }}>
                    <option value="">ทั้งหมด</option>
                    {categories[category.key].map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                </div>
              ))}
            </div>
            {hasAttributeFilter && (
              <div style={{ marginTop: 10, padding: "9px 10px", borderRadius: 10, border: "1px solid rgba(139,92,246,.28)", background: "rgba(139,92,246,.07)" }}>
                <div style={{ fontSize: 10, color: "var(--muted)", marginBottom: 6, fontWeight: 650 }}>ชุดคุณสมบัติที่จะใช้กรอง (ต้องตรงกับทุกข้อที่เลือก)</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {activeAttributeFilters.map(filter => (
                    <span key={filter.key} style={{ display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 999, padding: "3px 8px", fontSize: 10, fontWeight: 700, color: "var(--text)", background: "var(--surface-2, rgba(255,255,255,.07))", border: "1px solid var(--border)" }}>
                      {filter.value}
                    </span>
                  ))}
                </div>
                <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 6 }}>ระบบจะเลือกเฉพาะสินค้าที่มีคุณสมบัติตรงกันทุกหมวดที่กำหนด ไม่กระทบชุดคุณสมบัติอื่น</div>
              </div>
            )}
          </div>

          <div className="pgs-row" style={{ alignItems: "center", gap: 8, marginBottom: 8 }}>
            <div style={{ minWidth: 0, fontSize: 11, color: "var(--muted)" }}>
              พบ <b style={{ color: "var(--text)" }}>{filteredGroups.length}</b> ชนิด · เลือกแล้ว <b style={{ color: "var(--text)" }}>{selectedGroups.length}</b> ชนิด / {selectedItems.length} ชิ้น
            </div>
            <button type="button" className="pgs-btn pgs-btn-outline" onClick={toggleAllFiltered} disabled={!filteredGroups.length} style={{ padding: "6px 9px", fontSize: 11, flexShrink: 0 }}>
              {allFilteredSelected ? <CheckSquare size={13} /> : <Square size={13} />}
              {allFilteredSelected ? "ยกเลิกที่เลือก" : hasAttributeFilter ? "เลือกทั้งหมดตามชุดคุณสมบัติ" : "เลือกทั้งหมดตามตัวกรอง"}
            </button>
          </div>

          <div className="pgs-card" style={{ maxHeight: 300, overflowY: "auto", padding: "4px 10px", marginBottom: 16 }}>
            {filteredGroups.length === 0 ? (
              <div style={{ textAlign: "center", padding: 24, color: "var(--muted)", fontSize: 12 }}><Package size={22} style={{ marginBottom: 6, opacity: .6 }} /><div>ไม่พบสินค้าในเงื่อนไขนี้</div></div>
            ) : filteredGroups.map((group, index) => {
              return (
                <label key={group.key} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 2px", borderBottom: index === filteredGroups.length - 1 ? 0 : "1px solid var(--border)", cursor: "pointer" }}>
                  <input type="checkbox" checked={selected.has(group.key)} onChange={() => toggleOne(group.key)} style={{ width: 17, height: 17, flexShrink: 0, accentColor: "var(--primary, #8b5cf6)" }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 650, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{group.name}</div>
                    <CategoryBadges item={group} />
                    <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 4 }}>{group.productCode || "ไม่มีรหัสสินค้า"} · {group.items.length} ชิ้นใน {new Set(group.items.map(item => item.accountId)).size} ไอดี</div>
                  </div>
                  <div className="pgs-mono" style={{ fontSize: 12, flexShrink: 0, textAlign: "right" }}>{priceRange(group.items)}<div style={{ fontSize: 9, color: "var(--muted)", fontFamily: "inherit" }}>บาท</div></div>
                </label>
              );
            })}
          </div>

          <div className="pgs-field">
            <label className="pgs-label">รูปแบบการปรับราคา</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <button type="button" className={`pgs-btn ${adjustMode === "percent" ? "pgs-btn-primary" : "pgs-btn-outline"}`} onClick={() => setAdjustMode("percent")}><Percent size={14} /> เปอร์เซ็นต์ (%)</button>
              <button type="button" className={`pgs-btn ${adjustMode === "amount" ? "pgs-btn-primary" : "pgs-btn-outline"}`} onClick={() => setAdjustMode("amount")}><Banknote size={14} /> จำนวนเงิน (บาท)</button>
            </div>
          </div>

          <div className="pgs-field">
            <label className="pgs-label">ต้องการปรับแบบไหน?</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <button type="button" className={`pgs-btn ${direction === "decrease" ? "pgs-btn-primary" : "pgs-btn-outline"}`} onClick={() => setDirection("decrease")}><TrendingDown size={14} /> ลดราคา</button>
              <button type="button" className={`pgs-btn ${direction === "increase" ? "pgs-btn-primary" : "pgs-btn-outline"}`} onClick={() => setDirection("increase")}><TrendingUp size={14} /> เพิ่มราคา</button>
            </div>
          </div>

          <div className="pgs-field">
            <label className="pgs-label">{adjustMode === "percent" ? "ปรับกี่เปอร์เซ็นต์?" : "ปรับกี่บาทต่อชิ้น?"}</label>
            <input className="pgs-input pgs-mono" type="number" min="0" max={maxValue} step="any" value={value} onChange={event => setValue(event.target.value)} placeholder={adjustMode === "percent" ? "เช่น 10" : "เช่น 50"} />
            {adjustMode === "percent" && direction === "decrease" && <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 5 }}>ลดได้สูงสุด 100% เพื่อไม่ให้ราคาติดลบ</div>}
          </div>

          <div style={{ ...summaryCard, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
            <div><div style={smallLabel}>สินค้าที่เลือก</div><div style={{ fontSize: 19, fontWeight: 750 }} className="pgs-mono">{selectedGroups.length} <span style={{ fontSize: 11, fontWeight: 400, color: "var(--muted)" }}>ชนิด</span></div></div>
            <div><div style={smallLabel}>จำนวนสต๊อกที่จะปรับ</div><div style={{ fontSize: 19, fontWeight: 750 }} className="pgs-mono">{selectedItems.length} <span style={{ fontSize: 11, fontWeight: 400, color: "var(--muted)" }}>ชิ้น</span></div></div>
          </div>

          <button type="button" className="pgs-btn pgs-btn-primary" style={{ width: "100%", justifyContent: "center", padding: 13 }} disabled={!selectedItems.length || !validValue} onClick={() => setConfirming(true)}>
            ดูตัวอย่างราคาใหม่ <ChevronRight size={15} />
          </button>
          {selectedItems.length > 0 && !validValue && <div style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--muted)", fontSize: 10, marginTop: 7 }}><AlertCircle size={12} /> กรุณาระบุจำนวนที่มากกว่า 0{maxValue !== undefined ? " และไม่เกิน 100%" : ""}</div>}
        </>
      ) : (
        <>
          <div style={{ ...summaryCard, marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 700, fontSize: 13, marginBottom: 10 }}><Wallet size={15} /> สรุปการปรับราคา</div>
            <div className="pgs-row" style={{ fontSize: 12, marginBottom: 7 }}><span style={{ color: "var(--muted)" }}>รายการที่ปรับ</span><b>{selectedGroups.length} ชนิด / {selectedItems.length} ชิ้น</b></div>
            <div className="pgs-row" style={{ fontSize: 12, marginBottom: 7 }}><span style={{ color: "var(--muted)" }}>วิธีปรับ</span><b>{direction === "decrease" ? "ลดราคา" : "เพิ่มราคา"} {value}{adjustMode === "percent" ? "%" : " บาท/ชิ้น"}</b></div>
            <div className="pgs-row" style={{ fontSize: 12, marginBottom: 7 }}><span style={{ color: "var(--muted)" }}>รวมราคาเดิม</span><b className="pgs-mono">{fmtMoney(totalOld)} บาท</b></div>
            <div className="pgs-row" style={{ fontSize: 12, marginBottom: 7 }}><span style={{ color: "var(--muted)" }}>รวมราคาใหม่</span><b className="pgs-mono" style={{ fontSize: 15 }}>{fmtMoney(totalNew)} บาท</b></div>
            <div className="pgs-row" style={{ fontSize: 12, borderTop: "1px solid var(--border)", paddingTop: 8, marginTop: 8 }}><span style={{ color: "var(--muted)" }}>ผลต่าง</span><b className="pgs-mono" style={{ color: totalDiff < 0 ? "var(--red, #FF5470)" : totalDiff > 0 ? "var(--green, #33C481)" : "var(--text)" }}>{totalDiff > 0 ? "+" : ""}{fmtMoney(totalDiff)} บาท</b></div>
          </div>

          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 7 }}>ตรวจสอบราคาแยกตามรายการ</div>
          <div className="pgs-card" style={{ maxHeight: 340, overflowY: "auto", padding: "4px 10px", marginBottom: 14 }}>
            {selectedItems.map((item, index) => {
              const newPrice = computeNewPrice(item.price);
              return (
                <div key={`${item.accountId}-${item.id}`} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: index === selectedItems.length - 1 ? 0 : "1px solid var(--border)" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 650, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name || "(ไม่มีชื่อ Pokémon)"}</div>
                    <CategoryBadges item={item} compact />
                    <div style={{ fontSize: 10, color: "var(--muted)" }}>{item.accountName}</div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div className="pgs-mono" style={{ fontSize: 10, color: "var(--muted)", textDecoration: "line-through" }}>{fmtMoney(item.price || 0)}</div>
                    <div className="pgs-mono" style={{ fontSize: 14, fontWeight: 750, color: direction === "decrease" ? "var(--red, #FF5470)" : "var(--green, #33C481)" }}>{fmtMoney(newPrice)}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <button type="button" className="pgs-btn pgs-btn-primary" style={{ width: "100%", justifyContent: "center", padding: 13, marginBottom: 8 }} onClick={handleApply}><Check size={15} /> ยืนยันปรับราคา {selectedItems.length} รายการ</button>
          <button type="button" className="pgs-btn pgs-btn-outline" style={{ width: "100%", justifyContent: "center" }} onClick={() => setConfirming(false)}>กลับไปแก้ไข</button>
          <div style={{ fontSize: 10, color: "var(--muted)", textAlign: "center", marginTop: 9 }}>ระบบจะปรับเฉพาะราคาขายในสต๊อกที่เลือกเท่านั้น</div>
        </>
      )}
    </div>
  );
}
