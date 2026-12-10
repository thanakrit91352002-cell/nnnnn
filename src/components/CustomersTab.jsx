import { useState } from "react";
import {
  Plus,
  Search,
  ExternalLink,
} from "lucide-react";
import { fmtMoney, fmtMoneyExact, orderIncomeValue, facebookHref } from "../utils.js";
import EmptyState from "./EmptyState.jsx";
import SubHeader from "./SubHeader.jsx";

// คำนวณยอดซื้อสะสมของลูกค้า 1 คน จากออเดอร์ที่ชำระแล้ว/ชำระบางส่วน (ไม่นับที่ยกเลิก)
// นับราคาสินค้าเต็มจำนวนของออเดอร์ ไม่ว่าจะชำระครบหรือชำระบางส่วน (ซื้อเท่าไหร่ แสดงเท่านั้น)
function spentOf(customerId, orders) {
  return orders
    .filter(o => o.customerId === customerId && !o.cancelled)
    .filter(o => ["sell_pokemon", "topup_coin", "hire_boss", "hire_invite", "hire_farm"].includes(o.type))
    .reduce((sum, o) => {
      if (o.paymentStatus === "paid" || o.paymentStatus === "partial") return sum + (o.type === "topup_coin" ? orderIncomeValue(o) : (Number(o.price) || 0));
      return sum;
    }, 0);
}

export default function CustomersTab({ data, openNew, openEdit, openDetail, back }) {
  const [q, setQ] = useState("");

  const allSorted = [...data.customers]
    .map(c => ({ ...c, _spent: spentOf(c.id, data.orders) }))
    .sort((a, b) => b._spent - a._spent);

  // ค้นหาได้ทั้งชื่อ, Facebook และไอดีเกม เพื่อให้หาโปรไฟล์ลูกค้าได้เร็วขึ้น
  const normalizedQuery = q.trim().toLowerCase();
  const list = allSorted.filter(c => !normalizedQuery || [
    c.name, c.facebook, ...(c.gameIds || []).map(g => g.value), c.note,
  ].some(value => String(value || "").toLowerCase().includes(normalizedQuery)));
  const activeOrders = data.orders.filter(o => !o.cancelled);
  const totalSpent = allSorted.reduce((sum, c) => sum + c._spent, 0);
  const repeatCustomers = allSorted.filter(c => activeOrders.filter(o => o.customerId === c.id).length > 1).length;
  return (
    <div>
      <SubHeader title="ลูกค้า" back={back} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, marginBottom: 12 }}>
        <div className="pgs-statcard"><div style={{ color: "var(--muted)", fontSize: 10 }}>ลูกค้าทั้งหมด</div><strong className="pgs-mono" style={{ display: "block", fontSize: 19, marginTop: 5 }}>{data.customers.length}</strong></div>
        <div className="pgs-statcard"><div style={{ color: "var(--muted)", fontSize: 10 }}>ลูกค้าซื้อซ้ำ</div><strong className="pgs-mono" style={{ display: "block", fontSize: 19, marginTop: 5, color: "var(--yellow)" }}>{repeatCustomers}</strong></div>
        <div className="pgs-statcard"><div style={{ color: "var(--muted)", fontSize: 10 }}>ยอดซื้อรวม</div><strong className="pgs-mono" style={{ display: "block", fontSize: 14, marginTop: 8, color: "var(--green)" }}>฿{fmtMoneyExact(totalSpent)}</strong></div>
      </div>
      <button className="pgs-btn pgs-btn-primary" style={{ width: "100%", marginBottom: 12 }} onClick={openNew}><Plus size={15} /> เพิ่มลูกค้าใหม่</button>
      <div style={{ position: "relative", marginBottom: 12 }}>
        <Search size={14} color="var(--muted)" style={{ position: "absolute", left: 12, top: 12 }} />
        <input className="pgs-input" style={{ paddingLeft: 32 }} placeholder="ค้นหาชื่อ, Facebook หรือไอดีเกม..." value={q} onChange={e => setQ(e.target.value)} />
      </div>
      {list.length === 0 ? <EmptyState text={data.customers.length ? "ไม่พบลูกค้าที่ค้นหา" : "ยังไม่มีลูกค้า"} /> : list.map((c, i) => (
        <div key={c.id} className="pgs-card" style={{ marginBottom: 8, cursor: "pointer" }} onClick={() => openDetail(c)}>
          <div className="pgs-row">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="pgs-mono" style={{ fontSize: 11, color: "var(--muted)", width: 18, textAlign: "center" }}>#{i + 1}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{c.facebook || "ไม่มี Facebook"} · {(c.gameIds || []).filter(g => g.value).length} ไอดีเกม</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {c.facebook && (
              <a href={facebookHref(c.facebook)} target="_blank" rel="noreferrer" title="เปิด Facebook" aria-label="เปิด Facebook" onClick={e => e.stopPropagation()}
                style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 10, background: "rgba(24,119,242,.15)", color: "#4c9aff", flexShrink: 0 }}>
                <ExternalLink size={16} />
              </a>
            )}
            <div style={{ textAlign: "right" }}>
              <div className="pgs-mono" style={{ fontWeight: 700, fontSize: 13, color: "var(--green)" }}>฿{fmtMoneyExact(c._spent)}</div>
              <div style={{ fontSize: 10, color: "var(--muted)" }}>ยอดซื้อสะสม</div>
            </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
