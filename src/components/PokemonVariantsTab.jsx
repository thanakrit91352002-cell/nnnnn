import { useState } from "react";
import { Plus, Pencil, Check, X, Trash2 } from "lucide-react";
import SubHeader from "./SubHeader.jsx";

const DEFAULTS = { type: ["ปกติ", "Shiny"], rarity: ["ตำนาน", "ไดแม็ก", "กิกะแม็ก"], background: ["ไม่มีพื้นหลัง"], size: ["ปกติ", "XXL", "XXS"] };
const TITLES = { type: "1. ประเภท Pokémon", rarity: "2. ความแรร์", background: "3. พื้นหลัง", size: "4. ขนาด" };

export default function PokemonVariantsTab({ data, setData, showToast, back }) {
  const [drafts, setDrafts] = useState({ rarity: "", background: "", size: "" });
  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState("");
  const categories = { ...DEFAULTS, ...(data.pokemonCategories || {}) };
  const update = (kind, list) => setData(d => ({ ...d, pokemonCategories: { ...DEFAULTS, ...(d.pokemonCategories || {}), [kind]: list } }));
  const used = (kind, label) => (data.gameAccounts || []).some(a => (a.stock || []).some(s => s[{ type: "pokemonType", rarity: "pokemonRarity", background: "pokemonBackground", size: "pokemonSize" }[kind]] === label))
    || (data.orders || []).some(o => !o.cancelled && o[{ type: "pokemonType", rarity: "pokemonRarity", background: "pokemonBackground", size: "pokemonSize" }[kind]] === label);
  function add(kind) {
    const label = (drafts[kind] || "").trim();
    if (!label) return showToast?.("กรุณากรอกชื่อก่อน");
    if (categories[kind].some(x => x.toLowerCase() === label.toLowerCase())) return showToast?.("มีชื่อนี้อยู่แล้ว");
    update(kind, [...categories[kind], label]); setDrafts(d => ({ ...d, [kind]: "" })); showToast?.("เพิ่มตัวเลือกแล้ว");
  }
  function saveEdit(kind, oldLabel) {
    const label = editValue.trim();
    if (!label) return showToast?.("กรุณากรอกชื่อก่อน");
    update(kind, categories[kind].map(x => x === oldLabel ? label : x));
    const field = { type: "pokemonType", rarity: "pokemonRarity", background: "pokemonBackground", size: "pokemonSize" }[kind];
    setData(d => ({ ...d, gameAccounts: (d.gameAccounts || []).map(a => ({ ...a, stock: (a.stock || []).map(s => s[field] === oldLabel ? { ...s, [field]: label } : s) })), orders: (d.orders || []).map(o => o[field] === oldLabel ? { ...o, [field]: label } : o) }));
    setEditing(null); showToast?.("แก้ไขชื่อแล้ว");
  }
  function remove(kind, label) {
    if (used(kind, label)) return showToast?.("ชื่อนี้ถูกใช้งานอยู่ จึงลบไม่ได้");
    update(kind, categories[kind].filter(x => x !== label)); showToast?.("ลบตัวเลือกแล้ว");
  }
  return <div>
    <SubHeader title="ประเภท Pokémon" back={back} />
    <div className="pgs-card" style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 10 }}>กำหนดตัวเลือกสำหรับสินค้า Pokémon โดยแต่ละหมวดเลือกได้เพียง 1 อย่าง และสามารถเว้นหมวดที่ไม่เกี่ยวข้องได้</div>
      {(["type", "rarity", "background", "size"]).map(kind => <section key={kind} style={{ marginBottom: 18 }}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 9 }}>{TITLES[kind]}</div>
        {categories[kind].map(label => <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
          {editing?.kind === kind && editing.label === label ? <>
            <input className="pgs-input" style={{ flex: 1 }} value={editValue} onChange={e => setEditValue(e.target.value)} />
            <button className="pgs-iconbtn" onClick={() => saveEdit(kind, label)}><Check size={14}/></button>
            <button className="pgs-iconbtn" onClick={() => setEditing(null)}><X size={14}/></button>
          </> : <>
            <span style={{ flex: 1, fontSize: 13 }}>{label}{kind === "background" && label === "ไม่มีพื้นหลัง" ? <span style={{ color: "var(--muted)", fontSize: 10 }}> (ค่าเริ่มต้น)</span> : null}</span>
            {kind !== "type" && kind !== "size" && <>
              <button className="pgs-iconbtn" onClick={() => { setEditing({ kind, label }); setEditValue(label); }}><Pencil size={13}/></button>
              <button className="pgs-iconbtn" onClick={() => remove(kind, label)} disabled={kind === "background" && label === "ไม่มีพื้นหลัง"}><Trash2 size={13}/></button>
            </>}
          </>}
        </div>)}
        {kind !== "type" && kind !== "size" && <div style={{ display: "flex", gap: 8, marginTop: 5 }}>
          <input className="pgs-input" style={{ flex: 1 }} placeholder={kind === "rarity" ? "เพิ่มความแรร์ เช่น เมก้า" : "เพิ่มพื้นหลัง เช่น BG โกเฟสต์"} value={drafts[kind]} onChange={e => setDrafts(d => ({ ...d, [kind]: e.target.value }))} onKeyDown={e => e.key === "Enter" && add(kind)} />
          <button className="pgs-btn pgs-btn-primary" style={{ padding: "8px 12px" }} onClick={() => add(kind)}><Plus size={14}/></button>
        </div>}
      </section>)}
    </div>
  </div>;
}
