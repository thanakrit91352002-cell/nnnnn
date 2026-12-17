import {
  Home,
  Package,
  Users,
  Gamepad2,
  Wallet,
  BarChart3,
  Settings,
  MoreHorizontal,
  Star,
  Trash2,
  Tag,
  Tags,
} from "lucide-react";

export default function BottomNav({ tab, setTab, onMore }) {
  const items = [
    { id: "dashboard", label: "หน้าแรก", icon: Home },
    { id: "orders", label: "ออเดอร์", icon: Package },
    { id: "finance", label: "รายการ", icon: Wallet },
    { id: "customers", label: "ลูกค้า", icon: Users },
    { id: "accounts", label: "ไอดีเกม", icon: Gamepad2 },
    { id: "reports", label: "รายงาน", icon: BarChart3 },
    { id: "settings", label: "ตั้งค่า", icon: Settings },
    { id: "featured", label: "สินค้าแนะนำ", icon: Star },
    { id: "trash", label: "ถังขยะ", icon: Trash2 },
    { id: "bulkprice", label: "ปรับราคาสินค้า", icon: Tag },
    { id: "pokemonvariants", label: "ประเภท Pokémon", icon: Tags },
  ];

  return (
    <aside className="pgs-bottomnav pgs-leftnav" aria-label="เมนูหลัก">
      <div className="pgs-leftnav-title">เมนูหลัก</div>
      {items.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={"pgs-navitem" + (tab === id ? " active" : "")}
          onClick={() => setTab(id)}
        >
          <Icon size={18} />
          <span>{label}</span>
        </button>
      ))}
      <button type="button" className="pgs-navitem" onClick={onMore}>
        <MoreHorizontal size={18} />
        <span>เพิ่มเติม</span>
      </button>
    </aside>
  );
}
