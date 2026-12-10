import { VARIANT_KINDS, composeVariantLabel, variantEmojiFor } from "../utils.js";

// ปุ่ม 2 ตัวเลือก มี / ไม่มี
function Seg({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      <button type="button" className={"pgs-chip" + (!value ? " active" : "")} onClick={() => onChange(false)}>ไม่มี</button>
      <button type="button" className={"pgs-chip" + (value ? " active" : "")} onClick={() => onChange(true)}>มี</button>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div className="pgs-label" style={{ marginBottom: 4 }}>{label}</div>
      {children}
    </div>
  );
}

// ฟอร์มเลือกประเภทแบบเปิดทีละขั้น — แท็กของ BG / อัพเวลจะโผล่เมื่อเลือก "มี" เท่านั้น
export default function VariantBuilder({ data, value: f, onChange, exists }) {
  const set = (patch) => onChange({ ...f, ...patch });
  const tags = data.variantTags || { bg: [], level: [] };
  const bgTags = tags.bg.slice();
  if (f.bgTag && !bgTags.includes(f.bgTag)) bgTags.push(f.bgTag);
  const lvTags = tags.level.slice();
  if (f.levelNo && !lvTags.includes(f.levelNo)) lvTags.push(f.levelNo);
  const label = composeVariantLabel(f);
  const levelIncomplete = f.level && !f.levelNo;

  return (
    <div>
      <Row label="ชนิดหลัก">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {VARIANT_KINDS.map(k => (
            <button key={k.key} type="button" className={"pgs-chip" + (f.kind === k.key ? " active" : "")} onClick={() => set({ kind: k.key })}>{k.label}</button>
          ))}
        </div>
      </Row>
      <Row label="Shiny">
        <Seg value={f.shiny} onChange={(v) => set({ shiny: v })} />
      </Row>
      <Row label="BG">
        <Seg value={f.bg} onChange={(v) => set({ bg: v, bgTag: v ? f.bgTag : "" })} />
        {f.bg && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {bgTags.map(t => (
              <button key={t} type="button" className={"pgs-chip" + (f.bgTag === t ? " active" : "")} onClick={() => set({ bgTag: f.bgTag === t ? "" : t })}>{t}</button>
            ))}
            {bgTags.length === 0 && <span style={{ fontSize: 11, color: "var(--muted)" }}>ยังไม่มีแท็ก — เพิ่มได้ในหน้าตั้งค่า</span>}
          </div>
        )}
        {f.bg && <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 4 }}>ไม่เลือกแท็ก = BG ธรรมดา (กดแท็กซ้ำเพื่อยกเลิก)</div>}
      </Row>
      <Row label="อัพเวล">
        <Seg value={f.level} onChange={(v) => set({ level: v, levelNo: v ? f.levelNo : "" })} />
        {f.level && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {lvTags.map(t => (
              <button key={t} type="button" className={"pgs-chip" + (f.levelNo === t ? " active" : "")} onClick={() => set({ levelNo: t })}>{t}</button>
            ))}
            {lvTags.length === 0 && <span style={{ fontSize: 11, color: "var(--muted)" }}>ยังไม่มีเลขอัพเวล — เพิ่มได้ในหน้าตั้งค่า</span>}
          </div>
        )}
        {levelIncomplete && <div style={{ fontSize: 11, color: "var(--red, #ff6b6b)", marginTop: 4 }}>เลือกเลขอัพเวลก่อนบันทึก</div>}
      </Row>
      <Row label="ลูกแก้ว">
        <Seg value={f.orb} onChange={(v) => set({ orb: v })} />
      </Row>
      <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", fontSize: 13 }}>
        <span style={{ color: "var(--muted)", fontSize: 11 }}>ประเภทที่เลือก: </span>
        <strong>{variantEmojiFor(f)} {label}</strong>
        {!exists && <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>ยังไม่เคยมีประเภทนี้ — จะสร้างให้อัตโนมัติตอนกดบันทึก</div>}
      </div>
    </div>
  );
}
