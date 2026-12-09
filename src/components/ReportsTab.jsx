import { useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid, Legend,
} from "recharts";
import { CalendarDays, TrendingUp, TrendingDown, ShoppingBag, Users, Trophy } from "lucide-react";
import { ORDER_TYPES } from "../constants.js";
import { fmtMoney, fmtMoneyExact, orderPaymentEntries, orderPaidTotal } from "../utils.js";
import EmptyState from "./EmptyState.jsx";
import SubHeader from "./SubHeader.jsx";

const PIE_COLORS = ["#9b7bff", "#12a878", "#6b9cff", "#e65c72", "#e6b85c", "#55c4c8"];
const currentDate = new Date();
const pad = n => String(n).padStart(2, "0");
const currentMonth = `${currentDate.getFullYear()}-${pad(currentDate.getMonth() + 1)}`;
const currentYear = String(currentDate.getFullYear());
const MONTH_NAMES = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const money = n => `฿${fmtMoneyExact(n || 0)}`;

function monthBounds(month) {
  const [y, m] = month.split("-").map(Number);
  return { start: `${month}-01`, end: `${y}-${pad(m)}-${pad(new Date(y, m, 0).getDate())}` };
}
function yearBounds(year) { return { start: `${year}-01-01`, end: `${year}-12-31` }; }
function inRange(date, start, end) { return !!date && date >= start && date <= end; }

