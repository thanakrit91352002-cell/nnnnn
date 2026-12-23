import { useMemo, useState } from "react";
import { Search, Sparkles, Save, Plus, X } from "lucide-react";
import SubHeader from "./SubHeader.jsx";
import { clamp0, fmtMoney } from "../utils.js";

export default function Upgrade50Tab({ data, onSave, back }) {
  const [q, setQ] = useState("");
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [drafts, setDrafts] = useState({});

  const items = useMemo(() => (data.gameAccounts || []).flatMap(a =>
    (a.stock || []).map(s => ({
      ...s,
      accountId: a.id,
      accountName: a.name || "ไม่ระบุไอดี",
      _key: `${a.id}::${s.id}`
    }))
  ), [data.gameAccounts]);

  // Show only products that have already been added/configured, plus items
  // explicitly selected from the stock search during this visit.
  const configuredItems = items.filter(item => item.upgrade50 != null);
  const selectedSet = new Set([...configuredItems.map(item => item._key), ...selectedKeys]);
  const selectedItems = items.filter(item => selectedSet.has(item._key));

  const searchResults = q.trim()
    ? items.filter(item => {
        const haystack = `${item.name || ""} ${item.accountName} ${item.productCode || ""}`.toLowerCase();
        return haystack.includes(q.trim().toLowerCase()) && !selectedSet.has(item._key);
      }).slice(0, 30)
    : [];

  const value = item => drafts[item._key] || {
    enabled: !!item.upgrade50?.enabled,
    quantity: item.upgrade50?.quantity ?? 0,
    extraPrice: item.upgrade50?.extraPrice ?? 0
  };

  const addItem = item => {
    setSelectedKeys(current => current.includes(item._key) ? current : [...current, item._key]);
    setQ("");
  };

  const removeItem = item => {
    // Existing saved configurations are not removed from storage by hiding them.
    if (item.upgrade50 != null) return;
    setSelectedKeys(current => current.filter(key => key !== item._key));
    setDrafts(current => {
      const next = { ...current };
      delete next[item._key];
      return next;
    });
  };

  return <div>
    <SubHeader title="อัปเวล 50" back={back}/>
    <div style={{padding:"0 14px 20px"}}>
      <div className="pgs-card" style={{padding:12,marginBottom:12,fontSize:12,color:"var(--muted)"}}>
        <Sparkles size={15} style={{verticalAlign:"middle",marginRight:6}}/>
        ค้นหาและเลือก Pokémon จากสต๊อกเดิมก่อน ตั้งค่าบริการแล้วกดบันทึก โดยไม่สร้างสินค้าใหม่
      </div>

      <div style={{position:"relative",marginBottom:8}}>
        <Search size={14} style={{position:"absolute",left:12,top:12,color:"var(--muted)"}}/>
        <input
          className="pgs-input"
          style={{paddingLeft:34}}
          placeholder="ค้นหาชื่อ Pokémon / ไอดี / รหัสสินค้า เพื่อเพิ่มบริการ"
          value={q}
          onChange={e=>setQ(e.target.value)}
        />
      </div>

      {q.trim() && <div className="pgs-card" style={{padding:8,marginBottom:12}}>
        {searchResults.map(item => (
          <div key={item._key} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 6px",borderBottom:"1px solid var(--border, #333)"}}>
            {item.photoDataUrl ? <img src={item.photoDataUrl} alt="" style={{width:40,height:40,objectFit:"cover",borderRadius:8}}/> : <div style={{width:40,height:40,borderRadius:8,background:"var(--surface-2, #222)"}}/>}
            <div style={{flex:1,minWidth:0}}>
              <b>{item.name}</b>
              <div style={{fontSize:11,color:"var(--muted)"}}>{item.accountName} · สต๊อก {clamp0(item.quantity)} · ฿{fmtMoney(item.price || 0)}</div>
            </div>
            <button className="pgs-btn pgs-btn-primary" onClick={()=>addItem(item)}><Plus size={13}/> เลือก</button>
          </div>
        ))}
        {!searchResults.length && <div style={{padding:14,textAlign:"center",fontSize:12,color:"var(--muted)"}}>ไม่พบ Pokémon ที่ตรงกับคำค้นหา หรือเลือกรายการนี้ไว้แล้ว</div>}
      </div>}

      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",margin:"14px 2px 10px"}}>
        <b style={{fontSize:13}}>Pokémon ที่เลือกเปิดบริการอัปเวล 50</b>
        <small style={{color:"var(--muted)"}}>{selectedItems.length} รายการ</small>
      </div>

      {selectedItems.map(item=>{
        const v=value(item), qty=clamp0(item.quantity);
        const cap=Math.min(qty,clamp0(v.quantity));
        return <div className="pgs-card" key={item._key} style={{padding:12,marginBottom:9}}>
          <div style={{display:"flex",gap:10,alignItems:"center"}}>
            {item.photoDataUrl ? <img src={item.photoDataUrl} alt="" style={{width:48,height:48,objectFit:"cover",borderRadius:8}}/> : null}
            <div style={{flex:1,minWidth:0}}>
              <b>{item.name}</b>
              <div style={{fontSize:11,color:"var(--muted)"}}>{item.accountName} · สต๊อกปกติ {qty} · ราคาปกติ ฿{fmtMoney(item.price||0)}</div>
            </div>
            {item.upgrade50 == null && <button className="pgs-btn" title="นำออกจากรายการที่เลือก" onClick={()=>removeItem(item)}><X size={14}/></button>}
            <label style={{fontSize:11,display:"flex",gap:5,alignItems:"center"}}>
              <input type="checkbox" checked={!!v.enabled} onChange={e=>setDrafts(d=>({...d,[item._key]:{...value(item),enabled:e.target.checked}}))}/> เปิดบริการ
            </label>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginTop:10}}>
            <label style={{fontSize:11,color:"var(--muted)"}}>จำนวนอัปเวล 50
              <input className="pgs-input" type="number" min="0" max={qty} value={v.quantity} onChange={e=>setDrafts(d=>({...d,[item._key]:{...value(item),quantity:Math.min(qty,Math.max(0,Number(e.target.value)||0))}}))}/>
            </label>
            <label style={{fontSize:11,color:"var(--muted)"}}>ค่าอัปเวล 50 เพิ่ม (บาท)
              <input className="pgs-input" type="number" min="0" value={v.extraPrice} onChange={e=>setDrafts(d=>({...d,[item._key]:{...value(item),extraPrice:Math.max(0,Number(e.target.value)||0)}}))}/>
            </label>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,marginTop:9}}>
            <small style={{color:"var(--muted)"}}>จำนวนที่ตั้งได้จริง: {cap} · รวมต่อชิ้น ฿{fmtMoney((Number(item.price)||0)+(Number(v.extraPrice)||0))}</small>
            <button className="pgs-btn pgs-btn-primary" onClick={()=>onSave(item.accountId,{...item,upgrade50:{enabled:!!v.enabled,quantity:Math.min(qty,clamp0(v.quantity)),extraPrice:clamp0(v.extraPrice)}})}><Save size={13}/> บันทึก</button>
          </div>
        </div>;
      })}

      {!selectedItems.length && <div className="pgs-card" style={{padding:22,textAlign:"center",color:"var(--muted)",fontSize:12}}>
        ยังไม่ได้เลือก Pokémon สำหรับบริการอัปเวล 50<br/>ค้นหาชื่อ Pokémon ในช่องด้านบน แล้วกด “เลือก” เพื่อเพิ่มรายการ
      </div>}
    </div>
  </div>;
}
