import { useState, useMemo } from "react";
import { Plus, Trash2, ArrowLeftRight, BriefcaseBusiness, Utensils, Gamepad2, Wallet, ShoppingBag, CircleDollarSign } from "lucide-react";
import { ORDER_TYPES, INVEST_TYPES } from "../constants.js";
import { fmtMoney, fmtDate } from "../utils.js";

const monthLabel = (value) => {
  if (!value) return 'ทุกเดือน';
  const [y,m] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('th-TH',{month:'long',year:'numeric'}).format(new Date(y,m-1,1));
};
const iconFor = (row) => {
  const t = `${row.label} ${row.category || ''}`.toLowerCase();
  if (/อาหาร|ข้าว|กาแฟ|กิน/.test(t)) return Utensils;
  if (/เงินเดือน|salary/.test(t)) return BriefcaseBusiness;
  if (/pokemon|โปเกมอน|เกม|coin|ไอดี/.test(t)) return Gamepad2;
  if (/โอน/.test(t)) return ArrowLeftRight;
  if (/ซื้อ|สินค้า|ช้อป/.test(t)) return ShoppingBag;
  if (row.type === 'income') return CircleDollarSign;
  return Wallet;
};
const toneFor = (row) => row.type === 'income' ? 'income' : 'expense';

// หมวดออเดอร์ที่ต้องแสดงในตัวกรองรายการ
const ORDER_CATEGORY_LABELS = {
  sell_pokemon: 'ขาย Pokemon',
  hire_boss: 'จ้างตี',
  hire_invite: 'เชิญตี',
  hire_farm: 'ฟาร์ม',
};
const ORDER_CATEGORIES = Object.values(ORDER_CATEGORY_LABELS);

