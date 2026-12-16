import {
  Home,
  Package,
  Users,
  Gamepad2,
  Wallet,
  BarChart3,
  Settings,
  Star,
  Trash2,
} from "lucide-react";

export default function BottomNav({ tab, setTab, onFeatured, onTrash }) {
  const items = [
    { id: "dashboard", label: "หน้าหลัก", icon: Home },
    { id: "orders", label: "ออเดอร์", icon: Package },
    { id: "finance", label: "รายการ", icon: Wallet },
    { id: "customers", label: "ลูกค้า", icon: Users },
    { id: "accounts", label: "ไอดีเกม", icon: Gamepad2 },
    { id: "reports", label: "รายงาน", icon: BarChart3 },
    { id: "settings", label: "ตั้งค่า", icon: Settings },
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
      <button type="button" className="pgs-navitem" onClick={(event) => { event.preventDefault(); onFeatured?.(); }}>
        <Star size={18} />
        <span>สินค้าแนะนำ</span>
      </button>
      <button type="button" className="pgs-navitem" onClick={(event) => { event.preventDefault(); onTrash?.(); }}>
        <Trash2 size={18} />
        <span>ถังขยะ</span>
      </button>
    </aside>
  );
}
