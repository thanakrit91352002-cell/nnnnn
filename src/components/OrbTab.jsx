import { Gem, CheckCircle2, RotateCcw } from "lucide-react";
import SubHeader from "./SubHeader.jsx";

export default function OrbTab({ data, onEventChange, onToggleUsed, back }) {
  const month = data.settings?.orbEventMonth || "";
  const accounts = data.gameAccounts || [];
  const active = !!month;
  const used = accounts.filter(a => (a.orbUsedMonths || []).includes(month)).length;
  return <div>
    <SubHeader title="เพิ่มลูกแก้ว" back={back}/>
    <div style={{padding:"0 14px 20px"}}>
      <div className="pgs-card" style={{padding:14,marginBottom:12}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}><Gem size={18}/> <b>กิจกรรมลูกแก้วประจำเดือน</b></div>
        <label style={{fontSize:12,color:"var(--muted)"}}>เดือนที่มีกิจกรรม (เว้นว่าง = ไม่มีกิจกรรม)
          <input className="pgs-input" type="month" value={month} onChange={e=>onEventChange(e.target.value)} style={{marginTop:6}}/>
        </label>
        <div style={{fontSize:11,color:"var(--muted)",marginTop:8}}>เมื่อเลือกเดือน ทุกไอดีจะได้รับสิทธิ์ลูกแก้ว 1 ลูกอัตโนมัติ หากไอดีนั้นยังไม่ได้ใช้สิทธิ์ในเดือนดังกล่าว</div>
        {active && <div style={{marginTop:10,fontSize:12}}>สถานะกิจกรรม: <b style={{color:"var(--success,#22a06b)"}}>เปิดใช้งาน · {month}</b></div>}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",margin:"14px 2px 10px"}}>
        <b style={{fontSize:13}}>สถานะลูกแก้วรายไอดี</b><small style={{color:"var(--muted)"}}>{used}/{accounts.length} ใช้แล้ว</small>
      </div>
      {!accounts.length && <div className="pgs-card" style={{padding:18,textAlign:"center",color:"var(--muted)"}}>ยังไม่มีไอดีเกม</div>}
      {accounts.map(a=>{
        const isUsed = active && (a.orbUsedMonths || []).includes(month);
        return <div className="pgs-card" key={a.id} style={{padding:12,marginBottom:8,display:"flex",alignItems:"center",gap:10}}>
          <div style={{flex:1,minWidth:0}}><b>{a.name || "ไม่ระบุชื่อไอดี"}</b><div style={{fontSize:11,color:"var(--muted)"}}>{(a.stock||[]).length} รายการสินค้า</div></div>
          <span style={{fontSize:11,color:!active?"var(--muted)":isUsed?"#d97706":"#16a34a",whiteSpace:"nowrap"}}>{!active?"ปิดกิจกรรม":isUsed?"ใช้แล้ว":"ยังไม่ใช้"}</span>
          <button className="pgs-btn pgs-btn-outline" disabled={!active} onClick={()=>onToggleUsed(a.id,!isUsed)}>{isUsed?<><RotateCcw size={13}/> คืนสิทธิ์</>:<><CheckCircle2 size={13}/> ใช้แล้ว</>}</button>
        </div>;
      })}
      <div style={{fontSize:11,color:"var(--muted)",padding:"8px 2px"}}>การเปลี่ยนเดือนจะเริ่มสิทธิ์ใหม่ให้ทุกไอดีโดยอัตโนมัติ และยังเก็บประวัติเดือนก่อนหน้าไว้</div>
    </div>
  </div>;
}
