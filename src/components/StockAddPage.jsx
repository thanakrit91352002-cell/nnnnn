import { useState, useEffect, useMemo } from "react";
import { Package, Layers3, Search, Check, Plus, X } from "lucide-react";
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
  const targetAccount = accounts.find(a => a.id === accountId);

  // สร้างทะเบียนสินค้ากลางจากสต๊อกของทุกบัญชี
  const catalog = useMemo(() => {
    const byCode = new Map();

    accounts.forEach(account => {
      (account.stock || []).forEach(item => {
        const variant = (item.variants || ["normal"])[0];
        const code = item.productCode ||
          `${(item.name || "").trim().toLowerCase()}|${variant}`;

        if (!byCode.has(code)) {
          byCode.set(code, {
            ...item,
            productCode: item.productCode || "",
            sources: [],
          });
        }

        const entry = byCode.get(code);
        const sourceName = account.name || "ไม่ระบุชื่อไอดี";
        if (!entry.sources.includes(sourceName)) {
          entry.sources.push(sourceName);
        }
      });
    });

    return [...byCode.values()];
  }, [accounts]);

  // ป้องกันการเพิ่มสินค้าซ้ำในบัญชีปลายทาง แต่ยังค้นหาและแสดงสินค้าในบัญชีอื่นได้
  const availableProducts = useMemo(() => {
    const targetStock = targetAccount?.stock || [];

    return catalog.filter(product => !targetStock.some(item => {
      if (product.productCode && item.productCode) {
        return item.productCode === product.productCode;
      }

      const sameName =
        (item.name || "").trim().toLowerCase() ===
        (product.name || "").trim().toLowerCase();
      const sameVariant =
        (item.variants || ["normal"])[0] ===
        (product.variants || ["normal"])[0];

      return sameName && sameVariant;
    }));
  }, [catalog, targetAccount]);

  const normalizedSearch = productSearch.trim().toLocaleLowerCase();

  const searchedProducts = useMemo(() => {
    if (!normalizedSearch) return availableProducts.slice(0, 30);

    return availableProducts
      .filter(product => {
        const searchableText = [
          product.productCode,
          product.name,
          ...(product.sources || []),
        ].filter(Boolean).join(" ").toLocaleLowerCase();

        return searchableText.includes(normalizedSearch);
      })
      .slice(0, 50);
  }, [availableProducts, normalizedSearch]);

  const selectedProduct = availableProducts.find(product => {
    const key = product.productCode ||
      `${(product.name || "").trim().toLowerCase()}|${(product.variants || ["normal"])[0]}`;
    return key === selectedProductCode;
  });

  useEffect(() => {
    if (
      selectedProductCode &&
      !availableProducts.some(product => {
        const key = product.productCode ||
          `${(product.name || "").trim().toLowerCase()}|${(product.variants || ["normal"])[0]}`;
        return key === selectedProductCode;
      })
    ) {
      setSelectedProductCode("");
    }
  }, [accountId, selectedProductCode, availableProducts]);

  const initialItem = selectedProduct
    ? { ...selectedProduct, id: genId(), quantity: 1 }
    : null;

  const selectProduct = product => {
    const key = product.productCode ||
      `${(product.name || "").trim().toLowerCase()}|${(product.variants || ["normal"])[0]}`;
    setSelectedProductCode(key);
  };

  return (
    <div>
      <SubHeader title="เพิ่มสต๊อก Pokémon" back={back} />

      <div className="pgs-card" style={{ padding: 14, marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Package size={17} color="var(--yellow)" />
          <strong style={{ fontSize: 13 }}>เลือกไอดีเกมที่จะเก็บ Pokémon</strong>
        </div>

        {accounts.length ? (
          <select
            className="pgs-input"
            value={accountId}
            onChange={event => {
              setAccountId(event.target.value);
              setSelectedProductCode("");
            }}
          >
            {accounts.map(account => (
              <option key={account.id} value={account.id}>
                {account.name || "ไม่ระบุชื่อไอดี"}
              </option>
            ))}
          </select>
        ) : (
          <EmptyState text="ยังไม่มีไอดีเกม กรุณาเพิ่มไอดีเกมก่อนเพิ่มสต๊อก" />
        )}
      </div>

      {accounts.length > 0 && (
        <>
          <div className="pgs-card" style={{ padding: 14, marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <Layers3 size={16} color="var(--yellow)" />
              <strong style={{ fontSize: 13 }}>
                เลือกจากสินค้าที่มีอยู่แล้ว (ไม่บังคับ)
              </strong>
            </div>

            <div style={{ position: "relative", marginBottom: 10 }}>
              <Search
                size={14}
                color="var(--muted)"
                style={{ position: "absolute", left: 12, top: 13, pointerEvents: "none" }}
              />
              <input
                className="pgs-input"
                style={{ paddingLeft: 34, paddingRight: 36 }}
                value={productSearch}
                onChange={event => {
                  setProductSearch(event.target.value);
                  setSelectedProductCode("");
                }}
                placeholder="พิมพ์รหัสสินค้า หรือชื่อ Pokémon เพื่อค้นหา..."
                autoComplete="off"
              />
              {productSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setProductSearch("");
                    setSelectedProductCode("");
                  }}
                  aria-label="ล้างคำค้นหา"
                  style={{
                    position: "absolute",
                    right: 8,
                    top: 7,
                    width: 28,
                    height: 28,
                    border: 0,
                    borderRadius: 6,
                    background: "transparent",
                    color: "var(--muted)",
                    cursor: "pointer",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* แสดงผลการค้นหาทันทีใต้ช่องค้นหา ไม่ต้องเปิด dropdown */}
            <div
              style={{
                border: "1px solid var(--border, rgba(255,255,255,.12))",
                borderRadius: 10,
                overflow: "hidden",
                maxHeight: 280,
                overflowY: "auto",
              }}
            >
              {searchedProducts.length > 0 ? (
                searchedProducts.map(product => {
                  const key = product.productCode ||
                    `${(product.name || "").trim().toLowerCase()}|${(product.variants || ["normal"])[0]}`;
                  const isSelected = selectedProductCode === key;

                  return (
                    <button
                      type="button"
                      key={key}
                      onClick={() => selectProduct(product)}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        padding: "10px 12px",
                        border: 0,
                        borderBottom: "1px solid var(--border, rgba(255,255,255,.08))",
                        background: isSelected
                          ? "rgba(150, 105, 255, .16)"
                          : "transparent",
                        color: "var(--text, inherit)",
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                    >
                      <span style={{ minWidth: 0 }}>
                        <span style={{ display: "block", fontSize: 13, fontWeight: 600 }}>
                          {product.name || "ไม่ระบุชื่อ Pokémon"}
                          {product.productCode ? ` (${product.productCode})` : ""}
                        </span>
                        <span style={{ display: "block", color: "var(--muted)", fontSize: 11, marginTop: 3 }}>
                          มีใน: {(product.sources || []).join(", ") || "ไม่ระบุบัญชี"}
                        </span>
                      </span>
                      {isSelected && <Check size={17} color="var(--yellow)" />}
                    </button>
                  );
                })
              ) : (
                <div style={{ padding: 14, textAlign: "center", color: "var(--muted)", fontSize: 12 }}>
                  {normalizedSearch
                    ? `ไม่พบ Pokémon ที่ตรงกับ "${productSearch}"`
                    : "ยังไม่มีสินค้าในทะเบียนกลาง"}
                </div>
              )}
            </div>

            {availableProducts.length > 50 && (
              <div style={{ color: "var(--muted)", fontSize: 11, marginTop: 7 }}>
                แสดงสูงสุด 50 รายการ กรุณาพิมพ์คำค้นหาให้เฉพาะเจาะจงขึ้น
              </div>
            )}

            {selectedProduct && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 10,
                  padding: 10,
                  borderRadius: 8,
                  background: "rgba(150, 105, 255, .10)",
                  fontSize: 12,
                }}
              >
                <Check size={15} color="var(--yellow)" />
                <span>
                  เลือกแล้ว: <strong>{selectedProduct.name}</strong>
                  {selectedProduct.productCode ? ` (${selectedProduct.productCode})` : ""}
                </span>
              </div>
            )}

            <div style={{ color: "var(--muted)", fontSize: 11, lineHeight: 1.5, marginTop: 9 }}>
              พิมพ์เพื่อค้นหาได้ทันที รายการจะแสดงใต้ช่องค้นหาโดยไม่ต้องกดเปิดเมนู
              ระบบจะใช้รหัสสินค้าเดิมและบันทึกจำนวนแยกตามไอดี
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
        </>
      )}
    </div>
  );
}