export default function FinanceTab({ data, stats, custName, accName, openNew, back, onDeleteManual, onDeleteInvestment, openDetail }) {
  const [confirmTxId, setConfirmTxId] = useState(null);
  const [type, setType] = useState('all');
  const [month, setMonth] = useState('all');
  const [category, setCategory] = useState('all');
  const [source, setSource] = useState('all');
  const [search, setSearch] = useState('');

  const allRows = useMemo(() => [
    // นำเข้าเฉพาะออเดอร์ที่งานเสร็จจริง: ขายโปเกมอนต้องเทรดแล้ว
    // ส่วนออเดอร์จ้าง/ฟาร์มต้องมีสถานะเสร็จสิ้น และต้องมีการรับเงินแล้วเท่านั้น
    ...data.orders.filter(o => {
      if (o.cancelled) return false;
      const completed = o.type === 'sell_pokemon' ? o.tradeStatus === 'traded' : o.hireStatus === 'done';
      const hasPayment = o.paymentStatus === 'paid' || o.paymentStatus === 'partial';
      return completed && hasPayment;
    }).map(o => ({
      id:'o_'+o.id,
      type:'income',
      label:ORDER_CATEGORY_LABELS[o.type] || 'รายการ',
      amount:o.paymentStatus === 'paid' ? (Number(o.price)||0) : (Number(o.paidAmount)||0),
      date:(o.paidDate||o.createdAt||'').slice(0,10),
      source:'order',
      channel:o.type === 'sell_pokemon' ? 'ออเดอร์ · เทรดแล้ว' : 'ออเดอร์ · เสร็จสิ้น',
    })),
    ...data.investmentHistory.map(h => ({ id:'i_'+h.id, type:'expense', label:INVEST_TYPES[h.type]?.label || 'เงินลงทุน', amount:Number(h.amount)||0, date:h.date, source:'investment', accountId:h.accountId, rawId:h.id, channel:'บัญชี' })),
    ...data.manualTx.map(t => ({ id:'m_'+t.id, type:t.type, label:t.category||'อื่นๆ', amount:Number(t.amount)||0, date:t.date, source:'manual', rawId:t.id, accountId:t.accountId, note:t.note, channel:t.accountId?'บัญชี':'เงินสด' })),
  ], [data, custName]);

  const months = useMemo(() => [...new Set(allRows.map(r => (r.date||'').slice(0,7)).filter(Boolean))].sort().reverse(), [allRows]);
  const categories = ORDER_CATEGORIES;
  const rows = useMemo(() => allRows.filter(r =>
    (type==='all'||r.type===type) && (month==='all'||(r.date||'').startsWith(month)) &&
    (category==='all'||r.label===category) && (source==='all'||r.source===source) &&
    (!search || `${r.label} ${r.note||''} ${r.date||''} ${r.channel||''}`.toLowerCase().includes(search.toLowerCase()))
  ).sort((a,b)=>(b.date||'').localeCompare(a.date||'')), [allRows,type,month,category,source,search]);
  const income = rows.filter(r=>r.type==='income').reduce((s,r)=>s+r.amount,0);
  const expense = rows.filter(r=>r.type==='expense').reduce((s,r)=>s+r.amount,0);
  const groups = useMemo(() => rows.reduce((acc,r)=>{ const key=r.date||'ไม่ระบุวันที่'; (acc[key] ||= []).push(r); return acc; },{}), [rows]);
  const groupKeys = Object.keys(groups);

  return <section className="finance-page">
    <div className="finance-heading">
      <div><button className="finance-back" onClick={back}><ArrowLeftRight size={15}/> กลับ</button><h1>รายการทั้งหมด</h1></div>
      <button className="finance-add" onClick={openNew}><Plus size={15}/> เพิ่มรายการ</button>
    </div>
    <div className="finance-panel">
      <div className="finance-filter-head"><strong>ค้นหาและกรอง</strong><span>{rows.length} รายการ · รับ ฿{fmtMoney(income)} · จ่าย ฿{fmtMoney(expense)}</span></div>
      <div className="finance-filter-grid">
        <select value={month} onChange={e=>setMonth(e.target.value)}><option value="all">ทุกเดือน</option>{months.map(m=><option key={m} value={m}>{monthLabel(m)}</option>)}</select>
        <select value={type} onChange={e=>setType(e.target.value)}><option value="all">ทุกประเภท</option><option value="income">รายรับ</option><option value="expense">รายจ่าย</option></select>
        <select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">ทุกหมวด</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select>
        <select value={source} onChange={e=>setSource(e.target.value)}><option value="all">ทุกช่องทาง</option><option value="order">ออเดอร์</option><option value="investment">ลงทุน</option><option value="manual">บันทึกเอง</option></select>
      </div>
      <input className="finance-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="ค้นหาจากโน้ตหรือชื่อหมวด" />
      {stats.totalDue > 0 && <button className="finance-debt" onClick={()=>openDetail?.({type:'debt'})}>ยอดค้างชำระรวมทั้งร้าน <b>฿{fmtMoney(stats.totalDue)}</b></button>}
      <div className="finance-ledger">
        {groupKeys.length===0 ? <div className="finance-empty">ไม่พบรายการที่ตรงกับการค้นหา</div> : groupKeys.map(day=>{
          const dayRows=groups[day]; const dayExpense=dayRows.filter(r=>r.type==='expense').reduce((s,r)=>s+r.amount,0); const dayIncome=dayRows.filter(r=>r.type==='income').reduce((s,r)=>s+r.amount,0);
          return <div className="finance-day" key={day}>
            <div className="finance-day-head"><b>{day==='ไม่ระบุวันที่'?day:fmtDate(day)}</b><span>จ่าย ฿{fmtMoney(dayExpense)} · คงเหลือสุทธิ ฿{fmtMoney(dayIncome-dayExpense)}</span></div>
            {dayRows.map(r=>{const Icon=iconFor(r); return <div className="finance-row" key={r.id}>
              <div className={`finance-icon ${toneFor(r)}`}><Icon size={19}/></div>
              <div className="finance-row-info"><strong>{r.label}</strong><small>{r.channel || (r.source==='order'?'ออเดอร์':r.source==='investment'?'ลงทุน':'บันทึกเอง')}{r.accountId?` · ${accName(r.accountId)}`:''}</small></div>
              <div className={`finance-amount ${toneFor(r)}`}>{r.type==='income'?'+':'−'}฿{fmtMoney(r.amount)}</div>
              {(r.source==='manual'||r.source==='investment') && <div className="finance-delete">{confirmTxId===r.rawId?<button onClick={()=>{(r.source==='manual'?onDeleteManual:onDeleteInvestment)(r.rawId);setConfirmTxId(null)}}>ยืนยัน</button>:<button aria-label="ลบรายการ" onClick={()=>setConfirmTxId(r.rawId)}><Trash2 size={14}/></button>}</div>}
            </div>})}
          </div>;
        })}
      </div>
    </div>
  </section>;
}