export default function ReportsTab({ data, custName, accName, back }) {
  const [mode, setMode] = useState("month");
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const range = mode === "month" ? monthBounds(month) : yearBounds(year);
  const monthYear = month.slice(0, 4);
  const monthNumber = month.slice(5, 7);
  const availableYears = useMemo(() => {
    const years = new Set([currentYear]);
    [...(data.orders || []), ...(data.manualTx || []), ...(data.investmentHistory || [])].forEach(row => {
      const date = String(row.createdAt || row.date || "").slice(0, 4);
      if (/^\d{4}$/.test(date)) years.add(date);
    });
    return [...years].sort((a, b) => Number(b) - Number(a));
  }, [data, currentYear]);

  const report = useMemo(() => {
    const incomeRows = [
      ...data.orders.filter(o => !o.cancelled).flatMap(o => o.type === "topup_coin"
        ? [{ id: `topup-profit-${o.id}`, date: String(o.createdAt || "").slice(0, 10),
            amount: Number(o.profit ?? ((Number(o.price) || 0) - (Number(o.topupCost) || 0))) || 0,
            order: o, customerId: o.customerId, source: "order" }]
        : orderPaymentEntries(o).map((p, i) => ({
            id: `payment-${o.id}-${p.id || i}`, date: p.date, amount: Number(p.amount) || 0,
            order: o, customerId: o.customerId, source: "order",
          }))),
      ...data.manualTx.filter(t => t.type === "income").map(t => ({ id: t.id, date: t.date, amount: Number(t.amount) || 0, source: "manual" })),
    ].filter(r => inRange(r.date, range.start, range.end));
    const expenseRows = [
      ...data.investmentHistory.map(t => ({ id: t.id, date: t.date, amount: Number(t.amount) || 0, source: "investment" })),
      ...data.manualTx.filter(t => t.type === "expense").map(t => ({ id: t.id, date: t.date, amount: Number(t.amount) || 0, source: "manual" })),
    ].filter(r => inRange(r.date, range.start, range.end));

    const income = incomeRows.reduce((s, r) => s + r.amount, 0);
    const expense = expenseRows.reduce((s, r) => s + r.amount, 0);
    const periodOrders = data.orders.filter(o => !o.cancelled && (o.createdAt || "").slice(0, 10) >= range.start && (o.createdAt || "").slice(0, 10) <= range.end);

    const chartMap = {};
    const keys = mode === "month"
      ? Array.from({ length: new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate() }, (_, i) => `${month}-${pad(i + 1)}`)
      : Array.from({ length: 12 }, (_, i) => `${year}-${pad(i + 1)}`);
    keys.forEach(key => { chartMap[key] = { key, income: 0, expense: 0 }; });
    incomeRows.forEach(r => {
      const key = mode === "month" ? r.date : (r.date || "").slice(0, 7);
      if (chartMap[key]) chartMap[key].income += r.amount;
    });
    expenseRows.forEach(r => {
      const key = mode === "month" ? r.date : (r.date || "").slice(0, 7);
      if (chartMap[key]) chartMap[key].expense += r.amount;
    });
    const chart = Object.values(chartMap).map((r, i) => ({
      ...r,
      label: mode === "month" ? String(i + 1) : `${i + 1}`,
    }));

    const byAccount = {};
    incomeRows.filter(r => r.order?.sourceAccountId).forEach(r => {
      const name = accName(r.order.sourceAccountId) || "ไม่ระบุไอดี";
      byAccount[name] = (byAccount[name] || 0) + r.amount;
    });
    const byType = {};
    incomeRows.filter(r => r.order).forEach(r => {
      const name = ORDER_TYPES[r.order.type]?.short || "อื่นๆ";
      byType[name] = (byType[name] || 0) + r.amount;
    });
    const customerSpend = {};
    incomeRows.filter(r => r.customerId).forEach(r => {
      customerSpend[r.customerId] = (customerSpend[r.customerId] || 0) + r.amount;
    });
    const topCustomers = Object.entries(customerSpend).map(([id, amount]) => ({ id, name: custName(id), amount }))
      .sort((a, b) => b.amount - a.amount).slice(0, 5);

    const pokemonSales = {};
    periodOrders.filter(o => o.type === "sell_pokemon").forEach(o => {
      const name = (o.pokemonName || "ไม่ระบุ Pokémon").trim();
      if (!pokemonSales[name]) pokemonSales[name] = { name, count: 0, amount: 0 };
      pokemonSales[name].count += Number(o.quantity) || 1;
      pokemonSales[name].amount += incomeRows.filter(r => r.order?.id === o.id).reduce((sum, r) => sum + r.amount, 0);
    });
    const topPokemon = Object.values(pokemonSales).sort((a, b) => b.count - a.count).slice(0, 5);

    return {
      income, expense, profit: income - expense, orderCount: periodOrders.length,
      paymentCount: incomeRows.filter(r => r.order).length,
      chart, byAccount: Object.entries(byAccount).map(([name, value]) => ({ name, value })),
      byType: Object.entries(byType).map(([name, value]) => ({ name, value })),
      topCustomers, topPokemon,
    };
  }, [data, mode, month, year, range.start, range.end, custName, accName]);

  const chartTitle = mode === "month" ? "รายรับ/กำไรเติมเหรียญ-รายจ่ายรายวัน" : "รายรับ/กำไรเติมเหรียญ-รายจ่ายรายเดือน";
  const periodLabel = mode === "month" ? month : year;
  const cardStyle = { marginBottom: 14, padding: 15 };
  const headingStyle = { fontSize: 12, fontWeight: 800, color: "var(--muted)", margin: "20px 2px 10px" };
  const selectStyle = { minWidth: 0, width: "100%", height: 40, borderRadius: 11 };

  return (
    <div className="reports-page">
      <SubHeader title="รายงานและวิเคราะห์" back={back} />
      <div className="pgs-card" style={cardStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <CalendarDays size={17} color="var(--yellow)" />
          <strong style={{ fontSize: 13 }}>เลือกช่วงเวลารายงาน</strong>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button type="button" className={`pgs-chip ${mode === "month" ? "active" : ""}`} onClick={() => setMode("month")}>รายเดือน</button>
          <button type="button" className={`pgs-chip ${mode === "year" ? "active" : ""}`} onClick={() => setMode("year")}>รายปี</button>
          {mode === "month" ? (
            <div style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "minmax(0, 1.5fr) minmax(110px, 1fr)", gap: 8 }}>
              <select aria-label="เลือกเดือน" className="pgs-input" style={selectStyle} value={monthNumber} onChange={e => setMonth(`${monthYear}-${e.target.value}`)}>
                {MONTH_NAMES.map((name, i) => <option key={i + 1} value={pad(i + 1)}>{name}</option>)}
              </select>
              <select aria-label="เลือกปี" className="pgs-input" style={selectStyle} value={monthYear} onChange={e => setMonth(`${e.target.value}-${monthNumber}`)}>
                {availableYears.map(y => <option key={y} value={y}>{Number(y) + 543} ({y})</option>)}
              </select>
            </div>
          ) : (
            <select aria-label="เลือกปี" className="pgs-input" style={{ ...selectStyle, gridColumn: "1 / -1" }} value={year} onChange={e => setYear(e.target.value)}>
              {availableYears.map(y => <option key={y} value={y}>{Number(y) + 543} ({y})</option>)}
            </select>
          )}
        </div>
        <div style={{ marginTop: 9, fontSize: 10, color: "var(--muted)" }}>ช่วงข้อมูล: {range.start} ถึง {range.end}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 9 }}>
        <div className="pgs-statcard"><div style={{ display: "flex", gap: 7, alignItems: "center", color: "var(--muted)", fontSize: 11 }}><TrendingUp size={14} color="var(--green)"/> รายรับ / กำไรเติมเหรียญ</div><div className="pgs-mono" style={{ fontSize: 20, fontWeight: 800, color: "var(--green)", marginTop: 8 }}>{money(report.income)}</div></div>
        <div className="pgs-statcard"><div style={{ display: "flex", gap: 7, alignItems: "center", color: "var(--muted)", fontSize: 11 }}><TrendingDown size={14} color="var(--red)"/> รายจ่าย</div><div className="pgs-mono" style={{ fontSize: 20, fontWeight: 800, color: "var(--red)", marginTop: 8 }}>{money(report.expense)}</div></div>
        <div className="pgs-statcard"><div style={{ color: "var(--muted)", fontSize: 11 }}>กำไรสุทธิจากกระแสเงินสด</div><div className="pgs-mono" style={{ fontSize: 20, fontWeight: 800, color: report.profit >= 0 ? "var(--green)" : "var(--red)", marginTop: 8 }}>{money(report.profit)}</div></div>
        <div className="pgs-statcard"><div style={{ display: "flex", gap: 7, alignItems: "center", color: "var(--muted)", fontSize: 11 }}><ShoppingBag size={14}/> ออเดอร์ที่เปิดในช่วงนี้</div><div className="pgs-mono" style={{ fontSize: 20, fontWeight: 800, marginTop: 8 }}>{report.orderCount.toLocaleString("th-TH")}</div></div>
      </div>

      <div style={headingStyle}>{chartTitle} · {periodLabel}</div>
      <div className="pgs-card" style={{ ...cardStyle, height: 260 }}>
        {report.chart.length === 0 ? <EmptyState text="ยังไม่มีข้อมูลในช่วงเวลานี้" /> : <ResponsiveContainer width="100%" height="100%">
          <BarChart data={report.chart} margin={{ top: 8, right: 4, left: -14, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#292929" vertical={false}/>
            <XAxis dataKey="label" interval={mode === "month" ? 4 : 0} tick={{ fill: "#a0a0a0", fontSize: 10 }} axisLine={false} tickLine={false}/>
            <YAxis tick={{ fill: "#a0a0a0", fontSize: 9 }} axisLine={false} tickLine={false} width={42}/>
            <Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: 10, fontSize: 11 }} formatter={v => money(v)}/>
            <Legend wrapperStyle={{ fontSize: 10 }}/>
            <Bar dataKey="income" name="รายรับ / กำไรเติมเหรียญ" fill="#12a878" radius={[4,4,0,0]}/>
            <Bar dataKey="expense" name="รายจ่าย" fill="#e65c72" radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>}
      </div>

      <div style={headingStyle}>รายได้แยกตามไอดีเกม</div>
      <div className="pgs-card" style={cardStyle}>
        {report.byAccount.length === 0 ? <EmptyState text="ไม่มีรายรับที่ผูกกับไอดีในช่วงนี้"/> : <>
          <div style={{ height: 190 }}><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={report.byAccount} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>{report.byAccount.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]}/>)}</Pie><Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: 10, fontSize: 11 }} formatter={v => money(v)}/></PieChart></ResponsiveContainer></div>
          {report.byAccount.slice().sort((a,b)=>b.value-a.value).map((a,i)=><div className="pgs-row" key={a.name} style={{ padding: "6px 0", fontSize: 12 }}><span>{a.name}</span><strong className="pgs-mono">{money(a.value)}</strong></div>)}
        </>}
      </div>

      <div style={headingStyle}>รายรับ / กำไรแยกตามประเภทบริการ</div>
      <div className="pgs-card" style={cardStyle}>
        {report.byType.length === 0 ? <EmptyState text="ยังไม่มีข้อมูล"/> : report.byType.sort((a,b)=>b.value-a.value).map((t,i)=><div className="pgs-row" key={t.name} style={{ padding: "7px 0" }}><span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}><i style={{ width: 8, height: 8, borderRadius: 8, background: PIE_COLORS[i % PIE_COLORS.length] }}/>{t.name}</span><strong className="pgs-mono" style={{ fontSize: 12 }}>{money(t.value)}</strong></div>)}
      </div>

      <div style={headingStyle}><Trophy size={14} style={{ verticalAlign: "-3px", marginRight: 5 }}/> Pokémon ขายดีในช่วงนี้</div>
      <div className="pgs-card" style={cardStyle}>
        {report.topPokemon.length === 0 ? <EmptyState text="ไม่มีออเดอร์ขาย Pokémon ในช่วงนี้"/> : report.topPokemon.map((p,i)=><div className="pgs-row" key={p.name} style={{ padding: "8px 0", borderBottom: i === report.topPokemon.length - 1 ? 0 : "1px solid var(--border)" }}><span style={{ fontSize: 12 }}>#{i+1} {p.name}<small style={{ display: "block", color: "var(--muted)", marginTop: 3 }}>{p.count} ตัว</small></span><strong className="pgs-mono" style={{ fontSize: 12 }}>{money(p.amount)}</strong></div>)}
      </div>

      <div style={headingStyle}><Users size={14} style={{ verticalAlign: "-3px", marginRight: 5 }}/> ลูกค้าที่มียอดรายรับ / กำไรสูงสุด</div>
      <div className="pgs-card" style={cardStyle}>
        {report.topCustomers.length === 0 ? <EmptyState text="ยังไม่มีรายการรับชำระจากลูกค้า"/> : report.topCustomers.map((c,i)=><div className="pgs-row" key={c.id} style={{ padding: "8px 0", borderBottom: i === report.topCustomers.length - 1 ? 0 : "1px solid var(--border)" }}><span style={{ fontSize: 12 }}>#{i+1} {c.name}</span><strong className="pgs-mono" style={{ color: "var(--green)", fontSize: 12 }}>{money(c.amount)}</strong></div>)}
      </div>
    </div>
  );
}
