import { useMemo, useState } from "react";
import { Plus, Search, Package, AlertTriangle, Image as ImageIcon } from "lucide-react";
import { clamp0, variantLabel, pokemonAttributeKey, fmtMoney } from "../utils.js";
import EmptyState from "./EmptyState.jsx";
import SubHeader from "./SubHeader.jsx";

export default function StockTab({ data, openNew, openEdit, back }) {
  const [q, setQ] = useState("");
  const [accountFilter, setAccountFilter] = useState("all");
  const [selectedAccount, setSelectedAccount] = useState(data.gameAccounts?.[0]?.id || "");
  const items = useMemo(() => (data.gameAccounts || []).flatMap(account =>
    (account.stock || []).map(item => ({
      ...item,
      accountId: account.id,
      accountName: account.name || "ไม่ระบุชื่อไอดี",
    }))
  ), [data.gameAccounts]);
  const filtered = items.filter(item =>
    (accountFilter === "all" || item.accountId === accountFilter) &&
    (!q || `${item.name || ""} ${item.productCode || ""} ${item.accountName}`.toLowerCase().includes(q.toLowerCase()))
  );
  const units = items.reduce((sum, item) => sum + clamp0(item.quantity), 0);
  const low = items.filter(item => clamp0(item.quantity) <= (item.lowStockThreshold ?? 2)).length;

  return (
    <div>
      <SubHeader title="สต๊อก Pokémon" back={back} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, marginBottom: 12 }}>
        <div className="pgs-statcard">
          <div style={{ color: "var(--muted)", fontSize: 10 }}>รายการสินค้า</div>
          <strong className="pgs-mono" style={{ display: "block", fontSize: 19, marginTop: 5 }}>{items.length}</strong>
        </div>
        <div className="pgs-statcard">
          <div style={{ color: "var(--muted)", fontSize: 10 }}>จำนวนคงเหลือ</div>
          <strong className="pgs-mono" style={{ display: "block", fontSize: 19, marginTop: 5 }}>{units}</strong>
        </div>
        <div className="pgs-statcard">
          <div style={{ color: "var(--muted)", fontSize: 10 }}>ใกล้หมด</div>
          <strong className="pgs-mono" style={{ display: "block", fontSize: 19, marginTop: 5, color: low ? "var(--red)" : "var(--green)" }}>{low}</strong>
        </div>
      </div>

      <button className="pgs-btn pgs-btn-primary" style={{ width: "100%", marginBottom: 12 }} onClick={() => openNew(selectedAccount)} disabled={!data.gameAccounts?.length}>
        <Plus size={15} /> เพิ่มสต๊อก Pokémon
      </button>
      {(data.gameAccounts || []).length > 0 && (
        <select className="pgs-input" style={{ marginBottom: 12 }} value={selectedAccount} onChange={e => setSelectedAccount(e.target.value)} aria-label="เลือกไอดีสำหรับเพิ่มสต๊อก">
          {(data.gameAccounts || []).map(account => <option key={account.id} value={account.id}>เพิ่มเข้าไอดี: {account.name}</option>)}
        </select>
      )}

      {items.length > 0 && (
        <>
          <div style={{ position: "relative", marginBottom: 8 }}>
            <Search size={14} color="var(--muted)" style={{ position: "absolute", left: 12, top: 12 }} />
            <input className="pgs-input" style={{ paddingLeft: 32 }} placeholder="ค้นหาชื่อ Pokémon / รหัสสินค้า / ไอดี..." value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <select className="pgs-input" style={{ marginBottom: 12 }} value={accountFilter} onChange={e => setAccountFilter(e.target.value)} aria-label="กรองสต๊อกตามไอดีเกม">
            <option value="all">แสดงสต๊อกจากทุกไอดี</option>
            {(data.gameAccounts || []).map(account => <option key={account.id} value={account.id}>{account.name}</option>)}
          </select>
        </>
      )}

      {filtered.length === 0 ? (
        <EmptyState text={items.length ? "ไม่พบสต๊อกที่ค้นหา" : "ยังไม่มีสต๊อก Pokémon กดเพิ่มสต๊อกเพื่อเริ่มต้น"} />
      ) : filtered.map(item => {
        const isLow = clamp0(item.quantity) <= (item.lowStockThreshold ?? 2);
        return (
          <div key={`${item.accountId}-${item.id}`} className="pgs-card" style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8, cursor: "pointer" }} onClick={() => openEdit(item.accountId, item)}>
            {item.photoDataUrl ? (
              <img src={item.photoDataUrl} alt={item.name} style={{ width: 54, height: 54, borderRadius: 9, objectFit: "cover", border: "1px solid var(--border)", flexShrink: 0 }} />
            ) : (
              <div style={{ width: 54, height: 54, borderRadius: 9, background: "var(--surface2)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><ImageIcon size={18} color="var(--muted)" /></div>
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{item.name}</div>
              <div style={{ color: "var(--muted)", fontSize: 10, marginTop: 3 }}>
                {variantLabel(data, pokemonAttributeKey(item))} {item.productCode ? <span className="pgs-mono" style={{ color: "var(--yellow)" }}>#{item.productCode}</span> : null}
              </div>
              <div style={{ color: "var(--muted)", fontSize: 10, marginTop: 3 }}><Package size={10} style={{ verticalAlign: "middle" }} /> {item.accountName}</div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <div className="pgs-mono" style={{ fontWeight: 800, fontSize: 17, color: isLow ? "var(--red)" : "var(--text)" }}>{item.quantity}</div>
              {isLow && <div style={{ color: "var(--red)", fontSize: 10 }}><AlertTriangle size={10} style={{ verticalAlign: "middle" }} /> ใกล้หมด</div>}
              {Number(item.price) > 0 && <div className="pgs-mono" style={{ color: "var(--muted)", fontSize: 10 }}>฿{fmtMoney(item.price)}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
