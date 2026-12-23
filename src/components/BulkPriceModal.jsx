import { useMemo, useState } from "react";
import { ArrowLeft, Check, Filter, Package, Save, Search, X } from "lucide-react";
import { fmtMoney, clamp0 } from "../utils.js";

const FIELDS = [
  { key: "pokemonType", category: "type", title: "1. ประเภท" },
  { key: "pokemonRarity", category: "rarity", title: "2. ความแรร์" },
  { key: "pokemonBackground", category: "background", title: "3. พื้นหลัง" },
  { key: "pokemonSize", category: "size", title: "4. ขนาด" },
];
const DEFAULTS = {
  type: ["ปกติ", "Shiny"],
  rarity: ["ตำนาน", "ไดแม็ก", "กิกะแม็ก"],
  background: ["ไม่มีพื้นหลัง"],
  size: ["ปกติ", "XXL", "XXS"],
};

export default function BulkPriceModal({ data, onClose, onApply, showToast }) {
  const [filters, setFilters] = useState({ pokemonType: "", pokemonRarity: "", pokemonBackground: "", pokemonSize: "" });
  const [selectedNames, setSelectedNames] = useState([]);
  const [nameQuery, setNameQuery] = useState("");
  const [nameListOpen, setNameListOpen] = useState(false);
  const [newPrice, setNewPrice] = useState("");
  const categories = { ...DEFAULTS, ...(data.pokemonCategories || {}) };

  const allNames = useMemo(() => [...new Set((data.gameAccounts || []).flatMap(account =>
    (account.stock || []).map(item => (item.name || "").trim()).filter(Boolean)
  ))].sort((a, b) => a.localeCompare(b, "th")), [data.gameAccounts]);
  const filteredNames = useMemo(() => {
    const q = nameQuery.trim().toLocaleLowerCase();
    return allNames.filter(name => !selectedNames.includes(name) && (!q || name.toLocaleLowerCase().includes(q))).slice(0, 80);
  }, [allNames, nameQuery, selectedNames]);

  const matched = useMemo(() => {
    const result = [];
    (data.gameAccounts || []).forEach(account => (account.stock || []).forEach(item => {
      const name = (item.name || "").trim();
      const matchesName = selectedNames.length === 0 || selectedNames.includes(name);
      const matchesFilters = FIELDS.every(({ key }) => !filters[key] ||
        (item[key] || (key === "pokemonBackground" ? "ไม่มีพื้นหลัง" : "")) === filters[key]);
      if (matchesName && matchesFilters) result.push({
        accountId: account.id,
        stockItemId: item.id,
        price: Number(item.catalogPrice ?? item.price) || 0,
      });
    }));
    return result;
  }, [data.gameAccounts, filters, selectedNames]);

  const valid = newPrice.trim() !== "" && Number.isFinite(Number(newPrice)) && Number(newPrice) >= 0;
  const currentPrices = [...new Set(matched.map(item => item.price))];
  const filterSummary = FIELDS.filter(({ key }) => filters[key]).map(({ title, key }) => `${title.replace(/^\d+\. /, "")}: ${filters[key]}`);

  function toggleName(name) {
    setSelectedNames(current => current.includes(name) ? current.filter(value => value !== name) : [...current, name]);
    setNameQuery("");
    setNameListOpen(false);
  }

  function apply() {
    if (!valid || matched.length === 0) return;
    onApply(matched.map(item => ({ accountId: item.accountId, stockItemId: item.stockItemId, newPrice: clamp0(Number(newPrice)) })));
    showToast?.(`ปรับราคาสำเร็จ ${matched.length} ชิ้น เป็น ${fmtMoney(Number(newPrice))} บาท`);
    onClose();
  }

  return <div className="pgs-scroll">
    <div className="pgs-row" style={{ justifyContent: "flex-start", gap: 12, marginBottom: 18 }}>
      <button type="button" className="pgs-btn pgs-btn-outline" onClick={onClose} style={{ padding: 9 }} aria-label="ย้อนกลับ"><ArrowLeft size={16}/></button>
      <div><h2 className="pgs-display" style={{ margin: 0, fontSize: 22 }}>ปรับราคาสินค้า</h2><div style={{ color: "var(--muted)", fontSize: 11, marginTop: 3 }}>เลือกชื่อ Pokémon และหมวดหมู่เพื่อปรับราคาพร้อมกัน</div></div>
    </div>

    <div className="pgs-card" style={{ padding: 14, marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 700, marginBottom: 12 }}><Search size={15}/> เลือกชื่อ Pokémon (เลือกได้หลายชื่อ)</div>
      <div style={{ position: "relative" }}>
        <input className="pgs-input" value={nameQuery} onFocus={() => setNameListOpen(true)} onChange={e => { setNameQuery(e.target.value); setNameListOpen(true); }} placeholder="พิมพ์ค้นหาชื่อ เช่น พิคาจู หรือ คิวเรม" />
        {nameListOpen && <div className="pgs-card" style={{ position: "absolute", top: "calc(100% + 3px)", left: 0, right: 0, zIndex: 40, maxHeight: 190, overflowY: "auto", padding: 5 }}>
          {filteredNames.length ? filteredNames.map(name => <button key={name} type="button" onMouseDown={e => e.preventDefault()} onClick={() => toggleName(name)} style={{ width: "100%", border: 0, borderRadius: 7, padding: "9px 10px", display: "flex", alignItems: "center", gap: 8, textAlign: "left", background: "transparent", color: "var(--text)", cursor: "pointer" }}><span style={{ flex: 1 }}>{name}</span><Check size={14} color="var(--primary)"/></button>) : <div style={{ padding: 10, color: "var(--muted)", fontSize: 12, textAlign: "center" }}>ไม่พบชื่อ Pokémon</div>}
        </div>}
      </div>
      {selectedNames.length > 0 ? <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 9 }}>{selectedNames.map(name => <span key={name} className="pgs-chip active" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>{name}<button type="button" aria-label={`นำ ${name} ออก`} onClick={() => setSelectedNames(current => current.filter(value => value !== name))} style={{ border: 0, padding: 0, background: "transparent", color: "inherit", display: "inline-flex", cursor: "pointer" }}><X size={12}/></button></span>)}<button type="button" className="pgs-btn pgs-btn-outline" style={{ padding: "4px 8px", fontSize: 10 }} onClick={() => setSelectedNames([])}>ล้างชื่อ</button></div> : <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 7 }}>ไม่ได้เลือกชื่อ = ใช้กับ Pokémon ทุกชื่อที่ตรงกับหมวดหมู่</div>}
      <button type="button" onClick={() => setNameListOpen(open => !open)} style={{ marginTop: 7, padding: 0, border: 0, background: "transparent", color: "var(--primary)", fontSize: 11, cursor: "pointer" }}>{nameListOpen ? "ซ่อนรายชื่อ" : `ดูรายชื่อทั้งหมด (${allNames.length})`}</button>
    </div>

    <div className="pgs-card" style={{ padding: 14, marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 700, marginBottom: 14 }}><Filter size={15}/> เลือกหมวดหมู่สินค้า</div>
      {FIELDS.map(({ key, category, title }) => <section key={key} style={{ marginBottom: 15 }}>
        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>{title}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
          <button type="button" className={`pgs-chip${filters[key] === "" ? " active" : ""}`} onClick={() => setFilters(current => ({ ...current, [key]: "" }))}>ทั้งหมด</button>
          {(categories[category] || []).map(option => <button key={option} type="button" className={`pgs-chip${filters[key] === option ? " active" : ""}`} onClick={() => setFilters(current => ({ ...current, [key]: current[key] === option ? "" : option }))}>{option}</button>)}
        </div>
      </section>)}
      <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, fontSize: 11, color: "var(--muted)" }}>
        {filterSummary.length ? `เงื่อนไขหมวดหมู่: ${filterSummary.join(" + ")}` : "ยังไม่ได้เลือกหมวดหมู่ ระบบจะไม่กรองตามหมวดหมู่"}
      </div>
    </div>

    <div className="pgs-card" style={{ padding: 14, marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}><Package size={17}/><strong style={{ fontSize: 13 }}>สินค้าที่ตรงเงื่อนไข</strong><span style={{ marginLeft: "auto", fontSize: 18, fontWeight: 800, color: "var(--primary)" }}>{matched.length} ชิ้น</span></div>
      <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 12 }}>ราคาปัจจุบัน: {currentPrices.length === 0 ? "-" : currentPrices.length === 1 ? `${fmtMoney(currentPrices[0])} บาท` : `${currentPrices.slice(0, 5).map(fmtMoney).join(" / ")}${currentPrices.length > 5 ? " ..." : ""} บาท (หลายราคา)`}</div>
      <label className="pgs-label">กำหนดราคาใหม่ (บาท)</label>
      <input className="pgs-input pgs-mono" type="number" min="0" step="1" value={newPrice} onChange={e => setNewPrice(e.target.value)} placeholder="กรอกราคาที่ต้องการ เช่น 100" />
    </div>

    <button type="button" className="pgs-btn pgs-btn-primary" style={{ width: "100%", justifyContent: "center", padding: 13 }} disabled={!valid || matched.length === 0} onClick={apply}><Save size={15}/> กำหนดราคาใหม่ให้ {matched.length} ชิ้น</button>
    <div style={{ fontSize: 10, color: "var(--muted)", textAlign: "center", marginTop: 8 }}>ระบบจะปรับเฉพาะสินค้าที่ตรงกับชื่อ Pokémon และทุกหมวดหมู่ที่เลือก · ช่องที่เลือกทั้งหมดจะไม่ใช้กรองสินค้า</div>
  </div>;
}
