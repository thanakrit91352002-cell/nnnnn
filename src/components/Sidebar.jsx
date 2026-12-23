import { Home, ClipboardList, Wallet, Users, Gamepad2, BarChart3, Settings, Trash2, Boxes, PlusCircle, Sparkles, Gem } from 'lucide-react';

const items = [
  { id: 'dashboard', label: 'หน้าหลัก', icon: Home },
  { id: 'orders', label: 'ออเดอร์', icon: ClipboardList },
  { id: 'finance', label: 'รายการ', icon: Wallet },
  { id: 'customers', label: 'ลูกค้า', icon: Users },
  { id: 'accounts', label: 'ไอดีเกม', icon: Gamepad2 },
  { id: 'stock', label: 'สต๊อก Pokémon', icon: Boxes },
  { id: 'upgrade50', label: 'อัปเวล 50', icon: Sparkles },
  { id: 'orb', label: 'เพิ่มลูกแก้ว', icon: Gem },
  { id: 'addstock', label: 'เพิ่มสต๊อก Pokémon', icon: PlusCircle },
  { id: 'reports', label: 'สถิติ', icon: BarChart3 },
  { id: 'settings', label: 'ตั้งค่า', icon: Settings },
];

export default function Sidebar({ tab, setTab, shopName, onTrash }) {
  return <aside className="pgs-sidebar">
    <div className="pgs-sidebrand"><div className="pgs-display">{shopName || 'สมุดรายรับรายจ่าย'}</div><small>เก็บเป็นความทรงจำของคุณ</small></div>
    <nav>{items.map(({ id, label, icon: Icon }) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}><Icon size={18} /><span>{label}</span></button>)}
      <button onClick={onTrash}><Trash2 size={18} /><span>ถังขยะ</span></button>
    </nav>
  </aside>;
}
