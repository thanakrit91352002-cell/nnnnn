import { useMemo, useState } from "react";
import { Search, Package, AlertTriangle, Image as ImageIcon, FileDown } from "lucide-react";
import ExcelJS from "exceljs";
import { clamp0, variantLabel, pokemonAttributeKey, fmtMoney } from "../utils.js";
import EmptyState from "./EmptyState.jsx";
import SubHeader from "./SubHeader.jsx";

function dataUrlToBase64(dataUrl) {
  const match = String(dataUrl || "").match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/i);
  if (!match) return null;
  return { extension: match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase(), base64: match[2] };
}

export default function StockTab({ data, openEdit, back }) {
  const [q, setQ] = useState("");
  const [accountFilter, setAccountFilter] = useState("all");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const items = useMemo(() => (data.gameAccounts || []).flatMap(account =>
    (account.stock || []).map(item => ({ ...item, accountId: account.id, accountName: account.name || "ไม่ระบุชื่อไอดี" }))
  ), [data.gameAccounts]);
  const filtered = items.filter(item =>
    (accountFilter === "all" || item.accountId === accountFilter) &&
    (!q || `${item.name} ${item.productCode || ""} ${item.accountName}`.toLowerCase().includes(q.toLowerCase()))
  );
  const units = items.reduce((sum, item) => sum + clamp0(item.quantity), 0);
  const low = items.filter(item => clamp0(item.quantity) <= (item.lowStockThreshold ?? 2)).length;

  const exportExcel = async () => {
    if (!items.length || exporting) return;
    setExporting(true);
    setExportError("");
    try {
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Pokémon Stock";
      workbook.created = new Date();
      const sheet = workbook.addWorksheet("นำเข้าสินค้า");
      sheet.columns = [
        { header: "ชื่อ Pokémon", key: "name", width: 28 },
        { header: "ประเภท", key: "type", width: 16 },
        { header: "พื้นหลัง", key: "background", width: 18 },
        { header: "ขนาด", key: "size", width: 12 },
        { header: "ราคา", key: "price", width: 14 },
        { header: "จำนวน", key: "quantity", width: 12 },
        { header: "รูปภาพสินค้า", key: "image", width: 18 },
        { header: "ความแรร์", key: "rarity", width: 16 },
        { header: "ไอดีเกม", key: "account", width: 24 },
        { header: "รหัสสินค้า", key: "productCode", width: 20 },
        { header: "แจ้งเตือนเมื่อเหลือ", key: "lowStockThreshold", width: 20 },
      ];
      sheet.getRow(1).font = { bold: true };
      for (const item of items) {
        const row = sheet.addRow({
          name: item.name || "",
          type: item.pokemonType || "",
          background: item.pokemonBackground || "ไม่มีพื้นหลัง",
          size: item.pokemonSize || "",
          price: Number(item.price) || 0,
          quantity: Number(item.quantity) || 0,
          rarity: item.pokemonRarity || "",
          account: item.accountName,
          productCode: item.productCode || "",
          lowStockThreshold: item.lowStockThreshold ?? 2,
        });
        row.height = item.photoDataUrl ? 58 : 22;
        if (item.photoDataUrl) {
          const image = dataUrlToBase64(item.photoDataUrl);
          if (image) {
            const imageId = workbook.addImage({ base64: image.base64, extension: image.extension });
            sheet.addImage(imageId, { tl: { col: 6, row: row.number - 1 }, br: { col: 7, row: row.number } });
          }
        }
      }
      sheet.views = [{ state: "frozen", ySplit: 1 }];
      sheet.autoFilter = { from: "A1", to: "K1" };
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Pokemon_Stock_Export_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setExportError(error?.message || "ส่งออก Excel ไม่สำเร็จ");
    } finally {
      setExporting(false);
    }
  };

  return <div>
    <SubHeader title="สต๊อก Pokémon" back={back} />
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
      <button type="button" className="pgs-btn pgs-btn-primary" onClick={exportExcel} disabled={!items.length || exporting} style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
        <FileDown size={15} /> {exporting ? "กำลังส่งออก..." : "ส่งออกสินค้าทั้งหมด Excel"}
      </button>
    </div>
    {exportError && <div role="alert" style={{ color: "#ff7777", fontSize: 12, marginBottom: 10 }}>{exportError}</div>}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, marginBottom: 12 }}>
      <div className="pgs-statcard"><div style={{ color: "var(--muted)", fontSize: 10 }}>รายการสินค้า</div><strong className="pgs-mono" style={{ display: "block", fontSize: 19, marginTop: 5 }}>{items.length}</strong></div>
      <div className="pgs-statcard"><div style={{ color: "var(--muted)", fontSize: 10 }}>จำนวนคงเหลือ</div><strong className="pgs-mono" style={{ display: "block", fontSize: 19, marginTop: 5 }}>{units}</strong></div>
      <div className="pgs-statcard"><div style={{ color: "var(--muted)", fontSize: 10 }}>ใกล้หมด</div><strong className="pgs-mono" style={{ display: "block", fontSize: 19, marginTop: 5, color: low ? "var(--red)" : "var(--green)" }}>{low}</strong></div>
    </div>
    {items.length > 0 && <>
      <div style={{ position: "relative", marginBottom: 8 }}>
        <Search size={14} color="var(--muted)" style={{ position: "absolute", left: 12, top: 12 }} />
        <input className="pgs-input" style={{ paddingLeft: 32 }} placeholder="ค้นหาชื่อ Pokémon / รหัสสินค้า / ไอดี..." value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <select className="pgs-input" style={{ marginBottom: 12 }} value={accountFilter} onChange={e => setAccountFilter(e.target.value)}>
        <option value="all">แสดงสต๊อกจากทุกไอดี</option>
        {(data.gameAccounts || []).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
    </>}
    {filtered.length === 0 ? <EmptyState text={items.length ? "ไม่พบสต๊อกที่ค้นหา" : "ยังไม่มีสต๊อก Pokémon กดเพิ่มสต๊อกเพื่อเริ่มต้น"} /> :
      filtered.map(item => {
        const isLow = clamp0(item.quantity) <= (item.lowStockThreshold ?? 2);
        return <div key={`${item.accountId}-${item.id}`} className="pgs-card" style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8, cursor: "pointer" }} onClick={() => openEdit(item.accountId, item)}>
          {item.photoDataUrl ? <img src={item.photoDataUrl} alt={item.name} style={{ width: 54, height: 54, borderRadius: 9, objectFit: "cover", border: "1px solid var(--border)", flexShrink: 0 }} /> :
            <div style={{ width: 54, height: 54, borderRadius: 9, background: "var(--surface2)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><ImageIcon size={18} color="var(--muted)" /></div>}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{item.name}</div>
            <div style={{ color: "var(--muted)", fontSize: 10, marginTop: 3 }}>{variantLabel(data, pokemonAttributeKey(item))} {item.productCode ? <span className="pgs-mono" style={{ color: "var(--yellow)" }}>#{item.productCode}</span> : null}</div>
            <div style={{ color: "var(--muted)", fontSize: 10, marginTop: 3 }}><Package size={10} style={{ verticalAlign: "middle" }} /> {item.accountName}</div>
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div className="pgs-mono" style={{ fontWeight: 800, fontSize: 17, color: isLow ? "var(--red)" : "var(--text)" }}>{item.quantity}</div>
            {isLow && <div style={{ color: "var(--red)", fontSize: 10 }}><AlertTriangle size={10} style={{ verticalAlign: "middle" }} /> ใกล้หมด</div>}
            {Number(item.price) > 0 && <div className="pgs-mono" style={{ color: "var(--muted)", fontSize: 10 }}>฿{fmtMoney(item.price)}</div>}
          </div>
        </div>;
      })
    }
  </div>;
}
