import { useState, useEffect, useMemo } from "react";
import { Package, Layers3, Search, Check, Plus, X } from "lucide-react";
import { genId, pokemonAttributeKey } from "../utils.js";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import SubHeader from "./SubHeader.jsx";
import EmptyState from "./EmptyState.jsx";
import StockModal from "./StockModal.jsx";

// Excel screenshots from Pokémon GO are tall phone captures. Keep only the
// upper Pokémon artwork area so the imported product photo is not centered on
// the HP/weight/height statistics when shown in the shop. Other image shapes
// (square or landscape photos) are preserved unchanged.
async function cropPokemonScreenshot(dataUrl) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h || h < w * 1.5) return resolve(dataUrl);
        const top = Math.round(h * 0.06);
        const bottom = Math.min(h, Math.round(h * 0.39));
        const cropH = bottom - top;
        if (cropH <= 0) return resolve(dataUrl);
        // Crop the Pokémon artwork first, then cap the imported image at 850px
        // on its longest side while preserving its aspect ratio.
        const scale = Math.min(1, 850 / Math.max(w, cropH));
        const outW = Math.max(1, Math.round(w * scale));
        const outH = Math.max(1, Math.round(cropH * scale));
        const canvas = document.createElement("canvas");
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(dataUrl);
        ctx.drawImage(img, 0, top, w, cropH, 0, 0, outW, outH);
        resolve(canvas.toDataURL("image/jpeg", 0.92));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function StockAddPage({ data, onSave, back }) {
  const [accountId, setAccountId] = useState(data.gameAccounts?.[0]?.id || "");
  const [selectedProductCode, setSelectedProductCode] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [importRows, setImportRows] = useState([]);
  const [importFileName, setImportFileName] = useState("");
  const [importError, setImportError] = useState("");
  const [importing, setImporting] = useState(false);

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

  const readImportFile = async file => {
    setImportError("");
    setImportRows([]);
    setImportFileName(file?.name || "");
    if (!file) return;
    if (!accountId) { setImportError("กรุณาเลือกไอดีเกมก่อนนำเข้า"); return; }
    if (!/\.xlsx$/i.test(file.name)) { setImportError("รองรับไฟล์ .xlsx เท่านั้น"); return; }
    try {
      const workbook = new ExcelJS.Workbook();

      // ExcelJS 4.4.0 can crash on valid XLSX drawings written with a default
      // spreadsheetDrawing namespace (for example, files saved by openpyxl).
      // Normalize those drawing element names to the xdr: prefix before loading.
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const drawingFiles = Object.keys(zip.files).filter(path =>
        /^xl\/drawings\/drawing\d+\.xml$/i.test(path)
      );
      for (const path of drawingFiles) {
        const entry = zip.file(path);
        if (!entry) continue;
        let xml = await entry.async("string");
        if (!/<wsDr\b/.test(xml) || !/spreadsheetDrawing/.test(xml)) continue;
        xml = xml.replace(
          /<(\/?)([A-Za-z_][\w.-]*)(?=[\s/>])/g,
          (match, closing, tag) => tag.includes(":")
            ? match
            : `<${closing}xdr:${tag}`
        );
        xml = xml.replace(
          /<xdr:wsDr\b([^>]*)>/,
          (match, attrs) => `<xdr:wsDr${attrs} xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing">`
        );
        zip.file(path, xml);
      }
      // Remove legacy cell comments and their VML drawing. ExcelJS may throw
      // while parsing comments created by some spreadsheet generators.
      const commentFiles = Object.keys(zip.files).filter(path =>
        /^xl\/(comments\/.*\.xml|drawings\/commentsDrawing.*\.vml)$/i.test(path)
      );
      for (const path of commentFiles) zip.remove(path);

      for (const path of Object.keys(zip.files).filter(path =>
        /^xl\/worksheets\/_rels\/sheet\d+\.xml\.rels$/i.test(path)
      )) {
        const entry = zip.file(path);
        if (!entry) continue;
        let rels = await entry.async("string");
        rels = rels.replace(/<Relationship\b(?=[^>]*(?:comments|vmlDrawing))[^>]*\/?>/gi, "");
        zip.file(path, rels);
      }

      const contentTypes = zip.file("[Content_Types].xml");
      if (contentTypes) {
        let xml = await contentTypes.async("string");
        xml = xml.replace(/<Override\b(?=[^>]*ContentType="[^"]*comments)[^>]*\/?>/gi, "");
        xml = xml.replace(/<Default\b(?=[^>]*Extension="vml")[^>]*\/?>/gi, "");
        zip.file("[Content_Types].xml", xml);
      }

      const normalizedFile = await zip.generateAsync({ type: "arraybuffer" });
      await workbook.xlsx.load(normalizedFile);
      const sheet = workbook.getWorksheet("นำเข้าสินค้า") || workbook.worksheets[0];
      if (!sheet) throw new Error("ไม่พบชีตข้อมูลสินค้าในไฟล์");
      // รองรับ Template เดิม 7 คอลัมน์ และคอลัมน์ที่ 8 สำหรับความแรร์
      const headers = ["ชื่อ Pokémon", "ประเภท", "พื้นหลัง", "ขนาด", "ราคา", "จำนวน", "รูปภาพสินค้า"];
      const actualHeaders = headers.map((_, i) => String(sheet.getCell(1, i + 1).value || "").trim());
      if (headers.some((h, i) => actualHeaders[i] !== h)) {
        throw new Error(`หัวตารางไม่ตรงกับ Template กรุณาใช้ 7 คอลัมน์แรกตามลำดับ: ${headers.join(" / ")}`);
      }
      const rarityHeader = String(sheet.getCell(1, 8).value || "").trim();
      if (rarityHeader && rarityHeader !== "ความแรร์") {
        throw new Error('คอลัมน์ที่ 8 ต้องใช้หัวข้อ "ความแรร์"');
      }

      // ExcelJS links each embedded image to its worksheet anchor. Column G is the image column.
      const imageByRow = new Map();
      const placements = sheet.getImages?.() || [];
      for (const placement of placements) {
        const col = Math.floor(placement.range?.tl?.col ?? -1);
        const row = Math.floor(placement.range?.tl?.row ?? -1) + 1;
        if (col !== 6 || row < 2) continue;
        const media = workbook.model.media?.find(m => String(m.index) === String(placement.imageId));
        if (!media?.buffer) continue;
        const bytes = media.buffer instanceof Uint8Array ? media.buffer : new Uint8Array(media.buffer);
        let binary = "";
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
        const mime = media.extension === "jpg" || media.extension === "jpeg" ? "image/jpeg" : `image/${media.extension || "png"}`;
        imageByRow.set(row, await cropPokemonScreenshot(`data:${mime};base64,${btoa(binary)}`));
      }

      const rows = [];
      for (let row = 2; row <= sheet.rowCount; row++) {
        const get = col => sheet.getCell(row, col).value;
        const name = String(get(1) ?? "").trim();
        if (!name) continue;
        const type = String(get(2) ?? "").trim();
        const backgroundRaw = String(get(3) ?? "").trim();
        const background = ["ไม่มี", "ไม่มีพื้นหลัง", "none", "-"].includes(backgroundRaw.toLowerCase()) ? "ไม่มีพื้นหลัง" : backgroundRaw;
        const size = String(get(4) ?? "").trim();
        const price = Number(get(5) ?? 0);
        const quantity = Number(get(6) ?? 1);
        const rarity = String(get(8) ?? "").trim();
        const productCode = String(get(10) ?? "").trim();
        const lowStockThresholdRaw = get(11);
        const lowStockThreshold = lowStockThresholdRaw === null || lowStockThresholdRaw === undefined || lowStockThresholdRaw === ""
          ? 2 : Number(lowStockThresholdRaw);
        const errors = [];
        if (!(data.pokemonCategories?.type || ["ปกติ", "Shiny"]).includes(type)) errors.push(type ? `ไม่พบประเภท “${type}” ในตั้งค่า` : "กรุณาระบุประเภท");
        if (!(data.pokemonCategories?.rarity || []).includes(rarity)) errors.push(rarity ? `ไม่พบความแรร์ “${rarity}” ในตั้งค่า` : "กรุณาระบุความแรร์ (คอลัมน์ที่ 8)");
        if (!(data.pokemonCategories?.background || ["ไม่มีพื้นหลัง"]).includes(background)) errors.push(background ? `ไม่พบพื้นหลัง “${background}” ในตั้งค่า` : "กรุณาระบุพื้นหลัง");
        if (!(data.pokemonCategories?.size || ["ปกติ", "XXL", "XXS"]).includes(size)) errors.push(size ? `ไม่พบขนาด “${size}” ในตั้งค่า` : "กรุณาระบุขนาด");
        if (!Number.isFinite(price) || price < 0) errors.push("ราคาไม่ถูกต้อง");
        if (!Number.isFinite(quantity) || quantity < 0) errors.push("จำนวนไม่ถูกต้อง");
        if (!Number.isFinite(lowStockThreshold) || lowStockThreshold < 0) errors.push("ค่าแจ้งเตือนสต๊อกไม่ถูกต้อง");
        const item = {
          id: genId(), name, pokemonType: type, pokemonRarity: rarity, pokemonBackground: background,
          pokemonSize: size, variants: [], quantity: Math.floor(quantity), lowStockThreshold: Math.floor(lowStockThreshold),
          productCode, photoDataUrl: imageByRow.get(row) || "", price,
        };
        item.variants = [pokemonAttributeKey(item)];
        const exportedAccountName = String(get(9) ?? "").trim();
        const matchedAccount = exportedAccountName
          ? accounts.find(account => (account.name || "ไม่ระบุชื่อไอดี") === exportedAccountName)
          : null;
        const destinationAccountId = matchedAccount?.id || accountId;
        const destinationStock = accounts.find(account => account.id === destinationAccountId)?.stock || [];
        const duplicate = productCode
          ? destinationStock.some(existing => existing.productCode === productCode)
          : destinationStock.some(existing =>
              (existing.name || "").trim().toLowerCase() === name.toLowerCase() &&
              (existing.variants || ["normal"])[0] === item.variants[0]
            );
        if (duplicate) errors.push("มีสินค้านี้ในไอดีปลายทางแล้ว");
        rows.push({ row, item, errors, accountId: destinationAccountId, accountName: matchedAccount?.name || targetAccount?.name || "ไอดีที่เลือก" });
      }
      if (!rows.length) throw new Error("ไม่พบรายการสินค้า กรุณาใส่ข้อมูลตั้งแต่แถวที่ 2 เป็นต้นไป");
      setImportRows(rows);
    } catch (error) {
      setImportError(error?.message || "อ่านไฟล์ Excel ไม่สำเร็จ");
    }
  };

  const confirmImport = () => {
    const validRows = importRows.filter(row => row.errors.length === 0);
    if (!validRows.length || !accountId) return;
    setImporting(true);
    try {
      validRows.forEach(({ item, accountId: destinationAccountId }) => onSave(destinationAccountId || accountId, item));
      setImportRows([]);
      setImportFileName("");
      back();
    } finally {
      setImporting(false);
    }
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
              setImportRows([]);
              setImportFileName("");
              setImportError("");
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
          <section className="pgs-card" style={{ padding: 14, marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <Layers3 size={17} color="var(--yellow)" />
              <strong style={{ fontSize: 13 }}>นำเข้าสินค้าจาก Excel</strong>
            </div>
            <div style={{ color: "var(--muted)", fontSize: 11, lineHeight: 1.6, marginBottom: 10 }}>
              เพิ่ม Pokémon หลายรายการจาก Excel พร้อมรูปภาพสินค้าได้ และหากเป็นไฟล์ที่ส่งออกจากระบบ ระบบจะจับคู่ไอดีเกมจากชื่อไอดีให้อัตโนมัติ
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <a className="pgs-btn pgs-btn-outline" href="/Pokemon_Stock_Import_Template.xlsx" download="Pokemon_Stock_Import_Template.xlsx" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}>ดาวน์โหลด Template Excel</a>
              <label className="pgs-btn pgs-btn-primary" style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
                เลือกไฟล์ Excel (.xlsx)
                <input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" style={{ display: "none" }} onChange={e => readImportFile(e.target.files?.[0])} />
              </label>
            </div>
            {importFileName && <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}>ไฟล์: {importFileName}</div>}
            {importError && <div role="alert" style={{ marginTop: 10, color: "#ff7777", fontSize: 12 }}>{importError}</div>}
            {importRows.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center", marginBottom: 8 }}>
                  <strong style={{ fontSize: 12 }}>ตรวจสอบก่อนนำเข้า {importRows.length} รายการ</strong>
                  <span style={{ fontSize: 11, color: "var(--muted)" }}>พร้อม {importRows.filter(r => !r.errors.length).length} · มีปัญหา {importRows.filter(r => r.errors.length).length}</span>
                </div>
                <div style={{ maxHeight: 300, overflow: "auto", border: "1px solid var(--border)", borderRadius: 9 }}>
                  {importRows.map(({ row, item, errors, accountName }) => (
                    <div key={row} style={{ display: "flex", alignItems: "center", gap: 9, padding: 9, borderBottom: "1px solid var(--border)", opacity: errors.length ? .65 : 1 }}>
                      {item.photoDataUrl ? <img src={item.photoDataUrl} alt="" style={{ width: 42, height: 42, borderRadius: 7, objectFit: "cover" }} /> : <div style={{ width: 42, height: 42, borderRadius: 7, background: "var(--surface-2)", display: "grid", placeItems: "center", color: "var(--muted)", fontSize: 9 }}>ไม่มีรูป</div>}
                      <div style={{ flex: 1, minWidth: 0, fontSize: 11 }}>
                        <strong>{item.name}</strong><div style={{ color: "var(--muted)" }}>{item.pokemonType} · {item.pokemonBackground} · {item.pokemonSize} · {item.quantity} ตัว · ฿{item.price}</div>
                        <div style={{ color: "var(--muted)" }}>ไอดีปลายทาง: {accountName || "ไอดีที่เลือก"}</div>
                        {errors.map(err => <div key={err} style={{ color: "#ff7777" }}>{err}</div>)}
                      </div>
                      <span style={{ fontSize: 10, color: errors.length ? "#ff7777" : "#5bd49a" }}>{errors.length ? "ตรวจสอบ" : "พร้อม"}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button type="button" className="pgs-btn pgs-btn-primary" disabled={importing || !importRows.some(r => !r.errors.length)} onClick={confirmImport} style={{ flex: 1 }}>ยืนยันนำเข้า {importRows.filter(r => !r.errors.length).length} รายการ</button>
                  <button type="button" className="pgs-btn pgs-btn-outline" disabled={importing} onClick={() => { setImportRows([]); setImportFileName(""); setImportError(""); }}>ยกเลิก</button>
                </div>
                <div style={{ color: "var(--muted)", fontSize: 10, lineHeight: 1.5, marginTop: 7 }}>รายการที่มีข้อผิดพลาดจะไม่ถูกนำเข้า ส่วนรายการที่พร้อมจะบันทึกลงไอดีเกมที่เลือก</div>
              </div>
            )}
          </section>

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
            onSave={item => { onSave(accountId, item); back(); }}
          />
        </>
      )}
    </div>
  );
}
