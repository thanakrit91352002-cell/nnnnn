import { useState } from "react";
import {
  Plus,
  CheckCircle2,
  Search,
  Ban,
  ListFilter,
  Receipt,
  Heart,
  Minus,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ORDER_TYPES, PAYMENT_STATUS, TRADE_STATUS, HIRE_STATUS, HIRE_MODES } from "../constants.js";
import { fmtMoney, fmtDate, orderBalance, clamp0, variantLabel, orderPaidTotal } from "../utils.js";
import StatusDot from "./StatusDot.jsx";
import EmptyState from "./EmptyState.jsx";

// รวมฟังก์ชันของ TradeTab เดิม (onQuickTrade) และ HireTab เดิม (onQuickUse, onQuickHireStatus)
// เข้ามาไว้ในหน้าออเดอร์หน้าเดียว ตาม Bottom Navigation ใหม่ที่ตัดแท็บ "เทรด" กับ "ตีบอส/เชิญตี" ออก
export default function OrdersTab({
  data, custName, accName, openNew, openEdit, openReceipt,
  onQuickComplete, onQuickCancel, onQuickTrade, onQuickUse, onQuickHireStatus,
  initialFilter,
}) {
  const [filter, setFilter] = useState(initialFilter || "all");
  const [q, setQ] = useState("");
  const [showAdv, setShowAdv] = useState(false);
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [tradeFilter, setTradeFilter] = useState("all");
  const [hireFilter, setHireFilter] = useState("all");
  const [cancelFilter, setCancelFilter] = useState("active");
  // หน้าออเดอร์แสดงเฉพาะงานที่ยังไม่เสร็จเป็นค่าเริ่มต้น
  // ออเดอร์ที่เสร็จแล้วสามารถเลือกดูได้จากตัวกรองขั้นสูง
  const [completionFilter, setCompletionFilter] = useState("ongoing");
  const [sortBy, setSortBy] = useState("date_desc");

  const isOrderCompleted = (o) => o.type === "sell_pokemon"
    ? o.paymentStatus === "paid"
    : o.hireStatus === "done";
  const activeOrders = data.orders.filter(o => !o.cancelled && !isOrderCompleted(o));
  const pendingPaymentCount = activeOrders.filter(o => o.paymentStatus !== "paid").length;
  const receivedTotal = activeOrders.reduce((sum, o) => sum + orderPaidTotal(o), 0);
  const hasActiveFilters = filter !== "all" || paymentFilter !== "all" || tradeFilter !== "all" || hireFilter !== "all" || cancelFilter !== "active" || completionFilter !== "ongoing" || q.trim() !== "";
  const resetFilters = () => {
    setFilter("all");
    setPaymentFilter("all");
    setTradeFilter("all");
    setHireFilter("all");
    setCancelFilter("active");
    setCompletionFilter("ongoing");
    setQ("");
    setSortBy("date_desc");
  };

  // เปลี่ยนตัวกรอง "ประเภทออเดอร์" ให้ล้างตัวกรองย่อย (ระบบเทรด / ตีบอส-เชิญตี-ฟาม) ทิ้งไปด้วยเสมอ
  // แก้บั๊กเดิม: ตัวกรองย่อยที่เลือกไว้ค้างอยู่ (เช่น "รอเทรด") จะยังกรองข้อมูลต่อแม้สลับไปแท็บอื่นที่ไม่ได้
  // แสดงปุ่มนั้นให้เห็นแล้ว ทำให้ข้อมูลของประเภทอื่น (เช่น ตีบอส) หายไปทั้งหมดแบบไม่มีสาเหตุที่มองเห็นได้
  const changeTypeFilter = (t) => {
    setFilter(current => current === t ? "all" : t);
    setTradeFilter("all");
    setHireFilter("all");
  };

  const filtered = data.orders.filter(o => {
    if (cancelFilter === "active" && o.cancelled) return false;
    if (cancelFilter === "cancelled" && !o.cancelled) return false;
    if (completionFilter === "ongoing" && isOrderCompleted(o)) return false;
    if (completionFilter === "completed" && !isOrderCompleted(o)) return false;
    if (filter !== "all" && o.type !== filter) return false;
    if (paymentFilter !== "all" && o.paymentStatus !== paymentFilter) return false;
    // ผูกตัวกรองย่อยไว้กับตัวกรองประเภทหลักเสมอ (กันไว้อีกชั้น เผื่อ state ค้าง) — ใช้ได้เฉพาะตอนแท็บ
    // ประเภทที่ตรงกันเท่านั้น ไม่ให้ไปกรองข้อมูลของประเภทอื่นที่ไม่ได้แสดงตัวกรองนี้อยู่
    if (filter === "sell_pokemon" && tradeFilter !== "all") {
      if (o.tradeStatus !== tradeFilter) return false;
    }
    if (filter !== "sell_pokemon" && hireFilter !== "all") {
      if (o.type === "sell_pokemon") return false;
      const hs = o.hireStatus === "done" ? "done" : "ongoing";
      if (hs !== hireFilter) return false;
    }
    if (q && !(custName(o.customerId).toLowerCase().includes(q.toLowerCase()) || (o.pokemonName || "").toLowerCase().includes(q.toLowerCase()) || (o.farmItems || "").toLowerCase().includes(q.toLowerCase()) || o.code.toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === "date_asc") return (a.createdAt || "").localeCompare(b.createdAt || "");
    if (sortBy === "amount_desc") return (Number(b.price) || 0) - (Number(a.price) || 0);
    if (sortBy === "amount_asc") return (Number(a.price) || 0) - (Number(b.price) || 0);
    return (b.createdAt || "").localeCompare(a.createdAt || ""); // date_desc (default)
  });

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <div className="pgs-row" style={{ alignItems: "center", marginBottom: 12 }}>
          <div>
            <div className="pgs-display" style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-.4px" }}>ออเดอร์</div>
            <div style={{ color: "var(--muted)", fontSize: 11, marginTop: 2 }}>จัดการรายการขายและบริการทั้งหมด</div>
          </div>
          <button className="pgs-btn pgs-btn-primary" onClick={openNew} style={{ borderRadius: 12, padding: "9px 14px", boxShadow: "0 5px 14px rgba(0,0,0,.12)" }}><Plus size={15} /> เพิ่มออเดอร์</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, marginBottom: 8 }}>
          <div className="pgs-card" style={{ margin: 0, padding: "11px 12px", background: "linear-gradient(135deg,var(--surface),var(--surface2))" }}>
            <div style={{ color: "var(--muted)", fontSize: 10, marginBottom: 4 }}>ออเดอร์ทั้งหมด</div>
            <div className="pgs-mono" style={{ fontSize: 19, fontWeight: 800 }}>{data.orders.length}</div>
          </div>
          <div className="pgs-card" style={{ margin: 0, padding: "11px 12px", background: "linear-gradient(135deg,var(--surface),var(--surface2))" }}>
            <div style={{ color: "var(--muted)", fontSize: 10, marginBottom: 4 }}>กำลังดำเนินการ</div>
            <div className="pgs-mono" style={{ fontSize: 19, fontWeight: 800, color: "var(--accent)" }}>{activeOrders.length}</div>
          </div>
          <div className="pgs-card" style={{ margin: 0, padding: "11px 12px", background: "linear-gradient(135deg,var(--surface),var(--surface2))" }}>
            <div style={{ color: "var(--muted)", fontSize: 10, marginBottom: 4 }}>รอชำระ</div>
            <div className="pgs-mono" style={{ fontSize: 19, fontWeight: 800, color: "var(--red)" }}>{pendingPaymentCount}</div>
          </div>
        </div>
        <div className="pgs-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", marginBottom: 12, background: "linear-gradient(110deg,rgba(18,168,120,.08),var(--surface))" }}>
          <span style={{ color: "var(--muted)", fontSize: 11 }}>ยอดรับเงินจริงจากออเดอร์ที่ยังไม่ยกเลิก</span>
          <strong className="pgs-mono" style={{ color: "var(--green)", fontSize: 13 }}>฿{fmtMoney(receivedTotal)}</strong>
        </div>
        <div style={{ position: "relative", marginBottom: 9 }}>
          <Search size={15} color="var(--muted)" style={{ position: "absolute", left: 13, top: 13 }} />
          <input className="pgs-input" style={{ paddingLeft: 38, paddingRight: q ? 38 : 12, height: 42, borderRadius: 12 }} placeholder="ค้นหาชื่อลูกค้า, Pokémon หรือรหัสออเดอร์..." value={q} onChange={e => setQ(e.target.value)} />
          {q && <button className="pgs-iconbtn" onClick={() => setQ("")} aria-label="ล้างคำค้น" style={{ position: "absolute", right: 6, top: 6, width: 30, height: 30 }}><X size={14}/></button>}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <select className="pgs-select" style={{ fontSize: 12, height: 38, borderRadius: 10 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="date_desc">เรียง: ใหม่สุดก่อน</option>
              <option value="date_asc">เรียง: เก่าสุดก่อน</option>
              <option value="amount_desc">เรียง: ราคามากไปน้อย</option>
              <option value="amount_asc">เรียง: ราคาน้อยไปมาก</option>
            </select>
          </div>
          <button className={"pgs-btn " + (showAdv ? "pgs-btn-primary" : "pgs-btn-outline")} onClick={() => setShowAdv(s => !s)} style={{ height: 38, borderRadius: 10, padding: "0 12px", whiteSpace: "nowrap" }}><SlidersHorizontal size={14}/> ตัวกรอง</button>
        </div>
      </div>
      <div style={{ display: "flex", gap: 7, overflowX: "auto", marginBottom: 10, paddingBottom: 4, scrollbarWidth: "none" }}>
        <button className={"pgs-chip" + (filter === "all" ? " active" : "")} onClick={() => { setFilter("all"); setTradeFilter("all"); setHireFilter("all"); }} style={{ whiteSpace: "nowrap" }}>ทั้งหมด</button>
        <button className={"pgs-chip" + (filter === "sell_pokemon" ? " active" : "")} onClick={() => changeTypeFilter("sell_pokemon")} style={{ whiteSpace: "nowrap" }}>{ORDER_TYPES.sell_pokemon?.emoji} ขาย Pokémon</button>
        <button className={"pgs-chip" + (filter === "hire_boss" ? " active" : "")} onClick={() => changeTypeFilter("hire_boss")} style={{ whiteSpace: "nowrap" }}>{ORDER_TYPES.hire_boss?.emoji} จ้างตี</button>
        <button className={"pgs-chip" + (filter === "hire_invite" ? " active" : "")} onClick={() => changeTypeFilter("hire_invite")} style={{ whiteSpace: "nowrap" }}>{ORDER_TYPES.hire_invite?.emoji} เชิญตี</button>
        <button className={"pgs-chip" + (filter === "hire_farm" ? " active" : "")} onClick={() => changeTypeFilter("hire_farm")} style={{ whiteSpace: "nowrap" }}>{ORDER_TYPES.hire_farm?.emoji} ฟาร์ม</button>
      </div>
      {filter === "sell_pokemon" && (
        <div style={{ marginBottom: 8 }}>
          <div className="pgs-label" style={{ marginBottom: 4 }}>ระบบเทรด</div>
          <div style={{ display: "flex", gap: 6 }}>
            {["waiting", "three_hearts", "traded"].filter(k => TRADE_STATUS[k]).map(k => (
              <button
                key={k}
                className={"pgs-chip" + (tradeFilter === k ? " active" : "")}
                style={{ flex: 1, textAlign: "center" }}
                onClick={() => setTradeFilter(f => f === k ? "all" : k)}
              >{TRADE_STATUS[k].label}</button>
            ))}
          </div>
        </div>
      )}
      {filter !== "sell_pokemon" && (
        <div style={{ marginBottom: 8 }}>
          <div className="pgs-label" style={{ marginBottom: 4 }}>ตีบอส/เชิญตี/ฟาม</div>
          <div style={{ display: "flex", gap: 6 }}>
            {Object.entries(HIRE_STATUS).map(([k, v]) => (
              <button
                key={k}
                className={"pgs-chip" + (hireFilter === k ? " active" : "")}
                style={{ flex: 1, textAlign: "center" }}
                onClick={() => setHireFilter(f => f === k ? "all" : k)}
              >{v.label}</button>
            ))}
          </div>
        </div>
      )}
      {showAdv && (
        <div className="pgs-card" style={{ marginBottom: 12, padding: 14, borderRadius: 14, border: "1px solid var(--border)" }}>
          <div className="pgs-field" style={{ marginBottom: 10 }}>
            <label className="pgs-label">สถานะชำระ</label>
            <select className="pgs-select" value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)}>
              <option value="all">ทั้งหมด</option>
              {Object.entries(PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div className="pgs-field" style={{ marginBottom: 10 }}>
            <label className="pgs-label">สถานะการดำเนินงาน</label>
            <div style={{ display: "flex", gap: 6 }}>
              <button className={"pgs-chip" + (completionFilter === "ongoing" ? " active" : "")} style={{ flex: 1, textAlign: "center" }} onClick={() => setCompletionFilter("ongoing")}>ยังไม่เสร็จ</button>
              <button className={"pgs-chip" + (completionFilter === "completed" ? " active" : "")} style={{ flex: 1, textAlign: "center" }} onClick={() => setCompletionFilter("completed")}>เสร็จแล้ว</button>
              <button className={"pgs-chip" + (completionFilter === "all" ? " active" : "")} style={{ flex: 1, textAlign: "center" }} onClick={() => setCompletionFilter("all")}>ทั้งหมด</button>
            </div>
          </div>
          <div className="pgs-field" style={{ marginBottom: 0 }}>
            <label className="pgs-label">สถานะออเดอร์</label>
            <div style={{ display: "flex", gap: 6 }}>
              <button className={"pgs-chip" + (cancelFilter === "active" ? " active" : "")} style={{ flex: 1, textAlign: "center" }} onClick={() => setCancelFilter("active")}>ปกติ</button>
              <button className={"pgs-chip" + (cancelFilter === "cancelled" ? " active" : "")} style={{ flex: 1, textAlign: "center" }} onClick={() => setCancelFilter("cancelled")}>ยกเลิกแล้ว</button>
              <button className={"pgs-chip" + (cancelFilter === "all" ? " active" : "")} style={{ flex: 1, textAlign: "center" }} onClick={() => setCancelFilter("all")}>ทั้งหมด</button>
            </div>
          </div>
        </div>
      )}
      <div className="pgs-row" style={{ margin: "10px 2px 8px", alignItems: "center" }}>
        <div style={{ fontSize: 11, color: "var(--muted)" }}>แสดง <b style={{ color: "var(--text)" }}>{filtered.length}</b> จาก {data.orders.length} รายการ</div>
        {hasActiveFilters && <button onClick={resetFilters} style={{ border: 0, background: "transparent", color: "var(--accent)", fontSize: 11, display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}><X size={12}/> ล้างตัวกรอง</button>}
      </div>
      {filtered.length === 0 ? <EmptyState text="ไม่พบออเดอร์ที่ตรงกับการค้นหา" /> : filtered.map(o => {
        const balance = orderBalance(o);
        const isHire = o.type !== "sell_pokemon";
        const isRoundsHire = o.type === "hire_boss" || o.type === "hire_invite";
        const isFarm = o.type === "hire_farm";
        const hireTotal = clamp0(o.hireTotal);
        const hireUsed = clamp0(o.hireUsed);
        const hireFull = hireTotal > 0 && hireUsed >= hireTotal;
        const isCompleted = isHire ? o.hireStatus === "done" : o.paymentStatus === "paid";
        return (
          <div key={o.id} className="pgs-card" role="button" tabIndex={0} style={{ marginBottom: 10, opacity: o.cancelled ? 0.68 : 1, borderRadius: 15, padding: 13, cursor: "pointer", transition: "transform .15s ease, box-shadow .15s ease" }} onClick={() => openEdit(o)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEdit(o); } }}>
            <div className="pgs-row" style={{ alignItems: "flex-start" }}>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ fontSize: 18, width: 36, height: 36, borderRadius: 11, display: "grid", placeItems: "center", background: "var(--surface2)", flexShrink: 0 }}>{ORDER_TYPES[o.type].emoji}</span>
                <div>
                  <div className={"pgs-row" + (o.cancelled ? " pgs-strike" : "")} style={{ gap: 6, justifyContent: "flex-start" }}>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>{custName(o.customerId)}</span>
                  </div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>
                    {o.type === "sell_pokemon"
                      ? `${o.pokemonName || ""}${(o.pokemonVariants || []).filter(v => v !== "normal").length ? " (" + o.pokemonVariants.filter(v => v !== "normal").map(v => variantLabel(data, v)).join(", ") + ")" : ""} x${o.quantity || 1}`
                      : isFarm
                        ? `${ORDER_TYPES[o.type].label}${o.farmDate ? " · นัดวันที่ " + fmtDate(o.farmDate) : ""}`
                        : `${ORDER_TYPES[o.type].label} · ${HIRE_MODES[o.hireMode]?.label || ""}`}
                    {o.sourceAccountId ? ` · ${accName(o.sourceAccountId)}` : ""}
                  </div>
                  {isFarm && o.farmItems && (
                    <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{o.farmItems}</div>
                  )}
                  <div className="pgs-mono" style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>{o.code} · {fmtDate(o.createdAt)}</div>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="pgs-mono" style={{ fontWeight: 800, fontSize: 15, marginBottom: 4, letterSpacing: "-.2px" }}>฿{fmtMoney(o.price)}</div>
                <StatusDot payment={o.paymentStatus} trade={o.type === "sell_pokemon" ? o.tradeStatus : null} cancelled={o.cancelled} />
              </div>
            </div>
            {!o.cancelled && o.paymentStatus === "partial" && (
              <div style={{ fontSize: 11, color: "var(--red)", marginTop: 6 }}>ค้างชำระ ฿{fmtMoney(balance)}</div>
            )}
            {!o.cancelled && isRoundsHire && (
              <div className="pgs-row" style={{ marginTop: 8, background: "var(--surface2)", borderRadius: 10, padding: "6px 8px" }}>
                <span style={{ fontSize: 11, color: "var(--muted)" }}>ใช้ไปแล้ว <span className="pgs-mono" style={{ color: "var(--text)", fontWeight: 700 }}>{hireUsed}</span> / {hireTotal} ตัว</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {/* จาก HireTab เดิม: +/- จำนวนที่ใช้ไป — แสดงเฉพาะตอนงานยังไม่เสร็จสิ้น */}
                  {o.hireStatus !== "done" && (
                    <>
                      <button
                        className="pgs-iconbtn" style={{ padding: 5 }}
                        disabled={hireUsed <= 0}
                        onClick={(e) => { e.stopPropagation(); onQuickUse(o, -1); }}
                        title="ลดจำนวนที่ใช้ (แก้ไข)"
                      ><Minus size={12} /></button>
                      <button
                        className="pgs-iconbtn" style={{ padding: 5, borderColor: "rgba(255,203,5,0.4)" }}
                        disabled={hireTotal > 0 && hireUsed >= hireTotal}
                        onClick={(e) => { e.stopPropagation(); onQuickUse(o, 1); }}
                        title="ใช้ไปวันนี้ +1"
                      ><Plus size={12} /></button>
                    </>
                  )}
                  <span className="pgs-badge" style={{ background: HIRE_STATUS[o.hireStatus === "done" ? "done" : "ongoing"].color + "22", color: HIRE_STATUS[o.hireStatus === "done" ? "done" : "ongoing"].color }}>
                    {HIRE_STATUS[o.hireStatus === "done" ? "done" : "ongoing"].label}
                  </span>
                </div>
              </div>
            )}
            {!o.cancelled && isRoundsHire && o.hireStatus !== "done" && hireFull && (
              <button
                className="pgs-btn pgs-btn-outline" style={{ width: "100%", marginTop: 8, fontSize: 12, padding: "6px 10px" }}
                onClick={(e) => { e.stopPropagation(); onQuickHireStatus(o.id, "done"); }}
              ><CheckCircle2 size={13} /> เสร็จสิ้น (ครบจำนวนแล้ว)</button>
            )}
            {/* "จ้างฟามทั่วไป" ไม่มีระบบนับรอบ — แค่บอกสถานะและปุ่มกด "เสร็จสิ้น" ตรงๆ */}
            {!o.cancelled && isFarm && (
              <div className="pgs-row" style={{ marginTop: 8, background: "var(--surface2)", borderRadius: 10, padding: "6px 8px" }}>
                <span className="pgs-badge" style={{ background: HIRE_STATUS[o.hireStatus === "done" ? "done" : "ongoing"].color + "22", color: HIRE_STATUS[o.hireStatus === "done" ? "done" : "ongoing"].color }}>
                  {HIRE_STATUS[o.hireStatus === "done" ? "done" : "ongoing"].label}
                </span>
                {o.hireStatus !== "done" && (
                  <button
                    className="pgs-btn pgs-btn-outline" style={{ padding: "6px 10px", fontSize: 11 }}
                    onClick={(e) => { e.stopPropagation(); onQuickHireStatus(o.id, "done"); }}
                  ><CheckCircle2 size={12} /> เสร็จสิ้น</button>
                )}
              </div>
            )}
            {/* จาก TradeTab เดิม: อัปเดตสถานะเทรดแบบเร็ว — ไม่แสดงถ้าเทรดเสร็จแล้ว */}
            {!o.cancelled && !isHire && o.tradeStatus !== "traded" && (
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                <button
                  className="pgs-btn pgs-btn-outline" style={{ padding: "6px 10px", fontSize: 11 }}
                  onClick={(e) => { e.stopPropagation(); onQuickTrade(o.id, "traded"); }}
                ><CheckCircle2 size={12} /> เทรดแล้ว</button>
                {o.tradeStatus === "three_hearts" && (
                  <button
                    className="pgs-btn pgs-btn-outline" style={{ padding: "6px 10px", fontSize: 11, borderColor: "rgba(255,203,5,0.4)" }}
                    onClick={(e) => { e.stopPropagation(); onQuickTrade(o.id, "waiting"); }}
                  ><Heart size={12} /> ทำ 3 ใจครบ</button>
                )}
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, gap: 6 }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {!o.cancelled && o.type === "sell_pokemon" && o.paymentStatus !== "paid" && (
                  <button
                    className="pgs-btn pgs-btn-outline" style={{ padding: "6px 10px", fontSize: 11 }}
                    onClick={(e) => { e.stopPropagation(); onQuickComplete(o); }}
                  ><CheckCircle2 size={12} /> เสร็จสิ้น</button>
                )}
                {!o.cancelled && !isCompleted && (
                  <button
                    className="pgs-btn pgs-btn-danger" style={{ padding: "6px 10px", fontSize: 11 }}
                    onClick={(e) => { e.stopPropagation(); onQuickCancel(o.id); }}
                  ><Ban size={12} /> ยกเลิก</button>
                )}
              </div>
              <button className="pgs-iconbtn" onClick={(e) => { e.stopPropagation(); openReceipt(o); }} title="ใบเสร็จ"><Receipt size={13} /></button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
