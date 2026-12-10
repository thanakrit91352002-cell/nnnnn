import { useState } from "react";
import {
  Trash2,
  Edit2,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { ORDER_TYPES } from "../constants.js";
import { todayStr, fmtMoney, fmtMoneyExact, orderPaidTotal, orderPaymentEntries, orderBalance, fmtDate, orderIncomeValue, facebookHref } from "../utils.js";
import Modal from "./Modal.jsx";
import EmptyState from "./EmptyState.jsx";

export default function CustomerDetail({ item, data, onClose, onEdit, onDelete }) {
  const [period, setPeriod] = useState("month");
  const [selectedMonth, setSelectedMonth] = useState(todayStr().slice(0, 7));
  const [selectedYear, setSelectedYear] = useState(todayStr().slice(0, 4));
  const [confirmDelete, setConfirmDelete] = useState(false);
  // แสดงประวัติทั้งหมด รวมออเดอร์ที่ยกเลิก เพื่อให้ตรวจสอบย้อนหลังได้ครบ
  const orders = data.orders.filter(o => o.customerId === item.id);
  const allOrderCount = orders.length;
  // ใช้รายการเดือนแบบ select เพื่อให้เลือกเดือนได้แน่นอนทั้งบนมือถือและคอมพิวเตอร์
  const monthOptions = [...new Set([
    ...orders.map(o => (o.createdAt || "").slice(0, 7)).filter(m => /^\d{4}-\d{2}$/.test(m)),
    ...Array.from({ length: 120 }, (_, i) => {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }),
  ])].sort((a, b) => b.localeCompare(a));
  const inPeriod = (o) => {
    if (period === "all") return true;
    const created = (o.createdAt || "").slice(0, 10);
    if (period === "month") return created.slice(0, 7) === selectedMonth;
    return created.slice(0, 4) === selectedYear;
  };
  const relevant = orders.filter(inPeriod);
  const activeRelevant = relevant.filter(o => !o.cancelled);
  const paidAmountOf = (o) => orderPaidTotal(o);
  const byType = (t) => activeRelevant.filter(o => o.type === t);
  const orderValue = (o) => o.type === "topup_coin" ? orderIncomeValue(o) : paidAmountOf(o);
  const sumType = (t) => byType(t).reduce((s, o) => s + orderValue(o), 0);
  const total = Object.keys(ORDER_TYPES).reduce((s, t) => s + sumType(t), 0);
  return (
    <Modal title={item.name} onClose={onClose}>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>{item.facebook || "ไม่มี Facebook"}{item.note ? " · " + item.note : ""}</div>
      {item.facebook && (
        <a className="pgs-btn pgs-btn-outline" style={{ width: "100%", marginBottom: 10, textDecoration: "none" }} href={facebookHref(item.facebook)} target="_blank" rel="noreferrer">
          <ExternalLink size={15} /> เปิดหน้า Facebook
        </a>
      )}
      {(item.gameIds || []).some(g => g.value) && (
        <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>
          ไอดีในเกม: {item.gameIds.filter(g => g.value).map(g => g.value).join(", ")}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 6, marginBottom: 8 }}>
        <button className={"pgs-chip" + (period === "month" ? " active" : "")} onClick={() => setPeriod("month")}>รายเดือน</button>
        <button className={"pgs-chip" + (period === "year" ? " active" : "")} onClick={() => setPeriod("year")}>รายปี</button>
        <button className={"pgs-chip" + (period === "all" ? " active" : "")} onClick={() => setPeriod("all")}>ทั้งหมด</button>
      </div>
      {period === "month" && (
        <select aria-label="เลือกเดือนของลูกค้า" className="pgs-input" style={{ width: "100%", marginBottom: 12 }} value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}>
          {monthOptions.map(month => {
            const [year, monthNumber] = month.split("-");
            const label = new Date(Number(year), Number(monthNumber) - 1, 1).toLocaleDateString("th-TH", { month: "long", year: "numeric" });
            return <option key={month} value={month}>{label}</option>;
          })}
        </select>
      )}
      {period === "year" && <select aria-label="เลือกปีของลูกค้า" className="pgs-input" style={{ width: "100%", marginBottom: 12 }} value={selectedYear} onChange={e => setSelectedYear(e.target.value)}>{Array.from({ length: 8 }, (_, i) => String(Number(todayStr().slice(0, 4)) - i)).map(y => <option key={y} value={y}>{Number(y) + 543} ({y})</option>)}</select>}
      <div className="pgs-card" style={{ marginBottom: 10 }}>
        <div className="pgs-row" style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>ยอดรวม</span>
          <span className="pgs-mono" style={{ fontWeight: 700, fontSize: 18, color: "var(--green)" }}>฿{fmtMoneyExact(total)}</span>
        </div>
        {Object.entries(ORDER_TYPES).map(([k, v]) => (
          <div key={k} className="pgs-row" style={{ fontSize: 12, marginBottom: 4 }}>
            <span style={{ color: "var(--muted)" }}>{v.emoji} {v.label} ({byType(k).length})</span>
            <span className="pgs-mono">฿{fmtMoneyExact(sumType(k))}</span>
          </div>
        ))}
      </div>
      <div className="pgs-sectiontitle">ประวัติออเดอร์</div>
      {relevant.length === 0 ? <EmptyState text="ไม่มีข้อมูล" /> : [...relevant].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).map(o => (
        <div key={o.id} className="pgs-card" style={{ marginBottom: 8, padding: 10, opacity: o.cancelled ? 0.65 : 1 }}>
          <div className="pgs-row" style={{ gap: 8, alignItems: "flex-start" }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 12 }}>
                {ORDER_TYPES[o.type]?.emoji || "📦"} {o.type === "sell_pokemon" ? (o.pokemonName || ORDER_TYPES[o.type].label) : (ORDER_TYPES[o.type]?.label || "ออเดอร์")}
                {o.cancelled ? <span style={{ color: "var(--red)", marginLeft: 6 }}>ยกเลิก</span> : null}
              </div>
              <div style={{ color: "var(--muted)", fontSize: 10 }}>วันที่สั่ง: {fmtDate((o.createdAt || "").slice(0, 10))}</div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <div className="pgs-mono" style={{ fontWeight: 700, fontSize: 12, color: o.type === "topup_coin" ? "var(--green)" : undefined }}>฿{o.type === "topup_coin" ? fmtMoneyExact(orderValue(o)) : fmtMoney(o.price)}</div>
              {o.type === "topup_coin" ? <div style={{ color: "var(--muted)", fontSize: 10 }}>กำไรจากออเดอร์นี้</div> : <>
                <div style={{ color: "var(--muted)", fontSize: 10 }}>ชำระแล้ว ฿{fmtMoney(paidAmountOf(o))}</div>
                <div style={{ color: orderBalance(o) > 0 ? "var(--red)" : "var(--green)", fontSize: 10 }}>ค้าง ฿{fmtMoney(orderBalance(o))}</div>
              </>}
            </div>
          </div>
          {o.type !== "topup_coin" && orderPaymentEntries(o).length > 0 && (
            <div style={{ marginTop: 8, paddingTop: 7, borderTop: "1px solid var(--border)" }}>
              <div style={{ color: "var(--muted)", fontSize: 10, marginBottom: 4 }}>ประวัติรับชำระ</div>
              {orderPaymentEntries(o).map((payment, index) => (
                <div key={payment.id || index} className="pgs-row" style={{ fontSize: 10, padding: "3px 0" }}>
                  <span style={{ color: "var(--muted)" }}>{fmtDate(payment.date)}</span>
                  <span className="pgs-mono" style={{ color: "var(--green)" }}>+฿{fmtMoney(payment.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      {confirmDelete && allOrderCount > 0 && (
        <div className="pgs-cancelbanner">
          <AlertTriangle size={14} /> ลูกค้านี้มีออเดอร์อยู่ {allOrderCount} รายการ — ลบแล้วออเดอร์เหล่านั้นจะยังอยู่แต่จะไม่แสดงชื่อลูกค้า
        </div>
      )}
      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button className="pgs-btn pgs-btn-outline" style={{ flex: 1 }} onClick={onEdit}><Edit2 size={14} /> แก้ไข</button>
        {!confirmDelete ? (
          <button className="pgs-btn pgs-btn-danger" style={{ flex: 1 }} onClick={() => setConfirmDelete(true)}><Trash2 size={14} /> ลบ</button>
        ) : (
          <button className="pgs-btn pgs-btn-danger" style={{ flex: 1 }} onClick={onDelete}>ยืนยันลบถาวร?</button>
        )}
      </div>
    </Modal>
  );
}
