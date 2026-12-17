import ShopLogo from "./ShopLogo.jsx";

export default function Header({ data }) {
  return (
    <div className="pgs-header">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <ShopLogo logoDataUrl={data.settings.logoDataUrl} />
        <div>
          <div className="pgs-display" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.1 }}>{data.settings.shopName}</div>
          <div style={{ fontSize: 10, color: "var(--muted)" }}>ระบบจัดการร้าน</div>
        </div>
      </div>
    </div>
  );
}
