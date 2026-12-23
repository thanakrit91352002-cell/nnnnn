import {
  Home, Package, Boxes, PlusCircle, Users, Gamepad2, Wallet,
  BarChart3, Settings, Star, Trash2, Tag, Tags, Sparkles, Gem,
} from "lucide-react";

export default function BottomNav({ tab, setTab }) {
  const items = [
    { id: "dashboard", label: "หน้าแรก", icon: Home },
    { id: "orders", label: "ออเดอร์", icon: Package },
    { id: "finance", label: "รายการ", icon: Wallet },
    { id: "accounts", label: "ไอดีเกม", icon: Gamepad2 },
    { id: "stock", label: "สต๊อก Pokémon", icon: Boxes },
    { id: "upgrade50", label: "อัปเวล 50", icon: Sparkles },
    { id: "orb", label: "เพิ่มลูกแก้ว", icon: Gem },
    { id: "addstock", label: "เพิ่มสต๊อก Pokémon", icon: PlusCircle },
    { id: "customers", label: "ลูกค้า", icon: Users },
    { id: "featured", label: "สินค้าแนะนำ", icon: Star },
    { id: "bulkprice", label: "ปรับราคาสินค้า", icon: Tag },
    { id: "pokemonvariants", label: "ประเภท Pokémon", icon: Tags },
    { id: "reports", label: "รายงาน", icon: BarChart3 },
    { id: "trash", label: "ถังขยะ", icon: Trash2 },
    { id: "settings", label: "ตั้งค่า", icon: Settings },
  ];

  return (
    <aside className="pgs-bottomnav pgs-leftnav" aria-label="เมนูหลัก">
      <div className="pgs-leftnav-title">เมนูหลัก</div>
      {items.map(({ id, label, icon: Icon }) => (
        <button key={id} type="button" className={"pgs-navitem" + (tab === id ? " active" : "")} onClick={() => setTab(id)}>
          <Icon size={18} />
          <span>{label}</span>
        </button>
      ))}
    </aside>
  );
}
