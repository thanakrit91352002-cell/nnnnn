import { useState } from "react";
import {
  Package,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Download,
  Clock,
  Coins,
  AlertTriangle,
  Wallet,
  ArrowUpRight,
  Sparkles,
  ShoppingBag,
  ExternalLink,
} from "lucide-react";
import { ORDER_TYPES } from "../constants.js";
import { fmtMoney, fmtMoneyExact, daysBetween, orderIncomeValue } from "../utils.js";
import StatusDot from "./StatusDot.jsx";
import StatCard from "./StatCard.jsx";
import EmptyState from "./EmptyState.jsx";

const PERIODS = {
  today: { label: "วันนี้" },
  month: { label: "เดือนนี้" },
  year: { label: "ปีนี้" },
};

const sectionStyle = {
  display: "flex", alignItems: "center", justifyContent: "space-between",
  margin: "22px 2px 10px",
};
const sectionTitleStyle = {
  margin: 0, fontSize: 12, fontWeight: 800, letterSpacing: ".06em",
  color: "var(--muted)",
};
const actionCardStyle = {
  display: "flex", alignItems: "center", gap: 10, width: "100%",
  textAlign: "left", cursor: "pointer", marginTop: 9,
};

export default function Dashboard({ data, stats, custName, accName, goTab, openDetail, onGoTrade }) {
  const [period, setPeriod] = useState("today");
  const recentOrders = data.orders.filter(o => !o.cancelled).slice(0, 4);

  const income = period === "today" ? stats.incomeToday : period === "month" ? stats.incomeMonth : stats.incomeYear;
  const expense = period === "today" ? stats.expenseToday : period === "month" ? stats.expenseMonth : stats.expenseYear;
  const profit = period === "today" ? stats.profitToday : period === "month" ? stats.profitMonth : stats.profitYear;

  const daysSinceBackup = data.settings.lastBackupAt ? daysBetween(data.settings.lastBackupAt, new Date().toISOString()) : null;
  const spreadsheetId = data.settings?.google?.spreadsheetId;
  // Resolve relative to the app URL so the catalog also works when deployed
  // under a sub-path (for example GitHub Pages project sites).
  const catalogUrl = new URL("catalog.html", window.location.href);
  if (spreadsheetId) catalogUrl.searchParams.set("sheet", spreadsheetId);
  const needsBackup = daysSinceBackup === null ? data.orders.length + data.customers.length > 0 : daysSinceBackup >= 7;
  const moneyColor = profit >= 0 ? "var(--green)" : "var(--red)";

  return (
    <div style={{ paddingBottom: 18 }}>
      <div style={{
        position: "relative", overflow: "hidden", padding: "20px 18px", marginBottom: 16,
        borderRadius: 20, border: "1px solid rgba(155,123,255,.28)",
        background: "radial-gradient(circle at 90% 5%, rgba(155,123,255,.20), transparent 42%), linear-gradient(135deg,#15121d,#101010 72%)",
        boxShadow: "0 16px 40px -24px rgba(80,50,150,.55)",
      }}>
        <div style={{ position: "absolute", right: -20, top: -28, opacity: .10, transform: "rotate(-14deg)" }}>
          <Sparkles size={130} />
        </div>
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--yellow)", fontSize: 10, fontWeight: 800, letterSpacing: ".12em", textTransform: "uppercase" }}>
            <Sparkles size={13} /> SHOP OVERVIEW
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 5, lineHeight: 1.25 }}>ภาพรวมร้านค้า</div>
          <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 5 }}>จัดการร้านและติดตามผลประกอบการได้ในหน้าเดียว</div>
          <div style={{ display: "flex", gap: 8, marginTop: 15 }}>
            <button onClick={() => goTab("orders")} className="pgs-btn pgs-btn-primary" style={{ fontSize: 12, padding: "9px 13px" }}>
              <ShoppingBag size={14} /> ดูออเดอร์
            </button>
            <a
              href={catalogUrl.toString()}
              target="_blank"
              rel="noopener noreferrer"
              title={spreadsheetId ? "เปิดหน้าแสดงสินค้า" : "เปิดหน้าแคตตาล็อกเพื่อตั้งค่า Google Sheets"}
              className="pgs-btn pgs-btn-outline"
              style={{ fontSize: 12, padding: "9px 13px", textDecoration: "none" }}
            >
              <ExternalLink size={14} /> ดูสินค้า
            </a>
            <button onClick={() => goTab("accounts")} className="pgs-btn pgs-btn-outline" style={{ fontSize: 12, padding: "9px 13px" }}>
              <Package size={14} /> จัดการสต๊อก
            </button>
          </div>
        </div>
      </div>

      {needsBackup && (
        <button onClick={() => goTab("settings")} className="pgs-card" style={{ ...actionCardStyle, marginTop: 0, marginBottom: 14, borderColor: "rgba(255,203,5,.38)", background: "linear-gradient(110deg,rgba(255,203,5,.08),var(--surface))" }}>
          <div style={{ width: 36, height: 36, borderRadius: 12, display: "grid", placeItems: "center", background: "rgba(255,203,5,.12)" }}>
            <Download size={17} color="var(--yellow)" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 12, color: "var(--yellow)" }}>{daysSinceBackup === null ? "ยังไม่เคยสำรองข้อมูล" : `ไม่ได้สำรองข้อมูลมา ${daysSinceBackup} วันแล้ว`}</div>
            <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 3 }}>แนะนำให้ Backup เพื่อป้องกันข้อมูลสูญหาย</div>
          </div>
          <ChevronRight size={17} color="var(--muted)" />
        </button>
      )}

      <div style={sectionStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ width: 4, height: 17, borderRadius: 9, background: "var(--yellow)" }} />
          <div style={sectionTitleStyle}>ภาพรวมรายรับรายจ่าย</div>
        </div>
        <div style={{ display: "flex", gap: 4, padding: 3, borderRadius: 999, background: "var(--surface2)", border: "1px solid var(--border)" }}>
          {Object.entries(PERIODS).map(([k, v]) => (
            <button key={k} className={"pgs-chip" + (period === k ? " active" : "")} onClick={() => setPeriod(k)} style={{ padding: "5px 9px", fontSize: 10, border: "none" }}>{v.label}</button>
          ))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
        <StatCard icon={TrendingUp} label={`รายรับ / กำไรเติมเหรียญ${PERIODS[period].label}`} value={`฿${fmtMoneyExact(income)}`} color="var(--green)" />
        <StatCard icon={TrendingDown} label={`รายจ่าย${PERIODS[period].label}`} value={`฿${fmtMoneyExact(expense)}`} color="var(--red)" />
      </div>

      <div style={{ ...sectionStyle, marginTop: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ width: 4, height: 17, borderRadius: 9, background: "var(--green)" }} />
          <div style={sectionTitleStyle}>ผลประกอบการ</div>
        </div>
      </div>
      <div className="pgs-card" style={{ padding: 16, background: "linear-gradient(120deg,rgba(51,196,129,.09),transparent 75%),var(--surface)" }}>
        <div className="pgs-row">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--muted)", fontSize: 11, fontWeight: 600 }}><Wallet size={14} /> กำไรสุทธิ · {PERIODS[period].label}</div>
            <div className="pgs-mono pgs-display" style={{ fontSize: 27, fontWeight: 800, color: moneyColor, marginTop: 5, lineHeight: 1.2 }}>฿{fmtMoneyExact(profit)}</div>
          </div>
          <div style={{ width: 42, height: 42, borderRadius: 14, display: "grid", placeItems: "center", background: profit >= 0 ? "rgba(51,196,129,.13)" : "rgba(255,84,112,.13)" }}>
            <ArrowUpRight size={21} color={moneyColor} />
          </div>
        </div>
        <div style={{ marginTop: 12, height: 4, borderRadius: 9, background: "var(--surface2)", overflow: "hidden" }}>
          <div style={{ width: `${income > 0 ? Math.min(100, Math.max(0, (Math.max(profit, 0) / income) * 100)) : 0}%`, height: "100%", borderRadius: 9, background: "var(--green)", transition: "width .25s ease" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 9, color: "var(--muted)" }}>
          <span>รายรับ ฿{fmtMoneyExact(income)}</span><span>รายจ่าย ฿{fmtMoneyExact(expense)}</span>
        </div>
      </div>

      <div style={sectionStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ width: 4, height: 17, borderRadius: 9, background: "var(--blue)" }} />
          <div style={sectionTitleStyle}>ข้อมูลร้านค้า</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
        <StatCard icon={Coins} label="เงินลงทุนทั้งหมด" value={`฿${fmtMoney(stats.totalInvestment)}`} color="var(--yellow)" />
        <StatCard icon={Package} label="ออเดอร์ทั้งหมด" value={stats.totalOrders} color="var(--blue)" />
      </div>

      <div style={sectionStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ width: 4, height: 17, borderRadius: 9, background: "var(--red)" }} />
          <div style={sectionTitleStyle}>งานที่ต้องติดตาม</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8 }}>
        <button onClick={() => goTab("orders")} className="pgs-statcard" style={{ cursor: "pointer", textAlign: "left", padding: "11px 10px", minWidth: 0 }}>
          <div style={{ fontSize: 10, color: "var(--muted)", lineHeight: 1.35, minHeight: 27 }}>รอชำระ / ค้าง</div>
          <div className="pgs-mono" style={{ fontSize: 21, fontWeight: 800, color: "var(--red)", marginTop: 3 }}>{stats.pendingPayment}</div>
        </button>
        <button onClick={onGoTrade} className="pgs-statcard" style={{ cursor: "pointer", textAlign: "left", padding: "11px 10px", minWidth: 0 }}>
          <div style={{ fontSize: 10, color: "var(--muted)", lineHeight: 1.35, minHeight: 27 }}>รอเทรด</div>
          <div className="pgs-mono" style={{ fontSize: 21, fontWeight: 800, color: "var(--blue)", marginTop: 3 }}>{stats.pendingTrade}</div>
        </button>
        <button onClick={onGoTrade} className="pgs-statcard" style={{ cursor: "pointer", textAlign: "left", padding: "11px 10px", minWidth: 0 }}>
          <div style={{ fontSize: 10, color: "var(--muted)", lineHeight: 1.35, minHeight: 27 }}>ทำ 3 ใจ</div>
          <div className="pgs-mono" style={{ fontSize: 21, fontWeight: 800, color: "var(--yellow)", marginTop: 3 }}>{stats.threeHearts}</div>
        </button>
      </div>

      {stats.totalDue > 0 && (
        <button onClick={() => openDetail({ type: "debt" })} className="pgs-card" style={{ ...actionCardStyle, borderColor: "rgba(255,84,112,.38)" }}>
          <div style={{ width: 36, height: 36, borderRadius: 12, display: "grid", placeItems: "center", background: "rgba(255,84,112,.12)" }}><Wallet size={17} color="var(--red)" /></div>
          <div style={{ flex: 1 }}><div style={{ fontSize: 11, color: "var(--muted)" }}>ยอดค้างชำระรวม</div><div className="pgs-mono" style={{ fontSize: 16, fontWeight: 800, color: "var(--red)", marginTop: 2 }}>฿{fmtMoney(stats.totalDue)}</div></div>
          <ChevronRight size={17} color="var(--muted)" />
        </button>
      )}
      {stats.dueSoonCount > 0 && (
        <button onClick={() => openDetail({ type: "duesoon" })} className="pgs-card" style={{ ...actionCardStyle, borderColor: "rgba(255,203,5,.38)" }}>
          <div style={{ width: 36, height: 36, borderRadius: 12, display: "grid", placeItems: "center", background: "rgba(255,203,5,.12)" }}><Clock size={17} color="var(--yellow)" /></div>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 12, color: "var(--yellow)" }}>รายการใกล้ถึงกำหนด {stats.dueSoonCount} รายการ</div><div style={{ fontSize: 10, color: "var(--muted)", marginTop: 3 }}>ภายใน 7 วัน · แตะเพื่อดูรายละเอียด</div></div>
          <ChevronRight size={17} color="var(--muted)" />
        </button>
      )}
      {stats.lowStockCount > 0 && (
        <button onClick={() => goTab("accounts")} className="pgs-card" style={{ ...actionCardStyle, borderColor: "rgba(255,84,112,.38)" }}>
          <div style={{ width: 36, height: 36, borderRadius: 12, display: "grid", placeItems: "center", background: "rgba(255,84,112,.12)" }}><AlertTriangle size={17} color="var(--red)" /></div>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 12, color: "var(--red)" }}>สต๊อกใกล้หมด {stats.lowStockCount} รายการ</div><div style={{ fontSize: 10, color: "var(--muted)", marginTop: 3 }}>แตะเพื่อจัดการไอดีเกม</div></div>
          <ChevronRight size={17} color="var(--muted)" />
        </button>
      )}

      <div style={{ ...sectionStyle, marginTop: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ width: 4, height: 17, borderRadius: 9, background: "var(--yellow)" }} />
          <div style={sectionTitleStyle}>ออเดอร์ล่าสุด</div>
        </div>
        <button onClick={() => goTab("orders")} style={{ background: "none", border: "none", color: "var(--yellow)", fontSize: 11, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 3 }}>ดูทั้งหมด <ChevronRight size={14} /></button>
      </div>
      {recentOrders.length === 0 ? <EmptyState text="ยังไม่มีออเดอร์" /> : recentOrders.map(o => (
        <div key={o.id} className="pgs-card" style={{ marginBottom: 8, padding: "12px 13px" }}>
          <div className="pgs-row" style={{ gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
              <div style={{ width: 38, height: 38, flexShrink: 0, borderRadius: 12, display: "grid", placeItems: "center", background: "var(--surface2)", fontSize: 19 }}>{ORDER_TYPES[o.type]?.emoji || "📦"}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{custName(o.customerId)}</div>
                <div className="pgs-mono" style={{ fontSize: 10, color: "var(--muted)", marginTop: 3 }}>{o.code}</div>
              </div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <div className="pgs-mono" style={{ fontWeight: 800, fontSize: 12, color: o.type === "topup_coin" ? "var(--green)" : undefined }}>฿{o.type === "topup_coin" ? fmtMoneyExact(orderIncomeValue(o)) : fmtMoney(o.price)}</div>
              <div style={{ marginTop: 4 }}><StatusDot payment={o.paymentStatus} /></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
