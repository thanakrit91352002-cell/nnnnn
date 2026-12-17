import { useState } from "react";
import { Plus, Pencil, Check, X, Trash2 } from "lucide-react";
import { isVariantInUse, genVariantKey } from "../utils.js";
import SubHeader from "./SubHeader.jsx";

export default function PokemonVariantsTab({ data, setData, showToast, back }) {
  const [newVariantLabel, setNewVariantLabel] = useState("");
  const [newVariantEmoji, setNewVariantEmoji] = useState("");
  const [editingVariantKey, setEditingVariantKey] = useState(null);
  const [editVariantLabel, setEditVariantLabel] = useState("");
  const [editVariantEmoji, setEditVariantEmoji] = useState("");

  function addVariant() {
    const label = newVariantLabel.trim();
    if (!label) { showToast?.("กรุณากรอกชื่อประเภทก่อน"); return; }
    const key = genVariantKey(label, (data.pokemonVariants || []).map(v => v.key));
    setData(d => ({ ...d, pokemonVariants: [...(d.pokemonVariants || []), { key, label, emoji: newVariantEmoji.trim() || "⭐" }] }));
    setNewVariantLabel(""); setNewVariantEmoji("");
    showToast?.("เพิ่มประเภท Pokémon แล้ว");
  }
  function startEditVariant(v) {
    setEditingVariantKey(v.key); setEditVariantLabel(v.label); setEditVariantEmoji(v.emoji);
  }
  function saveEditVariant() {
    const label = editVariantLabel.trim();
    if (!label) { showToast?.("กรุณากรอกชื่อประเภทก่อน"); return; }
    setData(d => ({ ...d, pokemonVariants: (d.pokemonVariants || []).map(v => v.key === editingVariantKey ? { ...v, label, emoji: editVariantEmoji.trim() || v.emoji } : v) }));
    setEditingVariantKey(null); showToast?.("แก้ไขประเภทแล้ว");
  }
  function removeVariant(v) {
    if (v.key === "normal") { showToast?.('ลบประเภท "ปกติ" ไม่ได้ เพราะเป็นค่าเริ่มต้นของระบบ'); return; }
    if (isVariantInUse(data, v.key)) { showToast?.("ลบไม่ได้ — ยังมี Pokémon ที่ใช้ประเภทนี้อยู่ในออเดอร์หรือสต๊อก"); return; }
    setData(d => ({ ...d, pokemonVariants: (d.pokemonVariants || []).filter(x => x.key !== v.key) }));
    showToast?.("ลบประเภทแล้ว");
  }

  return (
    <div>
      <SubHeader title="ประเภท Pokémon" back={back} />
      <div className="pgs-card" style={{ marginBottom: 8 }}>
        <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 10 }}>
          ใช้ตอนเลือกชนิด Pokémon ในออเดอร์และสต๊อก (ปกติ, Shiny, Shadow ฯลฯ) — ลบไม่ได้ถ้ายังมี Pokémon ที่ใช้ประเภทนั้นอยู่
        </div>
        {(data.pokemonVariants || []).map(v => (
          <div key={v.key} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            {editingVariantKey === v.key ? (
              <>
                <input className="pgs-input" style={{ width: 48, textAlign: "center", padding: "8px 4px" }} value={editVariantEmoji} onChange={e => setEditVariantEmoji(e.target.value)} />
                <input className="pgs-input" style={{ flex: 1 }} value={editVariantLabel} onChange={e => setEditVariantLabel(e.target.value)} />
                <button className="pgs-iconbtn" onClick={saveEditVariant}><Check size={14} /></button>
                <button className="pgs-iconbtn" onClick={() => setEditingVariantKey(null)}><X size={14} /></button>
              </>
            ) : (
              <>
                <span style={{ flex: 1, fontSize: 13 }}>{v.emoji} {v.label}{v.key === "normal" && <span style={{ color: "var(--muted)", fontSize: 10 }}> (ค่าเริ่มต้น)</span>}</span>
                <button className="pgs-iconbtn" onClick={() => startEditVariant(v)}><Pencil size={13} /></button>
                <button className="pgs-iconbtn" onClick={() => removeVariant(v)}><Trash2 size={13} /></button>
              </>
            )}
          </div>
        ))}
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <input className="pgs-input" style={{ width: 48, textAlign: "center", padding: "8px 4px" }} placeholder="🐾" value={newVariantEmoji} onChange={e => setNewVariantEmoji(e.target.value)} />
          <input className="pgs-input" style={{ flex: 1 }} placeholder="เพิ่มประเภทใหม่ เช่น Costume" value={newVariantLabel} onChange={e => setNewVariantLabel(e.target.value)} />
          <button className="pgs-btn pgs-btn-primary" style={{ padding: "8px 12px" }} onClick={addVariant}><Plus size={14} /></button>
        </div>
      </div>
    </div>
  );
}
