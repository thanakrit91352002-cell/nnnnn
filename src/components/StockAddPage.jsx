import { useState, useEffect } from "react";
import { Package } from "lucide-react";
import SubHeader from "./SubHeader.jsx";
import EmptyState from "./EmptyState.jsx";
import StockModal from "./StockModal.jsx";

export default function StockAddPage({ data, onSave, back }) {
  const [accountId, setAccountId] = useState(data.gameAccounts?.[0]?.id || "");
  useEffect(() => {
    if (!data.gameAccounts?.some(a => a.id === accountId)) {
      setAccountId(data.gameAccounts?.[0]?.id || "");
    }
  }, [data.gameAccounts, accountId]);
  const accounts = data.gameAccounts || [];

  return <div>
    <SubHeader title="เพิ่มสต๊อก Pokémon" back={back} />
    <div className="pgs-card" style={{ padding: 14, marginBottom: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <Package size={17} color="var(--yellow)" />
        <strong style={{ fontSize: 13 }}>เลือกไอดีเกมที่จะเก็บ Pokémon</strong>
      </div>
      {accounts.length ? (
        <select className="pgs-input" value={accountId} onChange={e => setAccountId(e.target.value)}>
          {accounts.map(a => <option key={a.id} value={a.id}>{a.name || "ไม่ระบุชื่อไอดี"}</option>)}
        </select>
      ) : <EmptyState text="ยังไม่มีไอดีเกม กรุณาเพิ่มไอดีเกมก่อนเพิ่มสต๊อก" />}
    </div>
    {accounts.length > 0 && <StockModal
      embedded
      mode="add"
      item={null}
      data={data}
      onClose={back}
      onSave={item => onSave(accountId, item)}
    />}
  </div>;
}
