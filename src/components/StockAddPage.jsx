import { useState, useEffect, useMemo } from "react";
import { Package, Layers3, Search } from "lucide-react";
import { genId } from "../utils.js";
import SubHeader from "./SubHeader.jsx";
import EmptyState from "./EmptyState.jsx";
import StockModal from "./StockModal.jsx";

export default function StockAddPage({ data, onSave, back }) {
  const [accountId, setAccountId] = useState(data.gameAccounts?.[0]?.id || "");
  const [selectedProductCode, setSelectedProductCode] = useState("");
  const [productSearch, setProductSearch] = useState("");
  useEffect(() => {
    if (!data.gameAccounts?.some(a => a.id === accountId)) {
      setAccountId(data.gameAccounts?.[0]?.id || "");
    }
  }, [data.gameAccounts, accountId]);

  const accounts = data.gameAccounts || [];
  // ทะเบียนสินค้ากลาง: สินค้าชื่อ+รูปแบบเดียวกันใช้รหัสเดียวกันทุกไอดี
  const catalog = useMemo(() => {
    const byCode = new Map();
    accounts.forEach(account => {
      (account.stock || []).forEach(item => {
        const code = item.productCode || `${(item.name || "").trim().toLowerCase()}|${(item.variants || ["normal"])[0]}`;
        if (!byCode.has(code)) byCode.set(code, { ...item, productCode: item.productCode || "", sources: [] });
        byCode.get(code).sources.push(account.name || "ไม่ระบุชื่อไอดี");
      });
    });
    return [...byCode.values()];
  }, [accounts]);

  // แสดงเฉพาะสินค้าที่ไอดีปลายทางยังไม่มี เพื่อป้องกันการสร้างสต๊อกซ้ำในไอดีเดียวกัน
  const availableProducts = catalog.filter(product =>
    !accounts.find(a => a.id === accountId)?.stock?.some(item =>
      product.productCode
        ? item.productCode === product.productCode
        : (item.name || "").trim().toLowerCase() === (product.name || "").trim().toLowerCase()
          && (item.variants || ["normal"])[0] === (product.variants || ["normal"])[0]
    )
  );
  const normalizedSearch = productSearch.trim().toLowerCase();
  const searchedProducts = availableProducts.filter(product =>
    !normalizedSearch ||
    `${product.productCode || ""} ${product.name || ""} ${(product.sources || []).join(" ")}`
      .toLowerCase()
      .includes(normalizedSearch)
  );
  const selectedProduct = availableProducts.find(p => (p.productCode || `${(p.name || "").trim().toLowerCase()}|${(p.variants || ["normal"])[0]}`) === selectedProductCode);

  useEffect(() => {
    if (selectedProductCode && !availableProducts.some(p =>
      (p.productCode || `${(p.name || "").trim().toLowerCase()}|${(p.variants || ["normal"])[0]}`) === selectedProductCode
    )) setSelectedProductCode("");
  }, [accountId, selectedProductCode, data.gameAccounts]);

  const initialItem = selectedProduct ? {
    ...selectedProduct,
    id: genId(),
    quantity: 1,
  } : null;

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
    {accounts.length > 0 && <>
      <div className="pgs-card" style={{ padding: 14, marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Layers3 size={16} color="var(--yellow)" />
          <strong style={{ fontSize: 13 }}>เลือกจากสินค้าที่มีอยู่แล้ว (ไม่บังคับ)</strong>
        </div>
        <div style={{ position: "relative", marginBottom: 8 }}>
          <Search size={14} color="var(--muted)" style={{ position: "absolute", left: 12, top: 12 }} />
          <input
            className="pgs-input"
            style={{ paddingLeft: 34 }}
            value={productSearch}
            onChange={e => setProductSearch(e.target.value)}
            placeholder="ค้นหาด้วยรหัสสินค้า เช่น A014 หรือชื่อ Pokémon..."
          />
        </div>
        <select className="pgs-input" value={selectedProductCode} onChange={e => setSelectedProductCode(e.target.value)}>
          <option value="">＋ เพิ่ม Pokémon เป็นสินค้าใหม่</option>
          {searchedProducts.map(product => {
            const key = product.productCode || `${(product.name || "").trim().toLowerCase()}|${(product.variants || ["normal"])[0]}`;
            return <option key={key} value={key}>
              {product.name}{product.productCode ? ` (${product.productCode})` : ""} — มีใน ${product.sources.join(", ")}
            </option>;
          })}
        </select>
        <div style={{ color: "var(--muted)", fontSize: 11, lineHeight: 1.5, marginTop: 7 }}>
          เลือกสินค้าที่เคยมีในไอดีอื่นเพื่อเพิ่มเข้าสต๊อกไอดีนี้ได้เลย ระบบจะใช้รหัสสินค้าเดิม แต่บันทึกจำนวนแยกตามไอดี
        </div>
      </div>
      <StockModal
        key={`${accountId}-${selectedProductCode || "new"}`}
        embedded
        mode="add"
        item={initialItem}
        data={data}
        onClose={back}
        onSave={item => onSave(accountId, item)}
      />
    </>}
  </div>;
}
