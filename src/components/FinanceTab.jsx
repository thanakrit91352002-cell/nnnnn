import { useState, useMemo } from "react";
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Trash2,
} from "lucide-react";
import { ORDER_TYPES, INVEST_TYPES } from "../constants.js";
import { fmtMoney, fmtMoneyExact, fmtDate, orderPaymentEntries, orderIncomeValue } from "../utils.js";
import StatCard from "./StatCard.jsx";
import EmptyState from "./EmptyState.jsx";
import SubHeader from "./SubHeader.jsx";

export default function FinanceTab({ data, stats, custName, accName, openNew, back, onDeleteManual, onDeleteInvestment, openDetail }) {
  const [confirmTxId, setConfirmTxId] = useState(null);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [customerFilter, setCustomerFilter] = useState("all");
  const orderTypeLabels = {
    sell_pokemon: "ขาย Pokemon",
    topup_coin: "เติมเหรียญ",
    hire_boss: "จ้างตี",
    hire_invite: "เชิญตี",
    hire_farm: "ฟาร์ม",
  };
  const ledger = useMemo(() => {
    const rows = [
      ...data.orders.filter(o => !o.cancelled).flatMap(o => o.type === "topup_coin"
        ? [{ id: `o_${o.id}_profit`, type: "income", orderType: o.type, customerId: o.customerId,
            label: orderTypeLabels[o.type] || ORDER_TYPES[o.type]?.label || "เติมเหรียญ",
            amount: orderIncomeValue(o),
            date: String(o.createdAt || "").slice(0, 10), source: "order", order: o }]
        : orderPaymentEntries(o).map((p, i) => ({
            id: `o_${o.id}_${p.id || i}`, type: "income", orderType: o.type,
            customerId: o.customerId, label: orderTypeLabels[o.type] || ORDER_TYPES[o.type]?.label || "ออเดอร์",
            amount: p.amount, date: p.date, source: "order", order: o,
          }))),
      ...data.investmentHistory.map(h => ({
        id: "i_" + h.id, type: "expense", label: INVEST_TYPES[h.type].label, amount: Number(h.amount) || 0, date: h.date, source: "investment", accountId: h.accountId, rawId: h.id,
      })),
      ...data.manualTx.map(t => ({
        id: "m_" + t.id, type: t.type, label: t.category || "อื่นๆ", amount: Number(t.amount) || 0, date: t.date, source: "manual", rawId: t.id, accountId: t.accountId,
      })),
    ];
    return rows.filter(r => {
      if (typeFilter !== "all") {
        if (["sell_pokemon", "topup_coin", "hire_boss", "hire_invite", "hire_farm"].includes(typeFilter)) {
          if (r.source !== "order" || r.orderType !== typeFilter) return false;
        } else if (r.type !== typeFilter) return false;
      }
      if (dateFrom && (r.date || "") < dateFrom) return false;
      if (dateTo && (r.date || "") > dateTo) return false;
      if (customerFilter !== "all" && r.customerId !== customerFilter) return false;
      return true;
    }).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [data, typeFilter, dateFrom, dateTo, customerFilter]);

  return (
    <div>
      <SubHeader title="การเงิน" back={back} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
        <StatCard icon={TrendingUp} label="รายรับ / กำไรเติมเหรียญเดือนนี้" value={"฿" + fmtMoneyExact(stats.incomeMonth)} color="var(--green)" />
        <StatCard icon={TrendingDown} label="รายจ่ายเดือนนี้" value={"฿" + fmtMoney(stats.expenseMonth)} color="var(--red)" />
      </div>
      {stats.totalDue > 0 && (
        <button onClick={() => openDetail?.({ type: "debt" })} className="pgs-card" style={{ marginBottom: 12, borderColor: "rgba(255,84,112,0.4)", width: "100%", textAlign: "left", cursor: "pointer" }}>
          <div className="pgs-row">
            <span style={{ fontSize: 12, color: "var(--muted)" }}>ยอดค้างชำระรวมทั้งร้าน · แตะดูรายลูกค้า</span>
            <span className="pgs-mono" style={{ fontWeight: 700, fontSize: 16, color: "var(--red)" }}>฿{fmtMoney(stats.totalDue)}</span>
          </div>
        </button>
      )}
      <button className="pgs-btn pgs-btn-primary" style={{ width: "100%", marginBottom: 12 }} onClick={openNew}><Plus size={15} /> เพิ่มรายการ (เติม Coin / ซื้อ Pokémon / อื่นๆ)</button>
      <div className="pgs-card" style={{ marginBottom: 12, padding: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>ค้นหาและกรอง</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 9 }}>
          <label style={{ display: "grid", gap: 4, fontSize: 11, color: "var(--muted)" }}>
            ประเภท
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="pgs-input" style={{ width: "100%" }}>
              <option value="all">ทุกประเภท</option>
              <option value="sell_pokemon">ขาย Pokemon</option>
              <option value="topup_coin">เติมเหรียญ</option>
              <option value="hire_boss">จ้างตี</option>
              <option value="hire_invite">เชิญตี</option>
              <option value="hire_farm">ฟาร์ม</option>
              <option value="income">รายรับทั้งหมด</option>
              <option value="expense">รายจ่าย</option>
            </select>
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <label style={{ display: "grid", gap: 4, fontSize: 11, color: "var(--muted)" }}>
              ตั้งแต่วันที่
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="pgs-input" style={{ width: "100%", minWidth: 0 }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 11, color: "var(--muted)" }}>
              ถึงวันที่
              <input type="date" value={dateTo} min={dateFrom || undefined} onChange={e => setDateTo(e.target.value)} className="pgs-input" style={{ width: "100%", minWidth: 0 }} />
            </label>
          </div>
          <label style={{ display: "grid", gap: 4, fontSize: 11, color: "var(--muted)" }}>
            รายชื่อลูกค้า
            <select value={customerFilter} onChange={e => setCustomerFilter(e.target.value)} className="pgs-input" style={{ width: "100%" }}>
              <option value="all">ลูกค้าทุกคน</option>
              {(data.customers || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        </div>
        {(typeFilter !== "all" || dateFrom || dateTo || customerFilter !== "all") && (
          <button onClick={() => { setTypeFilter("all"); setDateFrom(""); setDateTo(""); setCustomerFilter("all"); }} className="pgs-btn" style={{ marginTop: 9, fontSize: 11, padding: "7px 12px", background: "var(--panel, #1b2032)", color: "var(--text, #f4f6ff)", border: "1px solid var(--border, #30364d)", borderRadius: 9 }}>ล้างตัวกรอง</button>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, margin: "12px 2px 8px", color: "var(--muted)", fontSize: 11 }}>
        <span>รายการตามตัวกรอง</span><strong className="pgs-mono" style={{ color: "var(--text)" }}>{ledger.length.toLocaleString("th-TH")} รายการ</strong>
      </div>
      {ledger.length === 0 ? <EmptyState text="ยังไม่มีรายการในช่วงเวลาที่เลือก" /> : ledger.map(r => {
        const o = r.order;
        const variantNames = [o?.pokemonType, o?.pokemonRarity, o?.pokemonBackground !== "ไม่มีพื้นหลัง" ? o?.pokemonBackground : ""].filter(Boolean).join(" · ") || (o?.pokemonVariants || []).join(", ");
        const paymentStatus = o?.paymentStatus === "paid" ? "ชำระครบ" : o?.paymentStatus === "partial" ? "ชำระบางส่วน" : "ค้างชำระ";
        const tradeStatus = o?.tradeStatus === "traded" ? "เทรดแล้ว" : o?.tradeStatus === "three_hearts" ? "ทำ 3 ใจ" : "รอเทรด";
        return (
          <div key={r.id} className="pgs-card" style={{ padding: 12, marginBottom: 9 }}>
            <div className="pgs-row" style={{ alignItems: "flex-start", gap: 10 }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{r.label}{r.customerId ? <span style={{ color: "var(--muted)", fontWeight: 400 }}> · {custName(r.customerId)}</span> : null}</div>
                <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 3 }}>{r.orderType === "topup_coin" ? "วันที่ทำรายการ" : "วันที่รับเงินจริง"}: {fmtDate(r.date)}{r.accountId ? ` · ${accName(r.accountId)}` : ""}</div>
              </div>
              <span className="pgs-mono" style={{ whiteSpace: "nowrap", fontWeight: 700, color: r.type === "income" ? "var(--green)" : "var(--red)" }}>{r.type === "income" ? "+" : "-"}฿{r.orderType === "topup_coin" ? fmtMoneyExact(r.amount) : fmtMoney(r.amount)}</span>
            </div>
            <div style={{ marginTop: 9, display: "flex", justifyContent: "flex-end" }}>
              <button type="button" className="pgs-btn" onClick={() => setSelectedEntry(r)} style={{ padding: "7px 12px", fontSize: 11, background: "var(--panel, #1b2032)", color: "var(--text, #f4f6ff)", border: "1px solid var(--border, #30364d)", borderRadius: 9 }}>
                ดูรายละเอียด
              </button>
            </div>
            {(r.source === "manual" || r.source === "investment") && <div style={{ marginTop: 8, display: "flex", justifyContent: "flex-end" }}>
              {confirmTxId === r.rawId ? (
                <button onClick={() => { (r.source === "manual" ? onDeleteManual : onDeleteInvestment)(r.rawId); setConfirmTxId(null); }} className="pgs-btn pgs-btn-danger" style={{ padding: "4px 8px", fontSize: 10 }}>ยืนยัน?</button>
              ) : (
                <button onClick={() => setConfirmTxId(r.rawId)} style={{ background: "none", border: "none", cursor: "pointer" }}><Trash2 size={13} color="var(--muted)" /></button>
              )}
            </div>}
          </div>
        );
      })}
      {selectedEntry && (() => {
        const r = selectedEntry;
        const o = r.order;
        const variantNames = [o?.pokemonType, o?.pokemonRarity, o?.pokemonBackground !== "ไม่มีพื้นหลัง" ? o?.pokemonBackground : ""].filter(Boolean).join(" · ") || (o?.pokemonVariants || []).join(", ");
        const paymentStatus = o?.paymentStatus === "paid" ? "ชำระครบ" : o?.paymentStatus === "partial" ? "ชำระบางส่วน" : "ค้างชำระ";
        const tradeStatus = o?.tradeStatus === "traded" ? "เทรดแล้ว" : o?.tradeStatus === "three_hearts" ? "ทำ 3 ใจ" : "รอเทรด";
        return (
          <div onClick={() => setSelectedEntry(null)} style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,.72)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <div role="dialog" aria-modal="true" aria-label="รายละเอียดรายการ" onClick={e => e.stopPropagation()} style={{ width: "min(560px, 100%)", maxHeight: "85vh", overflowY: "auto", background: "var(--panel, #171d2b)", color: "var(--text, #f4f6ff)", border: "1px solid var(--border, #30364d)", borderRadius: 16, padding: 18, boxShadow: "0 20px 60px rgba(0,0,0,.45)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ fontWeight: 800, fontSize: 16 }}>รายละเอียดรายการ</div>
                <button type="button" onClick={() => setSelectedEntry(null)} aria-label="ปิด" style={{ border: "1px solid var(--border)", borderRadius: 8, padding: "5px 10px", background: "transparent", color: "var(--text)", cursor: "pointer" }}>ปิด ✕</button>
              </div>
              <div style={{ display: "grid", gap: 9, fontSize: 12 }}>
                <div><span style={{ color: "var(--muted)" }}>ประเภท:</span> {r.label}</div>
                {r.customerId && <div><span style={{ color: "var(--muted)" }}>ลูกค้า:</span> {custName(r.customerId)}</div>}
                <div><span style={{ color: "var(--muted)" }}>วันที่รับเงินจริง:</span> {fmtDate(r.date)}</div>
                {r.accountId && <div><span style={{ color: "var(--muted)" }}>บัญชี:</span> {accName(r.accountId)}</div>}
                <div><span style={{ color: "var(--muted)" }}>{r.orderType === "topup_coin" ? "กำไรจากออเดอร์นี้:" : "ยอดรายการนี้:"}</span> <b style={{ color: r.type === "income" ? "var(--green)" : "var(--red)" }}>{r.type === "income" ? "+" : "-"}฿{r.orderType === "topup_coin" ? fmtMoneyExact(r.amount) : fmtMoney(r.amount)}</b></div>
                {o && <>
                  {o.code && <div><span style={{ color: "var(--muted)" }}>เลขออเดอร์:</span> {o.code}</div>}
                  {o.type === "topup_coin" && <div><span style={{ color: "var(--muted)" }}>ไอดีเกมลูกค้า:</span> {o.customerGameId || "ไม่ระบุ"}</div>}
                  {o.type === "sell_pokemon" && <>
                    <div><span style={{ color: "var(--muted)" }}>Pokémon:</span> {o.pokemonName || "ไม่ระบุ"} {variantNames ? `· ${variantNames}` : ""}</div>
                    <div><span style={{ color: "var(--muted)" }}>จำนวน:</span> {Number(o.quantity) || 1} ตัว · <span style={{ color: "var(--muted)" }}>ราคาต่อหน่วย:</span> ฿{fmtMoney(o.unitPrice)}</div>
                    <div><span style={{ color: "var(--muted)" }}>สถานะเทรด:</span> {tradeStatus}</div>
                  </>}
                  {(o.type === "hire_boss" || o.type === "hire_invite") && <>
                    <div><span style={{ color: "var(--muted)" }}>รูปแบบงาน:</span> {o.hireMode === "scheduled" ? "ตั้งรอบ" : "ไม่ระบุรอบ"}</div>
                    <div><span style={{ color: "var(--muted)" }}>จำนวนงาน:</span> {Number(o.hireUsed) || 0}/{Number(o.hireTotal) || 1} รายการ</div>
                    <div><span style={{ color: "var(--muted)" }}>สถานะงาน:</span> {o.hireStatus === "done" ? "เสร็จสิ้น" : "ค้างอยู่"}</div>
                    {(o.rounds || []).length > 0 && <div><span style={{ color: "var(--muted)" }}>รายละเอียดรอบ:</span> {(o.rounds || []).map((round, idx) => `รอบ ${idx + 1}: ${round.count || 0}`).join(" · ")}</div>}
                  </>}
                  {o.type === "hire_farm" && <>
                    <div><span style={{ color: "var(--muted)" }}>รายการฟาร์ม:</span> {o.farmItems || "ไม่ระบุ"}</div>
                    {o.farmDate && <div><span style={{ color: "var(--muted)" }}>วันที่ฟาร์ม:</span> {fmtDate(o.farmDate)}</div>}
                    <div><span style={{ color: "var(--muted)" }}>สถานะงาน:</span> {o.hireStatus === "done" ? "เสร็จสิ้น" : "ค้างอยู่"}</div>
                  </>}
                  {o.customerGameId && <div><span style={{ color: "var(--muted)" }}>ไอดีลูกค้า:</span> {o.customerGameId}</div>}
                  {o.sourceAccountId && <div><span style={{ color: "var(--muted)" }}>ไอดีต้นทาง:</span> {accName(o.sourceAccountId)}</div>}
                  {o.type === "topup_coin" ? null : <div><span style={{ color: "var(--muted)" }}>ยอดออเดอร์:</span> ฿{fmtMoney(o.price)} · <span style={{ color: "var(--muted)" }}>สถานะชำระ:</span> {paymentStatus}</div>}
                  {o.note && <div><span style={{ color: "var(--muted)" }}>หมายเหตุ:</span> {o.note}</div>}
                </>}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
