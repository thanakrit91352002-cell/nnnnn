import { useState, useMemo } from "react";
import {
  Trash2,
  Star,
} from "lucide-react";
import { genId, clamp0, uniquePokemonNames, variantLabel, findMatchingStock, lookupProductCode, STOCK_PHOTO_SIZE_CHOICES, parseVariantLabel, composeVariantLabel, variantEmojiFor, findVariantByLabel, defaultVariantFields } from "../utils.js";
import Modal from "./Modal.jsx";
import VariantChips from "./VariantChips.jsx";
import VariantBuilder from "./VariantBuilder.jsx";
import ProofImagePicker from "./ProofImagePicker.jsx";
import StockMovementHistory from "./StockMovementHistory.jsx";

export default function StockModal({ mode, item, data, onClose, onSave, onDelete, isFeatured, onToggleFeatured, onEnsureVariant }) {
  const [form, setForm] = useState(item || { id: genId(), name: "", variants: ["normal"], quantity: 1, lowStockThreshold: 2, photoDataUrl: "", price: 0 });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [dismissedKey, setDismissedKey] = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const pokemonNames = uniquePokemonNames(data);

  // ประเภท: ใช้ฟอร์มเลือกแบบเปิดทีละขั้น (ประกอบชื่อจากช่อง) เป็นค่าเริ่มต้น — ถ้าประเภทเดิมของรายการนี้
  // อ่านชื่อไม่ออก (เช่น "Mega") จะเริ่มที่โหมดเลือกจากรายการเดิมแทน เพื่อไม่ทำให้ประเภทเดิมหาย
  const initialFields = parseVariantLabel(variantLabel(data, (item?.variants && item.variants[0]) || "normal"));
  const [vf, setVf] = useState(initialFields || defaultVariantFields());
  const [useList, setUseList] = useState(!initialFields);
  const builtLabel = composeVariantLabel(vf);
  const resolvedVariant = findVariantByLabel(data.pokemonVariants, builtLabel);
  const levelIncomplete = !useList && vf.level && !vf.levelNo;
  function switchToList() {
    if (resolvedVariant) set("variants", [resolvedVariant.key]);
    setUseList(true);
  }
  function switchToBuilder() {
    const p = parseVariantLabel(variantLabel(data, form.variants?.[0] || "normal"));
    setVf(p || defaultVariantFields());
    setUseList(false);
  }

  // รหัสสินค้า (เช่น A014) — ผูกกับ "ชื่อ+ประเภท" ไม่ใช่ไอดีนี้โดยเฉพาะ ถ้าแก้ไขของเดิมอยู่แล้วก็ใช้รหัสเดิม
  // ที่ติดมากับ item, ถ้าเป็นการเพิ่มใหม่จะพรีวิวว่าชื่อ+ประเภทนี้เคยมีรหัสจากไอดีอื่นหรือยัง (ยังไม่สร้างจริง
  // จนกว่าจะกดบันทึก — รหัสจริงถูกสร้าง/ผูกใน saveStock() ที่ App.jsx)
  // (ถ้าเป็นประเภทใหม่ที่ยังไม่ถูกสร้าง variantKey จะว่าง — ไม่พรีวิวรหัส เพื่อไม่ให้ไปชนรหัสของ "ปกติ")
  const variantKey = useList ? form.variants?.[0] : resolvedVariant?.key;
  const productCodePreview = item?.productCode || (variantKey ? lookupProductCode(data, form.name, variantKey) : "");

  // ชื่อ+ประเภทเดียวกันแต่คนละไอดี มักใช้รูปสินค้าเดียวกัน — เจอของเดิมที่มีรูปอยู่แล้ว
  // ก็เสนอให้กดใช้รูปนั้นซ้ำได้เลย ไม่ต้องอัป/ครอปใหม่ทุกครั้ง
  const matchKey = `${(form.name || "").trim().toLowerCase()}|${variantKey || ""}`;
  const match = useMemo(
    () => findMatchingStock(data, form.name, variantKey, form.id),
    [data, form.name, variantKey, form.id]
  );
  const showSuggestion = match && !form.photoDataUrl && dismissedKey !== matchKey;

  function handleSave() {
    if (!form.name || levelIncomplete) return;
    let key;
    if (useList) key = (form.variants && form.variants[0]) || "normal";
    else key = resolvedVariant ? resolvedVariant.key : onEnsureVariant(builtLabel, variantEmojiFor(vf));
    onSave({ ...form, variants: [key], quantity: clamp0(form.quantity), lowStockThreshold: clamp0(form.lowStockThreshold), price: clamp0(form.price) });
  }

  function useExistingPhoto() {
    setForm(f => ({
      ...f,
      photoDataUrl: match.photoDataUrl,
      photoDriveFileId: match.photoDriveFileId || null,
      price: f.price ? f.price : (match.price || f.price),
    }));
    setDismissedKey(matchKey);
  }

  return (
    <Modal title={mode === "add" ? "เพิ่มสต๊อก Pokémon" : "แก้ไขสต๊อก"} onClose={onClose}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, fontSize: 12, color: "var(--muted)" }}>
        <span>รหัสสินค้า:</span>
        {productCodePreview ? (
          <span className="pgs-badge pgs-mono" style={{ background: "rgba(255,203,5,0.15)", color: "var(--yellow)", fontSize: 12, fontWeight: 700 }}>{productCodePreview}</span>
        ) : (
          <span>จะสร้างให้อัตโนมัติหลังบันทึก</span>
        )}
      </div>
      <div className="pgs-field">
        <label className="pgs-label">รูปสินค้า (ไม่บังคับ — ไว้ให้ลูกค้าดูสินค้าในอนาคต)</label>
        {showSuggestion && (
          <div style={{ display: "flex", gap: 10, alignItems: "center", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", marginBottom: 8 }}>
            <img src={match.photoDataUrl} alt="" style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover", flexShrink: 0, border: "1px solid var(--border)" }} />
            <div style={{ flex: 1, fontSize: 12, color: "var(--muted)", lineHeight: 1.4 }}>
              เคยอัปรูป {form.name} ({variantLabel(data, variantKey)}) ไว้ในไอดีอื่นแล้ว — ใช้รูปเดิมได้เลย ไม่ต้องอัปใหม่
            </div>
            <button type="button" className="pgs-btn pgs-btn-primary" style={{ flexShrink: 0, padding: "6px 10px", fontSize: 12 }} onClick={useExistingPhoto}>ใช้รูปเดิม</button>
          </div>
        )}
        <ProofImagePicker
          value={form.photoDataUrl}
          onChange={(v) => setForm(f => ({ ...f, photoDataUrl: v, photoDriveFileId: null }))}
          alt={form.name || "รูปสินค้า"}
          addLabel="แนบรูปสินค้า"
          sizeChoices={STOCK_PHOTO_SIZE_CHOICES}
          useCropModal
        />
      </div>
      <div className="pgs-field">
        <label className="pgs-label">ชื่อ Pokémon</label>
        <input className="pgs-input" list="pgs-pokemon-names" value={form.name} onChange={e => set("name", e.target.value)} placeholder="เช่น Rayquaza" />
        <datalist id="pgs-pokemon-names">
          {pokemonNames.map(n => <option key={n} value={n} />)}
        </datalist>
      </div>
      <div className="pgs-field">
        <label className="pgs-label">ประเภท (เลือกได้ 1 ชนิดต่อรายการ)</label>
        {useList ? (
          <>
            <VariantChips value={form.variants} onChange={(v) => set("variants", v)} variants={data.pokemonVariants} multi={false} />
            <button type="button" className="pgs-btn pgs-btn-outline" style={{ marginTop: 8, padding: "6px 10px", fontSize: 12 }} onClick={switchToBuilder}>ใช้ฟอร์มเลือกแบบใหม่</button>
          </>
        ) : (
          <>
            <VariantBuilder data={data} value={vf} onChange={setVf} exists={!!resolvedVariant} />
            <button type="button" className="pgs-btn pgs-btn-outline" style={{ marginTop: 8, padding: "6px 10px", fontSize: 12 }} onClick={switchToList}>เลือกจากรายการเดิมแทน</button>
          </>
        )}
        <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>
          Pokémon ตัวเดียวกันแต่คนละชนิด (เช่น ปกติ กับ Shiny) จำนวนคงเหลือมักไม่เท่ากัน — ให้เพิ่มเป็นรายการสต๊อกแยกกันสำหรับแต่ละชนิด
        </div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <div className="pgs-field" style={{ flex: 1 }}>
          <label className="pgs-label">จำนวนคงเหลือ</label>
          <input className="pgs-input pgs-mono" type="number" min="0" value={form.quantity} onChange={e => set("quantity", e.target.value)} />
        </div>
        <div className="pgs-field" style={{ flex: 1 }}>
          <label className="pgs-label">แจ้งเตือนเมื่อเหลือ ≤</label>
          <input className="pgs-input pgs-mono" type="number" min="0" value={form.lowStockThreshold} onChange={e => set("lowStockThreshold", e.target.value)} />
        </div>
      </div>
      <div className="pgs-field">
        <label className="pgs-label">ราคาต่อตัว (บาท) — ไม่บังคับ, ใช้แสดงในหน้าสินค้าของลูกค้า</label>
        <input className="pgs-input pgs-mono" type="number" min="0" value={form.price} onChange={e => set("price", e.target.value)} placeholder="0" />
        <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>
          ราคานี้จะถูกอัปเดตอัตโนมัติทุกครั้งที่ขายสินค้าชิ้นนี้ผ่านหน้าเพิ่มออเดอร์ด้วย
        </div>
      </div>
      {mode === "edit" && item?.id && onToggleFeatured && (
        <button
          type="button"
          className={"pgs-btn " + (isFeatured ? "pgs-btn-primary" : "pgs-btn-outline")}
          style={{ width: "100%", marginBottom: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          onClick={onToggleFeatured}
        >
          <Star size={14} fill={isFeatured ? "currentColor" : "none"} />
          {isFeatured ? "เป็นสินค้าแนะนำอยู่ (กดเพื่อยกเลิก)" : "ตั้งเป็นสินค้าแนะนำ"}
        </button>
      )}
      <button
        className="pgs-btn pgs-btn-primary" style={{ width: "100%", marginBottom: onDelete ? 8 : 0 }}
        disabled={!form.name || levelIncomplete}
        onClick={handleSave}
      >บันทึก</button>
      {onDelete && (
        !confirmDelete ? (
          <button className="pgs-btn pgs-btn-danger" style={{ width: "100%" }} onClick={() => setConfirmDelete(true)}><Trash2 size={14} /> ลบสต๊อกนี้</button>
        ) : (
          <button className="pgs-btn pgs-btn-danger" style={{ width: "100%" }} onClick={onDelete}>ยืนยันลบ?</button>
        )
      )}
      {mode === "edit" && item?.id && <StockMovementHistory data={data} stockItemId={item.id} />}
    </Modal>
  );
}
