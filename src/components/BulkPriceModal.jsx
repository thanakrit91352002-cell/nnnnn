import { useMemo, useState } from "react";
import { Search, ArrowLeft, Check, Package, Save } from "lucide-react";
import { fmtMoney, clamp0 } from "../utils.js";

function attrs(item) {
  return [item.pokemonType, item.pokemonRarity, item.pokemonBackground && item.pokemonBackground !== "ไม่มีพื้นหลัง" ? item.pokemonBackground : "", item.pokemonSize].filter(Boolean).join(" · ");
}

export default function BulkPriceModal({ data, onClose, onApply, showToast }) {
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const groups = useMemo(() => {
    const map = new Map();
    (data.gameAccounts || []).forEach(account => (account.stock || []).forEach(item => {
      const key = `${item.productCode || item.name}|${item.name}|${attrs(item)}`;
      if (!map.has(key)) map.set(key, { key, name: item.name || "ไม่มีชื่อสินค้า", code: item.productCode || "", variant: attrs(item), items: [] });
      map.get(key).items.push({ ...item, accountId: account.id, accountName: account.name || "ไม่มีชื่อไอดี" });
    }));
    return [...map.values()].sort((a,b) => a.name.localeCompare(b.name, "th"));
  }, [data.gameAccounts]);
  const filtered = groups.filter(g => `${g.name} ${g.code} ${g.variant}`.toLowerCase().includes(query.trim().toLowerCase()));
  const selected = groups.find(g => g.key === selectedKey);
  const currentPrices = selected ? [...new Set(selected.items.map(i => Number(i.catalogPrice ?? i.price) || 0))] : [];
  const valid = newPrice.trim() !== "" && Number.isFinite(Number(newPrice)) && Number(newPrice) >= 0;

  function apply() {
    if (!selected || !valid) return;
    onApply(selected.items.map(item => ({ accountId: item.accountId, stockItemId: item.id, newPrice: clamp0(Number(newPrice)) })));
    showToast?.(`บันทึกราคาหน้าแคตตาล็อกแล้ว ${selected.items.length} ชิ้น`);
    onClose();
  }

  return <div className="pgs-scroll">
    <div className="pgs-row" style={{ justifyContent: "flex-start", gap: 12, marginBottom: 18 }}>
      <button type="button" className="pgs-btn pgs-btn-outline" onClick={onClose} style={{ padding: 9 }} aria-label="ย้อนกลับ"><ArrowLeft size={16}/></button>
      <div><h2 className="pgs-display" style={{ margin: 0, fontSize: 22 }}>ปรับราคาสินค้า</h2><div style={{ color: "var(--muted)", fontSize: 11, marginTop: 3 }}>เลือกสินค้า 1 รายการ แล้วกำหนดราคาใหม่</div></div>
    </div>
    <div className="pgs-field">
      <label className="pgs-label">ค้นหาสินค้า</label>
      <div style={{ position: "relative" }}><Search size={15} style={{ position: "absolute", left: 11, top: 12, color: "var(--muted)" }}/><input className="pgs-input" style={{ paddingLeft: 34 }} value={query} onChange={e => setQuery(e.target.value)} placeholder="ชื่อ Pokémon หรือรหัสสินค้า"/></div>
    </div>
    <div className="pgs-card" style={{ maxHeight: 330, overflowY: "auto", padding: "4px 12px", marginBottom: 16 }}>
      {!filtered.length ? <div style={{ padding: 24, textAlign: "center", color: "var(--muted)" }}><Package size={22}/><div>ไม่พบสินค้า</div></div> : filtered.map((g,i) => <button key={g.key} type="button" onClick={() => { setSelectedKey(g.key); setNewPrice(""); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, textAlign: "left", padding: "12px 2px", border: 0, borderBottom: i === filtered.length-1 ? 0 : "1px solid var(--border)", background: selectedKey === g.key ? "var(--surface-2, rgba(139,92,246,.10))" : "transparent", color: "var(--text)", cursor: "pointer", borderRadius: 8 }}>
        <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: "block", fontSize: 13, fontWeight: 700 }}>{g.name}</span><span style={{ display: "block", fontSize: 10, color: "var(--muted)", marginTop: 3 }}>{g.variant || "ไม่ระบุคุณสมบัติ"} · {g.code || "ไม่มีรหัส"} · {g.items.length} ชิ้น</span></span>
        <span style={{ fontSize: 12, color: selectedKey === g.key ? "var(--primary)" : "var(--muted)" }}>{selectedKey === g.key ? "✓ เลือกแล้ว" : "เลือก"}</span>
      </button>)}
    </div>
    {selected && <>
      <div className="pgs-card" style={{ padding: 14, marginBottom: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 5 }}>สินค้าที่เลือก: {selected.name}</div>
        <div style={{ color: "var(--muted)", fontSize: 11, marginBottom: 12 }}>จะปรับราคาสินค้าชนิดนี้ทุกไอดีที่มีอยู่ ({selected.items.length} ชิ้น)</div>
        <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 6 }}>ราคาหน้าแคตตาล็อกปัจจุบัน</div>
        <div style={{ fontSize: 13, fontWeight: 650, marginBottom: 14 }}>{currentPrices.length === 1 ? `${fmtMoney(currentPrices[0])} บาท` : `${currentPrices.map(fmtMoney).join(" / ")} บาท`}</div>
        <label className="pgs-label">กำหนดราคาใหม่ (บาท)</label>
        <input className="pgs-input pgs-mono" type="number" min="0" step="1" value={newPrice} onChange={e => setNewPrice(e.target.value)} placeholder="กรอกราคาที่ต้องการ" autoFocus/>
      </div>
      <button type="button" className="pgs-btn pgs-btn-primary" style={{ width: "100%", justifyContent: "center", padding: 13 }} disabled={!valid} onClick={apply}><Save size={15}/> บันทึกราคาใหม่</button>
      <div style={{ fontSize: 10, color: "var(--muted)", textAlign: "center", marginTop: 8 }}>ราคานี้ใช้แสดงบนหน้าแคตตาล็อกสินค้าเท่านั้น ไม่เปลี่ยนราคาขายภายในระบบ</div>
    </>}
  </div>;
}
