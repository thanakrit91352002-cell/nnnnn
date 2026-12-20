import { pokemonAttributeKey } from "../utils.js";

function ChoiceRow({ title, options, value, onChange }) {
  return (
    <div className="pgs-field">
      <label className="pgs-label">{title}</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {options.map(option => (
          <button key={option} type="button" className={"pgs-chip" + (value === option ? " active" : "")} onClick={() => onChange(value === option ? "" : option)}>{option}</button>
        ))}
      </div>
    </div>
  );
}

export default function PokemonAttributeSelector({ data, value, onChange, disabled = false }) {
  const categories = data.pokemonCategories || { type: ["ปกติ", "Shiny"], rarity: ["ตำนาน", "ไดแม็ก", "กิกะแม็ก"], background: ["ไม่มีพื้นหลัง"], size: ["ปกติ", "XXL", "XXS"] };
  const current = value || {};
  const set = patch => onChange({ ...current, ...patch });
  return (
    <div style={{ opacity: disabled ? 0.55 : 1, pointerEvents: disabled ? "none" : "auto" }}>
      <ChoiceRow title="1. ประเภท (เลือกได้ 1 อย่าง)" options={categories.type || []} value={current.pokemonType || ""} onChange={v => set({ pokemonType: v })} />
      <ChoiceRow title="2. ความแรร์ (เลือกได้ 1 อย่าง)" options={categories.rarity || []} value={current.pokemonRarity || ""} onChange={v => set({ pokemonRarity: v })} />
      <ChoiceRow title="3. พื้นหลัง (เลือกได้ 1 อย่าง)" options={categories.background || []} value={current.pokemonBackground || "ไม่มีพื้นหลัง"} onChange={v => set({ pokemonBackground: v || "ไม่มีพื้นหลัง" })} />
      <ChoiceRow title="4. ขนาด (เลือกได้ 1 อย่าง)" options={categories.size || ["ปกติ", "XXL", "XXS"]} value={current.pokemonSize || ""} onChange={v => set({ pokemonSize: v })} />
    </div>
  );
}

export { pokemonAttributeKey };
