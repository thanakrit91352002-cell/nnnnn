import { useMemo, useState } from "react";
import { ArrowLeft, Check, Filter, Package, Save, Search, X, Percent, CalendarClock } from "lucide-react";
import { fmtMoney, clamp0 } from "../utils.js";

const FIELDS = [
  { key: "pokemonType", category: "type", title: "1. ประเภท" },
  { key: "pokemonRarity", category: "rarity", title: "2. ความแรร์" },
  { key: "pokemonBackground", category: "background", title: "3. พื้นหลัง" },
  { key: "pokemonSize", category: "size", title: "4. ขนาด" },
];
const DEFAULTS = { type: ["ปกติ", "Shiny"], rarity: ["ตำนาน", "ไดแม็ก", "กิกะแม็ก"], background: ["ไม่มีพื้นหลัง"], size: ["ปกติ", "XXL", "XXS"] };

export default function BulkPriceModal({ data, onClose, onApply, onCancelPromo, showToast }) {
  const [mode, setMode] = useState("price");
  const [filters, setFilters] = useState({ pokemonType: "", pokemonRarity: "", pokemonBackground: "", pokemonSize: "" });
  const [selectedNames, setSelectedNames] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [nameQuery, setNameQuery] = useState("");
  const [nameListOpen, setNameListOpen] = useState(false);
  const [newPrice, setNewPrice] = useState("");
  const [percent, setPercent] = useState("30");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const categories = { ...DEFAULTS, ...(data.pokemonCategories || {}) };

  const allNames = useMemo(() => [...new Set((data.gameAccounts || []).flatMap(account => (account.stock || []).map(item => (item.name || "").trim()).filter(Boolean)))].sort((a,b)=>a.localeCompare(b,"th")), [data.gameAccounts]);
  const filteredNames = useMemo(() => { const q=nameQuery.trim().toLocaleLowerCase(); return allNames.filter(name=>!selectedNames.includes(name)&&(!q||name.toLocaleLowerCase().includes(q))).slice(0,80); },[allNames,nameQuery,selectedNames]);
  const matched = useMemo(() => {
    const result=[];
    (data.gameAccounts||[]).forEach(account=>(account.stock||[]).forEach(item=>{
      const name=(item.name||"").trim();
      const matchesName=selectAll || selectedNames.length===0 || selectedNames.includes(name);
      const matchesFilters=selectAll || FIELDS.every(({key})=>!filters[key]||(item[key]||(key==="pokemonBackground"?"ไม่มีพื้นหลัง":""))===filters[key]);
      if(matchesName&&matchesFilters) result.push({accountId:account.id,stockItemId:item.id,price:Number(item.catalogPrice??item.price)||0});
    }));
    return result;
  },[data.gameAccounts,filters,selectedNames,selectAll]);

  const validPrice=newPrice.trim()!==""&&Number.isFinite(Number(newPrice))&&Number(newPrice)>=0;
  const validPromo=percent.trim()!==""&&Number.isFinite(Number(percent))&&Number(percent)>0&&Number(percent)<=100&&!!startsAt&&!!endsAt&&new Date(endsAt)>new Date(startsAt);
  const currentPrices=[...new Set(matched.map(item=>item.price))];
  const filterSummary=FIELDS.filter(({key})=>filters[key]).map(({title,key})=>`${title.replace(/^\d+\. /,"")}: ${filters[key]}`);
  function toggleName(name){setSelectedNames(current=>current.includes(name)?current.filter(v=>v!==name):[...current,name]);setNameQuery("");setNameListOpen(false);setSelectAll(false);}
  function apply(){
    if(!matched.length) return;
    if(mode==="price"){
      if(!validPrice)return;
      onApply(matched.map(item=>({accountId:item.accountId,stockItemId:item.stockItemId,newPrice:clamp0(Number(newPrice))})));
      showToast?.(`ปรับราคาหน้า Catalog สำเร็จ ${matched.length} ชิ้น`);
    } else {
      if(!validPromo)return;
      onApply(matched.map(item=>({accountId:item.accountId,stockItemId:item.stockItemId,promo:{percent:Number(percent),startsAt,endsAt}})));
      showToast?.(`ตั้งโปรโมชันลด ${percent}% ให้ ${matched.length} ชิ้น`);
    }
    onClose();
  }
  return <div className="pgs-scroll">
    <div className="pgs-row" style={{justifyContent:"flex-start",gap:12,marginBottom:18}}>
      <button type="button" className="pgs-btn pgs-btn-outline" onClick={onClose} style={{padding:9}} aria-label="ย้อนกลับ"><ArrowLeft size={16}/></button>
      <div><h2 className="pgs-display" style={{margin:0,fontSize:22}}>ปรับราคาสินค้า</h2><div style={{color:"var(--muted)",fontSize:11,marginTop:3}}>ตั้งราคาขายและโปรโมชันตามช่วงเวลา</div></div>
    </div>
    <div className="pgs-card" style={{padding:6,display:"flex",gap:6,marginBottom:14}}>
      <button type="button" className={`pgs-btn ${mode==="price"?"pgs-btn-primary":"pgs-btn-outline"}`} style={{flex:1,justifyContent:"center"}} onClick={()=>setMode("price")}>ปรับราคาปกติ</button>
      <button type="button" className={`pgs-btn ${mode==="promo"?"pgs-btn-primary":"pgs-btn-outline"}`} style={{flex:1,justifyContent:"center"}} onClick={()=>setMode("promo")}><Percent size={14}/> โปรโมชันลด %</button>
    </div>
    <div className="pgs-card" style={{padding:14,marginBottom:14}}>
      <div style={{display:"flex",alignItems:"center",gap:7,fontSize:13,fontWeight:700,marginBottom:12}}><Search size={15}/> เลือกชื่อ Pokémon</div>
      <label style={{display:"flex",alignItems:"center",gap:8,padding:"10px 11px",border:"1px solid var(--border)",borderRadius:9,marginBottom:10,fontSize:12,fontWeight:700}}>
        <input type="checkbox" checked={selectAll} onChange={e=>{setSelectAll(e.target.checked);if(e.target.checked){setSelectedNames([]);setFilters({pokemonType:"",pokemonRarity:"",pokemonBackground:"",pokemonSize:""});}}}/>
        เลือกสินค้าทั้งหมดในสต๊อก
      </label>
      <div style={{position:"relative",opacity:selectAll?.45:1}}>
        <input className="pgs-input" disabled={selectAll} value={nameQuery} onFocus={()=>setNameListOpen(true)} onChange={e=>{setNameQuery(e.target.value);setNameListOpen(true);}} placeholder="พิมพ์ค้นหาชื่อ เช่น พิคาจู หรือ คิวเรม"/>
        {nameListOpen&&!selectAll&&<div className="pgs-card" style={{position:"absolute",top:"calc(100% + 3px)",left:0,right:0,zIndex:40,maxHeight:190,overflowY:"auto",padding:5}}>
          {filteredNames.length?filteredNames.map(name=><button key={name} type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>toggleName(name)} style={{width:"100%",border:0,borderRadius:7,padding:"9px 10px",display:"flex",alignItems:"center",gap:8,textAlign:"left",background:"transparent",color:"var(--text)",cursor:"pointer"}}><span style={{flex:1}}>{name}</span><Check size={14} color="var(--primary)"/></button>):<div style={{padding:10,color:"var(--muted)",fontSize:12,textAlign:"center"}}>ไม่พบชื่อ Pokémon</div>}
        </div>}
      </div>
      {selectedNames.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:9}}>{selectedNames.map(name=><span key={name} className="pgs-chip active" style={{display:"inline-flex",alignItems:"center",gap:5}}>{name}<button type="button" aria-label={`นำ ${name} ออก`} onClick={()=>setSelectedNames(cur=>cur.filter(v=>v!==name))} style={{border:0,padding:0,background:"transparent",color:"inherit",display:"inline-flex",cursor:"pointer"}}><X size={12}/></button></span>)}<button type="button" className="pgs-btn pgs-btn-outline" style={{padding:"4px 8px",fontSize:10}} onClick={()=>setSelectedNames([])}>ล้างชื่อ</button></div>}
      {!selectAll&&selectedNames.length===0&&<div style={{fontSize:10,color:"var(--muted)",marginTop:7}}>ไม่ได้เลือกชื่อ = ใช้กับ Pokémon ทุกชื่อที่ตรงกับหมวดหมู่</div>}
      <button type="button" onClick={()=>setNameListOpen(v=>!v)} style={{marginTop:7,padding:0,border:0,background:"transparent",color:"var(--primary)",fontSize:11,cursor:"pointer"}}>{nameListOpen?"ซ่อนรายชื่อ":`ดูรายชื่อทั้งหมด (${allNames.length})`}</button>
    </div>
    <div className="pgs-card" style={{padding:14,marginBottom:14,opacity:selectAll?.55:1}}>
      <div style={{display:"flex",alignItems:"center",gap:7,fontSize:13,fontWeight:700,marginBottom:14}}><Filter size={15}/> เลือกหมวดหมู่สินค้า</div>
      {FIELDS.map(({key,category,title})=><section key={key} style={{marginBottom:15}}>
        <div style={{fontSize:12,fontWeight:700,marginBottom:8}}>{title}</div><div style={{display:"flex",flexWrap:"wrap",gap:7}}>
          <button type="button" disabled={selectAll} className={`pgs-chip${filters[key]===""?" active":""}`} onClick={()=>setFilters(cur=>({...cur,[key]:""}))}>ทั้งหมด</button>
          {(categories[category]||[]).map(option=><button key={option} type="button" disabled={selectAll} className={`pgs-chip${filters[key]===option?" active":""}`} onClick={()=>setFilters(cur=>({...cur,[key]:cur[key]===option?"":option}))}>{option}</button>)}
        </div>
      </section>)}
      <div style={{borderTop:"1px solid var(--border)",paddingTop:12,fontSize:11,color:"var(--muted)"}}>{selectAll?"เลือกสินค้าทุกชิ้นในสต๊อก":filterSummary.length?`เงื่อนไขหมวดหมู่: ${filterSummary.join(" + ")}`:"ยังไม่ได้เลือกหมวดหมู่ ระบบจะไม่กรองตามหมวดหมู่"}</div>
    </div>
    <div className="pgs-card" style={{padding:14,marginBottom:14}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}><Package size={17}/><strong style={{fontSize:13}}>สินค้าที่ตรงเงื่อนไข</strong><span style={{marginLeft:"auto",fontSize:18,fontWeight:800,color:"var(--primary)"}}>{matched.length} ชิ้น</span></div>
      <div style={{fontSize:11,color:"var(--muted)",marginBottom:12}}>ราคา Catalog ปัจจุบัน: {currentPrices.length===0?"-":currentPrices.length===1?`${fmtMoney(currentPrices[0])} บาท`:`${currentPrices.slice(0,5).map(fmtMoney).join(" / ")}${currentPrices.length>5?" ...":""} บาท (หลายราคา)`}</div>
      {mode==="price"?<>
        <label className="pgs-label">กำหนดราคาขายหน้า Catalog ใหม่ (บาท)</label>
        <input className="pgs-input pgs-mono" type="number" min="0" step="1" value={newPrice} onChange={e=>setNewPrice(e.target.value)} placeholder="เช่น 100"/>
      </>:<>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}><Percent size={17}/><strong>ส่วนลดตามช่วงเวลา</strong></div>
        <label className="pgs-label">เปอร์เซ็นต์ส่วนลด (%)</label>
        <input className="pgs-input pgs-mono" type="number" min="1" max="100" value={percent} onChange={e=>setPercent(e.target.value)} placeholder="30"/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginTop:12}}>
          <div><label className="pgs-label"><CalendarClock size={12}/> วันเวลาเริ่มต้น</label><input className="pgs-input" type="datetime-local" value={startsAt} onChange={e=>setStartsAt(e.target.value)}/></div>
          <div><label className="pgs-label"><CalendarClock size={12}/> วันเวลาสิ้นสุด</label><input className="pgs-input" type="datetime-local" value={endsAt} onChange={e=>setEndsAt(e.target.value)}/></div>
        </div>
        <div style={{fontSize:10,color:"var(--muted)",marginTop:8}}>ระบบคิดส่วนลดจากราคาขายหน้า Catalog (ราคาที่ตั้งไว้) และแสดงโปรโมชันเฉพาะในช่วงเวลาที่กำหนด</div>
        {startsAt&&endsAt&&<div style={{fontSize:11,marginTop:8,color:validPromo?"var(--green)":"var(--red)"}}>{validPromo?`ลด ${percent}% ตั้งแต่ ${new Date(startsAt).toLocaleString("th-TH")} ถึง ${new Date(endsAt).toLocaleString("th-TH")}`:"กรุณาตรวจสอบวันเวลาเริ่มต้นและสิ้นสุด"}</div>}
      </>}
    </div>
    {mode === "promo" && <div className="pgs-card" style={{padding:14,marginBottom:14}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}><CalendarClock size={16}/><strong style={{fontSize:13}}>ประวัติโปรโมชัน</strong><span style={{marginLeft:"auto",fontSize:11,color:"var(--muted)"}}>{(data.promoHistory || []).length} รายการ</span></div>
      {(data.promoHistory || []).length === 0 ? <div style={{fontSize:11,color:"var(--muted)"}}>ยังไม่มีประวัติการตั้งโปรโมชัน</div> : <div style={{display:"grid",gap:9}}>{(data.promoHistory || []).map(promo => {
        const now = Date.now();
        const expired = new Date(promo.endsAt).getTime() <= now;
        const upcoming = new Date(promo.startsAt).getTime() > now;
        const cancelled = promo.status === "cancelled";
        const status = cancelled ? "ยกเลิกแล้ว" : expired ? "หมดเวลาแล้ว" : upcoming ? "รอเริ่ม" : "กำลังใช้งาน";
        const canCancel = !cancelled && !expired;
        return <div key={promo.id} style={{border:"1px solid var(--border)",borderRadius:9,padding:10}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}><strong style={{fontSize:13,color:"var(--primary)"}}>ลด {promo.percent}%</strong><span style={{fontSize:10,color:cancelled||expired?"var(--muted)":"var(--green)"}}>{status}</span><span style={{marginLeft:"auto",fontSize:10,color:"var(--muted)"}}>{promo.itemCount || 0} ชิ้น</span></div>
          <div style={{fontSize:10,color:"var(--muted)",marginTop:5}}>เริ่ม: {new Date(promo.startsAt).toLocaleString("th-TH")}<br/>สิ้นสุด: {new Date(promo.endsAt).toLocaleString("th-TH")}</div>
          {canCancel && <button type="button" className="pgs-btn pgs-btn-outline" style={{marginTop:8,padding:"6px 10px",fontSize:11,color:"var(--red)"}} onClick={() => { if (window.confirm(`ยืนยันยกเลิกโปรโมชันลด ${promo.percent}% หรือไม่?`)) onCancelPromo?.(promo.id); }}>ยกเลิกโปรโมชันนี้</button>}
        </div>;
      })}</div>}
      <div style={{fontSize:10,color:"var(--muted)",marginTop:9}}>ประวัติจะยังคงแสดงหลังยกเลิกหรือหมดเวลา และการยกเลิกจะคืนราคาปกติให้สินค้าที่อยู่ในโปรโมชันนั้น</div>
    </div>}
    <button type="button" className="pgs-btn pgs-btn-primary" style={{width:"100%",justifyContent:"center",padding:13}} disabled={!matched.length||(mode==="price"?!validPrice:!validPromo)} onClick={apply}><Save size={15}/>{mode==="price"?`กำหนดราคาขายให้ ${matched.length} ชิ้น`:`ตั้งโปรโมชันลด ${percent}% ให้ ${matched.length} ชิ้น`}</button>
    <div style={{fontSize:10,color:"var(--muted)",textAlign:"center",marginTop:8}}>ส่วนลดคำนวณจากราคาหน้า Catalog ไม่เปลี่ยนราคาสต๊อก และหมดเวลาแล้วจะกลับเป็นราคาปกติอัตโนมัติ</div>
  </div>;
}
