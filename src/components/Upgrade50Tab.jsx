import { useMemo, useState } from "react";
import { Search, Sparkles, Save } from "lucide-react";
import SubHeader from "./SubHeader.jsx";
import { clamp0, fmtMoney } from "../utils.js";

export default function Upgrade50Tab({ data, onSave, back }) {
  const [q, setQ] = useState("");
  const [showAll, setShowAll] = useState(false);
  const items = useMemo(() => (data.gameAccounts || []).flatMap(a =>
    (a.stock || []).map(s => ({ ...s, accountId: a.id, accountName: a.name || "ไม่ระบุไอดี" }))
  ), [data.gameAccounts]);
  const [drafts, setDrafts] = useState({});
  const value = item => drafts[item.id] || {
    enabled: !!item.upgrade50?.enabled,
    quantity: item.upgrade50?.quantity ?? 0,
    extraPrice: item.upgrade50?.extraPrice ?? 0
  };
  const filtered = items.filter(s => {
    const available = !!s.upgrade50?.enabled && Math.min(clamp0(s.quantity), clamp0(s.upgrade50?.quantity)) > 0;
    const matchesSearch = `${s.name} ${s.accountName} ${s.productCode || ""}`.toLowerCase().includes(q.toLowerCase());
    return (showAll || available) && matchesSearch;
  });
  return <div>
    <SubHeader title="อัปเวล 50" back={back}/>
    <div style={{padding:"0 14px 20px"}}>
      <div className="pgs-card" style={{padding:12,marginBottom:12,fontSize:12,color:"var(--muted)"}}>
        <Sparkles size={15} style={{verticalAlign:"middle",marginRight:6}}/>
        ตั้งค่าจากสต๊อกเดิม สต๊อกอัปเวล 50 จะเป็นส่วนหนึ่งของจำนวนสินค้าปกติ
      </div>
      <div style={{position:"relative",marginBottom:8}}>
        <Search size={14} style={{position:"absolute",left:12,top:12,color:"var(--muted)"}}/>
        <input className="pgs-input" style={{paddingLeft:34}} placeholder="ค้นหา Pokémon / ไอดี / รหัสสินค้า" value={q} onChange={e=>setQ(e.target.value)}/>
      </div>
      <label style={{display:"flex",alignItems:"center",gap:7,fontSize:12,color:"var(--muted)",margin:"0 2px 10px"}}>
        <input type="checkbox" checked={showAll} onChange={e=>setShowAll(e.target.checked)}/>
        แสดงสินค้าทั้งหมด (รวมตัวที่ยังไม่ได้เปิดบริการ)
      </label>
      {filtered.map(item=>{
        const v=value(item), qty=clamp0(item.quantity), cap=Math.min(qty,clamp0(v.quantity));
        return <div className="pgs-card" key={item.id} style={{padding:12,marginBottom:9}}>
          <div style={{display:"flex",gap:10,alignItems:"center"}}>
            {item.photoDataUrl ? <img src={item.photoDataUrl} alt="" style={{width:48,height:48,objectFit:"cover",borderRadius:8}}/> : null}
            <div style={{flex:1,minWidth:0}}>
              <b>{item.name}</b>
              <div style={{fontSize:11,color:"var(--muted)"}}>{item.accountName} · สต๊อกปกติ {qty} · ราคาปกติ ฿{fmtMoney(item.price||0)}</div>
            </div>
            <label style={{fontSize:11,display:"flex",gap:5,alignItems:"center"}}>
              <input type="checkbox" checked={!!v.enabled} onChange={e=>setDrafts(d=>({...d,[item.id]:{...value(item),enabled:e.target.checked}}))}/> เปิดบริการ
            </label>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginTop:10}}>
            <label style={{fontSize:11,color:"var(--muted)"}}>จำนวนอัปเวล 50
              <input className="pgs-input" type="number" min="0" max={qty} value={v.quantity} onChange={e=>setDrafts(d=>({...d,[item.id]:{...value(item),quantity:Math.min(qty,Math.max(0,Number(e.target.value)||0))}}))}/>
            </label>
            <label style={{fontSize:11,color:"var(--muted)"}}>ค่าอัปเวล 50 เพิ่ม (บาท)
              <input className="pgs-input" type="number" min="0" value={v.extraPrice} onChange={e=>setDrafts(d=>({...d,[item.id]:{...value(item),extraPrice:Math.max(0,Number(e.target.value)||0)}}))}/>
            </label>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:9}}>
            <small style={{color:"var(--muted)"}}>จำนวนที่ตั้งได้จริง: {cap} · รวมต่อชิ้น ฿{fmtMoney((Number(item.price)||0)+(Number(v.extraPrice)||0))}</small>
            <button className="pgs-btn pgs-btn-primary" onClick={()=>onSave(item.accountId,{...item,upgrade50:{enabled:!!v.enabled,quantity:Math.min(qty,clamp0(v.quantity)),extraPrice:clamp0(v.extraPrice)}})}><Save size={13}/> บันทึก</button>
          </div>
        </div>
      })}
      {!filtered.length && <div className="pgs-card" style={{padding:20,textAlign:"center",color:"var(--muted)"}}>{showAll || q ? "ไม่พบสินค้าในสต๊อก" : "ยังไม่มี Pokémon ที่เปิดบริการอัปเวล 50 และมีจำนวนพร้อมให้บริการ"}</div>}
    </div>
  </div>;
}
