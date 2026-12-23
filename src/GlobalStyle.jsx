// สไตล์ CSS ทั้งหมดของแอป (inject เป็น <style> ครั้งเดียว)

export default function GlobalStyle() {
  return (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
    .pgs-root {
      --bg: #0c0d15;
      --surface: #161826;
      --surface2: #1e2033;
      --border: #2c2f46;
      --yellow: #ffcb05;
      --blue: #4d68e0;
      --green: #33c481;
      --red: #ff5470;
      --text: #f2f3f8;
      --muted: #8b8da6;
      --radius: 16px;
      font-family: 'Inter', system-ui, sans-serif;
      background:
        radial-gradient(circle at 15% 0%, rgba(77,104,224,0.16) 0%, transparent 45%),
        radial-gradient(circle at 100% 20%, rgba(255,203,5,0.09) 0%, transparent 40%),
        var(--bg);
      color: var(--text);
      width: 100%;
      max-width: 430px;
      margin: 0 auto;
      height: 100vh;
      height: 100dvh; /* บราวเซอร์ที่รองรับ dvh จะทับค่า vh ด้านบน — กันโดน address bar/ปุ่ม nav บนมือถือบังพื้นที่ */
      min-height: 100vh;
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      position: relative;
      overflow-x: hidden;
    }
    .pgs-root * { box-sizing: border-box; }
    .pgs-root button { color: inherit; font-family: inherit; }
    .pgs-display { font-family: 'Baloo 2', 'Inter', sans-serif; }
    .pgs-mono { font-family: 'JetBrains Mono', monospace; }
    .pgs-scroll {
      flex: 1;
      min-height: 0; /* สำคัญ: ถ้าไม่มีบรรทัดนี้ flex item นี้จะไม่ยอมหด ทำให้ .pgs-root ถูกดันสูงเกิน viewport และทั้งหน้าเลื่อนแทนที่จะเลื่อนแค่ตรงนี้ — เป็นสาเหตุที่ BottomNav หายไปจนกว่าจะเลื่อนสุด */
      overflow-y: auto;
      padding: 16px 16px 96px 16px;
    }
    .pgs-scroll::-webkit-scrollbar { width: 0; }
    .pgs-header {
      position: sticky; top: 0; z-index: 20;
      background: linear-gradient(180deg, var(--bg) 80%, transparent);
      padding: 18px 16px 8px 16px;
      display: flex; align-items: center; justify-content: space-between;
    }
    .pgs-ball {
      width: 30px; height: 30px; border-radius: 50%;
      background: linear-gradient(180deg, #ee1515 0%, #ee1515 46%, #14151f 46%, #14151f 54%, #fff 54%, #fff 100%);
      border: 2px solid #14151f; position: relative; flex-shrink: 0;
      box-shadow: 0 0 0 1px rgba(255,203,5,0.25), 0 4px 14px rgba(0,0,0,0.5);
    }
    .pgs-ball::after {
      content: ''; position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%);
      width: 9px; height: 9px; border-radius: 50%; background: #fff; border: 2px solid #14151f;
    }
    .pgs-card {
      background: linear-gradient(165deg, var(--surface) 0%, rgba(30,32,51,0.7) 100%);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px;
      box-shadow: 0 1px 0 rgba(255,255,255,0.03) inset, 0 8px 20px -12px rgba(0,0,0,0.6);
      transition: border-color .15s ease, transform .15s ease, box-shadow .15s ease;
    }
    button.pgs-card { text-decoration: none; }
    button.pgs-card:active { transform: scale(0.985); }
    .pgs-statcard {
      background: linear-gradient(165deg, var(--surface) 0%, rgba(30,32,51,0.7) 100%);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px 14px;
      box-shadow: 0 1px 0 rgba(255,255,255,0.03) inset, 0 8px 20px -12px rgba(0,0,0,0.6);
    }
    .pgs-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      border-radius: 12px; padding: 10px 16px; font-weight: 600; font-size: 14px;
      border: none; cursor: pointer; transition: transform .1s ease, box-shadow .15s ease, filter .15s ease;
    }
    .pgs-btn:active { transform: scale(0.96); }
    .pgs-btn-primary {
      background: linear-gradient(135deg, #ffe066 0%, var(--yellow) 55%, #ffb700 100%);
      color: #14151f;
      box-shadow: 0 6px 18px -6px rgba(255,203,5,0.55);
    }
    .pgs-btn-primary:hover { filter: brightness(1.04); }
    .pgs-btn-outline { background: rgba(255,255,255,0.02); color: var(--text); border: 1px solid var(--border); }
    .pgs-btn-outline:hover { border-color: rgba(255,203,5,0.4); background: rgba(255,203,5,0.05); }
    .pgs-btn-danger { background: rgba(255,84,112,0.15); color: var(--red); }
    .pgs-input, .pgs-select, .pgs-textarea {
      width: 100%; background: var(--surface2); border: 1px solid var(--border);
      color: var(--text); border-radius: 10px; padding: 10px 12px; font-size: 14px;
      outline: none; font-family: inherit; transition: border-color .15s ease, box-shadow .15s ease;
    }
    .pgs-input:focus, .pgs-select:focus, .pgs-textarea:focus { border-color: var(--yellow); box-shadow: 0 0 0 3px rgba(255,203,5,0.14); }
    .pgs-label { font-size: 12px; color: var(--muted); margin-bottom: 6px; display: block; font-weight: 500; }
    .pgs-field { margin-bottom: 14px; }
    .pgs-badge {
      display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600;
      padding: 3px 9px; border-radius: 999px;
    }
    .pgs-bottomnav {
      position: sticky; bottom: 0; z-index: 30;
      background: rgba(18,19,30,0.85); backdrop-filter: blur(16px) saturate(160%);
      border-top: 1px solid var(--border);
      box-shadow: 0 -8px 30px -12px rgba(0,0,0,0.7);
      display: flex; justify-content: space-around; padding: 8px 4px calc(8px + env(safe-area-inset-bottom));
      max-width: 430px; margin: 0 auto; width: 100%;
    }
    .pgs-navitem {
      display: flex; flex-direction: column; align-items: center; gap: 3px;
      color: var(--muted); font-size: 10px; font-weight: 600; background: none; border: none;
      padding: 6px 10px; border-radius: 10px; cursor: pointer; transition: color .15s ease;
    }
    .pgs-navitem.active { color: var(--yellow); text-shadow: 0 0 14px rgba(255,203,5,0.5); }
    .pgs-overlay {
      position: fixed; inset: 0; background: rgba(6,7,11,0.72); backdrop-filter: blur(2px); z-index: 50;
      display: flex; align-items: flex-end; justify-content: center;
    }
    .pgs-sheet {
      background: linear-gradient(180deg, #14151f 0%, var(--bg) 100%); width: 100%; max-width: 430px; border-radius: 22px 22px 0 0;
      max-height: 88vh; overflow-y: auto; padding: 18px 16px calc(18px + env(safe-area-inset-bottom));
      border: 1px solid var(--border); border-bottom: none;
      box-shadow: 0 -20px 60px -20px rgba(0,0,0,0.8);
      animation: pgs-up .22s ease;
    }
    @keyframes pgs-up { from { transform: translateY(24px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    .pgs-sectiontitle {
      font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted);
      font-weight: 700; margin: 18px 0 8px 2px;
    }
    .pgs-empty {
      text-align: center; padding: 36px 12px; color: var(--muted); font-size: 13px;
    }
    .pgs-row { display: flex; align-items: center; justify-content: space-between; }
    .pgs-chip {
      background: var(--surface2); border: 1px solid var(--border); border-radius: 999px;
      padding: 6px 12px; font-size: 12px; font-weight: 600; color: var(--muted); cursor: pointer;
      transition: all .15s ease;
    }
    .pgs-chip:hover { border-color: rgba(255,203,5,0.35); }
    .pgs-chip.active {
      background: linear-gradient(135deg, #ffe066, var(--yellow));
      color: #14151f; border-color: var(--yellow);
      box-shadow: 0 4px 14px -4px rgba(255,203,5,0.6);
    }
    .pgs-toast {
      position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%);
      background: rgba(30,32,51,0.95); backdrop-filter: blur(8px); border: 1px solid var(--border); color: var(--text);
      padding: 10px 18px; border-radius: 999px; font-size: 13px; z-index: 80; font-weight: 600;
      box-shadow: 0 8px 24px rgba(0,0,0,0.5);
    }
    .pgs-strike { text-decoration: line-through; opacity: 0.55; }
    .pgs-iconbtn {
      background: var(--surface2); border: 1px solid var(--border); border-radius: 10px;
      padding: 7px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
      transition: border-color .15s ease;
    }
    .pgs-iconbtn:hover { border-color: rgba(255,203,5,0.4); }
    .pgs-roundrow {
      display: flex; align-items: center; gap: 6px; background: var(--surface2);
      border: 1px solid var(--border); border-radius: 10px; padding: 8px; margin-bottom: 6px;
    }
    .pgs-cancelbanner {
      background: rgba(255,84,112,0.12); color: var(--red); border: 1px solid rgba(255,84,112,0.35);
      border-radius: 10px; padding: 8px 10px; font-size: 12px; font-weight: 600; margin-bottom: 12px;
      display: flex; align-items: center; gap: 6px;
    }
    .pgs-receiptbox {
      background: var(--surface2); border: 1px solid var(--border); border-radius: 12px;
      padding: 12px; white-space: pre-wrap; font-size: 12px; line-height: 1.6; margin-bottom: 12px;
    }
    /* Desktop ledger layout inspired by the supplied reference */
    .pgs-sidebar { display:none; }
    .finance-page { width:100%; max-width:880px; margin:0 auto; color:#f2f5fb; }
    .finance-heading { display:flex; align-items:center; justify-content:space-between; margin:2px 0 16px; }
    .finance-heading h1 { margin:0; font-size:25px; line-height:1.25; font-weight:800; }
    .finance-back { display:none; }
    .finance-add { display:inline-flex; align-items:center; gap:6px; border:0; border-radius:10px; padding:10px 15px; background:#829cff; color:#10182c!important; font-weight:700; cursor:pointer; }
    .finance-panel { background:#151e2c; border:1px solid #263449; border-radius:13px; padding:16px; }
    .finance-filter-head { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:14px; }
    .finance-filter-head strong { font-size:15px; }
    .finance-filter-head span { color:#9aacc8; font-size:12px; }
    .finance-filter-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; }
    .finance-filter-grid select,.finance-search { min-width:0; height:48px; padding:0 14px; color:#f2f5fb; background:#1b2738; border:1px solid #2a3a51; border-radius:10px; outline:none; font:inherit; font-size:13px; }
    .finance-filter-grid select:focus,.finance-search:focus { border-color:#819cff; }
    .finance-search { width:100%; margin-top:10px; }
    .finance-search::placeholder { color:#77869d; }
    .finance-debt { width:100%; display:flex; justify-content:space-between; margin-top:10px; padding:12px; border:1px solid rgba(255,84,112,.35); border-radius:9px; background:rgba(255,84,112,.08); color:#f2f5fb; cursor:pointer; }
    .finance-day { margin-top:16px; }
    .finance-day-head { display:flex; align-items:center; justify-content:space-between; padding:0 2px 8px; color:#a9c4f5; font-size:12px; }
    .finance-day-head span { color:#b9c8df; }
    .finance-row { min-height:64px; display:flex; align-items:center; gap:12px; padding:9px 2px; border-top:1px solid #29374a; }
    .finance-icon { width:39px; height:39px; border-radius:13px; display:grid; place-items:center; flex-shrink:0; background:#22334b; color:#83a8ff; }
    .finance-icon.income { background:#153b3a; color:#4bd5a1; }
    .finance-icon.expense { background:#26344a; color:#a9c8ff; }
    .finance-row-info { flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
    .finance-row-info strong { font-size:14px; font-weight:650; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .finance-row-info small { color:#8ea1bd; font-size:11px; }
    .finance-amount { font-size:14px; font-weight:750; white-space:nowrap; }
    .finance-amount.income { color:#43d69e; }
    .finance-amount.expense { color:#f0f4fb; }
    .finance-delete button { border:0; background:transparent; color:#8ea1bd; cursor:pointer; padding:6px; }
    .finance-delete button:first-child:not(:only-child) { color:#ff8998; }
    .finance-empty { padding:36px 12px; text-align:center; color:#8797af; }
    @media (min-width:800px) {
      .pgs-root { max-width:none; width:100%; height:100vh; min-height:100vh; margin:0; border-radius:0; display:block; overflow:hidden; background:#0b101a; }
      .pgs-header { display:none!important; }
      .pgs-sidebar { display:block; position:fixed; z-index:35; inset:0 auto 0 0; width:208px; padding:22px 12px; background:#151e2c; border-right:1px solid #29364a; }
      .pgs-sidebrand { padding:0 12px 22px; color:#f4f7fc; }
      .pgs-sidebrand .pgs-display { font-size:16px; font-weight:800; line-height:1.35; }
      .pgs-sidebrand small { color:#8fa1bb; font-size:10px; }
      .pgs-sidebar nav { display:flex; flex-direction:column; gap:5px; }
      .pgs-sidebar nav button { display:flex; align-items:center; gap:14px; width:100%; padding:12px 13px; border:0; border-radius:11px; background:transparent; color:#9aaac0; font-size:14px; text-align:left; cursor:pointer; }
      .pgs-sidebar nav button:hover { background:#1d2a40; color:#e8efff; }
      .pgs-sidebar nav button.active { color:#a9bcff; background:#202f57; }
      .pgs-scroll { position:fixed!important; inset:0 0 0 208px!important; width:auto!important; max-width:none!important; margin:0!important; padding:34px 36px 40px!important; background:#0b101a!important; overflow-y:auto!important; z-index:1!important; }
      .pgs-bottomnav { display:none!important; }
      .finance-page { max-width:880px; }
      .finance-heading { margin-bottom:16px; }
      .finance-heading h1 { font-size:25px; }
    }
    /* Navigation is a persistent left sidebar on desktop and mobile. */
    .pgs-root { max-width:none!important; width:100%!important; margin:0!important; height:100dvh!important; min-height:100dvh!important; overflow:hidden!important; }
    .pgs-header { display:none!important; }
    .pgs-sidebar { display:block!important; position:fixed!important; z-index:100!important; inset:0 auto 0 0!important; width:208px!important; padding:22px 12px!important; overflow-y:auto!important; background:#151e2c!important; border-right:1px solid #29364a!important; }
    .pgs-sidebrand { padding:0 12px 22px!important; color:#f4f7fc!important; }
    .pgs-sidebrand .pgs-display { font-size:16px!important; font-weight:800!important; line-height:1.35!important; }
    .pgs-sidebrand small { color:#8fa1bb!important; font-size:10px!important; }
    .pgs-sidebar nav { display:flex!important; flex-direction:column!important; gap:5px!important; }
    .pgs-sidebar nav button { display:flex!important; align-items:center!important; gap:14px!important; width:100%!important; padding:12px 13px!important; border:0!important; border-radius:11px!important; background:transparent!important; color:#9aaac0!important; font-size:14px!important; text-align:left!important; cursor:pointer!important; }
    .pgs-sidebar nav button:hover { background:#1d2a40!important; color:#e8efff!important; }
    .pgs-sidebar nav button.active { color:#a9bcff!important; background:#202f57!important; }
    .pgs-scroll { position:fixed!important; inset:0 0 0 208px!important; width:auto!important; max-width:none!important; margin:0!important; padding:28px 30px 36px!important; background:#0b101a!important; overflow-y:auto!important; z-index:1!important; }
    .pgs-bottomnav { display:none!important; }
    @media (max-width:799px) {
      .pgs-sidebar { width:176px!important; padding:16px 9px!important; }
      .pgs-sidebrand { padding:0 8px 16px!important; }
      .pgs-sidebar nav button { gap:9px!important; padding:11px 9px!important; font-size:12px!important; }
      .pgs-sidebar nav button svg { width:16px!important; height:16px!important; flex-shrink:0!important; }
      .pgs-scroll { inset:0 0 0 176px!important; padding:18px 14px 28px!important; }
      .finance-heading h1 { font-size:21px; }
      .finance-filter-head { align-items:flex-start; flex-direction:column; gap:4px; }
      .finance-filter-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
      .finance-panel { padding:12px; }
      .finance-row { gap:9px; }
      .finance-icon { width:36px; height:36px; }
      .finance-amount { font-size:12px; }
    }
    /* เมนูหลักแบบแถบด้านซ้าย */
    .pgs-root { max-width:none!important; width:100%!important; margin:0!important; height:100dvh!important; min-height:100dvh!important; overflow:hidden!important; }
    .pgs-header { display:none!important; }
    .pgs-bottomnav.pgs-leftnav {
      position:fixed!important; inset:0 auto 0 0!important; z-index:100!important;
      display:flex!important; flex-direction:column!important; align-items:stretch!important;
      justify-content:flex-start!important; gap:5px!important; width:208px!important; max-width:none!important;
      margin:0!important; padding:22px 12px!important; overflow-y:auto!important;
      background:#151e2c!important; border-top:0!important; border-right:1px solid #29364a!important;
      box-shadow:8px 0 28px rgba(0,0,0,.2)!important; backdrop-filter:none!important;
    }
    .pgs-leftnav-title { padding:0 12px 18px; color:#f4f7fc; font-size:15px; font-weight:800; }
    .pgs-leftnav .pgs-navitem {
      display:flex!important; flex-direction:row!important; align-items:center!important; justify-content:flex-start!important;
      gap:13px!important; width:100%!important; padding:12px 13px!important; border:0!important;
      border-radius:11px!important; background:transparent!important; color:#9aaac0!important;
      font-size:14px!important; font-weight:600!important; text-shadow:none!important; text-align:left!important;
    }
    .pgs-leftnav .pgs-navitem.active { color:#a9bcff!important; background:#202f57!important; }
    .pgs-scroll { position:fixed!important; inset:0 0 0 208px!important; width:auto!important; max-width:none!important; margin:0!important; padding:28px 30px 36px!important; background:#0b101a!important; overflow-y:auto!important; z-index:1!important; }
    @media (max-width:799px) {
      .pgs-bottomnav.pgs-leftnav { width:176px!important; padding:16px 9px!important; }
      .pgs-leftnav-title { padding:0 8px 14px; }
      .pgs-leftnav .pgs-navitem { gap:9px!important; padding:11px 9px!important; font-size:12px!important; }
      .pgs-leftnav .pgs-navitem svg { width:16px!important; height:16px!important; flex-shrink:0!important; }
      .pgs-scroll { inset:0 0 0 176px!important; padding:18px 14px 28px!important; }
    }

    /* --- Visual refresh: clearer hierarchy, calmer surfaces, responsive navigation --- */
    .pgs-root {
      --bg:#0a1020;
      --surface:#121d31;
      --surface2:#192840;
      --border:rgba(151,177,219,.16);
      --yellow:#ffd166;
      --blue:#82a5ff;
      --green:#42d6a0;
      --red:#ff7188;
      --text:#f3f6fc;
      --muted:#9aaac3;
      --radius:18px;
      background:
        radial-gradient(ellipse at 78% -12%,rgba(76,112,205,.18),transparent 42%),
        radial-gradient(ellipse at 8% 90%,rgba(39,174,160,.07),transparent 40%),
        var(--bg)!important;
      color:var(--text);
    }
    .pgs-root button { -webkit-tap-highlight-color:transparent; }
    .pgs-scroll {
      padding:32px clamp(18px,3vw,44px) 48px!important;
      background:transparent!important;
      scrollbar-width:thin;
      scrollbar-color:rgba(145,169,210,.25) transparent;
    }
    .pgs-scroll > * { max-width:1180px; margin-left:auto; margin-right:auto; }
    .pgs-sidebar,.pgs-bottomnav.pgs-leftnav {
      width:236px!important;
      padding:26px 16px!important;
      background:rgba(15,25,43,.96)!important;
      border-right:1px solid rgba(151,177,219,.14)!important;
      box-shadow:12px 0 40px rgba(0,0,0,.14)!important;
      backdrop-filter:blur(18px);
    }
    .pgs-leftnav-title {
      padding:4px 14px 24px!important;
      color:#f6f8ff!important;
      font-size:11px!important;
      letter-spacing:.13em;
      text-transform:uppercase;
    }
    .pgs-sidebar nav button,.pgs-leftnav .pgs-navitem {
      min-height:46px!important;
      gap:13px!important;
      padding:11px 14px!important;
      border:1px solid transparent!important;
      border-radius:13px!important;
      color:#9eacc3!important;
      font-size:13px!important;
      font-weight:600!important;
      transition:background .18s ease,color .18s ease,border-color .18s ease,transform .18s ease;
    }
    .pgs-sidebar nav button:hover,.pgs-leftnav .pgs-navitem:hover {
      color:#f5f7ff!important;
      background:rgba(135,164,220,.09)!important;
      transform:translateX(2px);
    }
    .pgs-sidebar nav button.active,.pgs-leftnav .pgs-navitem.active {
      color:#dce6ff!important;
      background:linear-gradient(110deg,rgba(93,130,218,.24),rgba(93,130,218,.09))!important;
      border-color:rgba(130,165,255,.22)!important;
      box-shadow:inset 3px 0 0 #82a5ff;
    }
    .pgs-leftnav .pgs-navitem.active { text-shadow:none!important; }
    .pgs-scroll { inset:0 0 0 236px!important; }
    .pgs-card,.pgs-statcard {
      background:linear-gradient(145deg,rgba(22,36,59,.96),rgba(17,29,48,.96))!important;
      border:1px solid var(--border)!important;
      border-radius:17px!important;
      box-shadow:0 8px 26px rgba(0,0,0,.13),inset 0 1px 0 rgba(255,255,255,.035)!important;
    }
    .pgs-card { padding:17px!important; }
    button.pgs-card:hover,.pgs-statcard:hover {
      border-color:rgba(130,165,255,.32)!important;
      box-shadow:0 12px 30px rgba(0,0,0,.2)!important;
    }
    .pgs-sectiontitle {
      color:#aebbd1!important;
      font-size:11px!important;
      letter-spacing:.12em!important;
      margin-top:24px!important;
      margin-bottom:11px!important;
    }
    .pgs-btn { min-height:42px; border-radius:12px!important; }
    .pgs-btn-primary {
      background:linear-gradient(135deg,#ffe19a,#ffd166 60%,#f5b942)!important;
      color:#1c2637!important;
      box-shadow:0 7px 18px rgba(245,185,66,.17)!important;
    }
    .pgs-btn-outline,.pgs-iconbtn {
      background:rgba(143,169,213,.07)!important;
      border-color:rgba(151,177,219,.2)!important;
    }
    .pgs-input,.pgs-select,.pgs-textarea {
      min-height:42px;
      background:#111e33!important;
      border-color:rgba(151,177,219,.2)!important;
      border-radius:11px!important;
    }
    .pgs-input:focus,.pgs-select:focus,.pgs-textarea:focus {
      border-color:#82a5ff!important;
      box-shadow:0 0 0 3px rgba(130,165,255,.13)!important;
    }
    .pgs-chip { border-color:rgba(151,177,219,.18)!important; }
    .pgs-chip.active {
      background:rgba(255,209,102,.16)!important;
      border-color:rgba(255,209,102,.45)!important;
      color:#ffe3a3!important;
      box-shadow:none!important;
    }
    .pgs-overlay { background:rgba(3,8,17,.76)!important; backdrop-filter:blur(7px)!important; }
    .pgs-sheet {
      background:#111d31!important;
      border-color:rgba(151,177,219,.18)!important;
    }
    .pgs-toast { background:#1b2a43!important; border-color:rgba(151,177,219,.2)!important; }
    .finance-page { max-width:1180px!important; }
    .finance-panel {
      background:linear-gradient(145deg,#16243a,#111d30)!important;
      border-color:rgba(151,177,219,.16)!important;
      border-radius:17px!important;
      box-shadow:0 8px 26px rgba(0,0,0,.12);
    }
    .finance-filter-grid select,.finance-search {
      background:#111e33!important;
      border-color:rgba(151,177,219,.2)!important;
      border-radius:11px!important;
    }
    .finance-row { border-color:rgba(151,177,219,.12)!important; }
    .finance-day-head { color:#c1d2f1!important; }
    @media (min-width:800px) {
      .pgs-sidebar,.pgs-bottomnav.pgs-leftnav { width:236px!important; }
      .pgs-scroll { inset:0 0 0 236px!important; padding:34px clamp(24px,3.2vw,52px) 48px!important; }
    }
    @media (max-width:799px) {
      .pgs-sidebar,.pgs-bottomnav.pgs-leftnav { width:176px!important; }
      .pgs-scroll { inset:0 0 0 176px!important; padding:22px 18px 34px!important; }
    }
    @media (max-width:560px) {
      .pgs-sidebar,.pgs-bottomnav.pgs-leftnav {
        width:68px!important;
        padding:15px 7px!important;
        align-items:center!important;
      }
      .pgs-leftnav-title { font-size:0!important; height:38px; padding:0!important; }
      .pgs-leftnav .pgs-navitem {
        justify-content:center!important;
        width:48px!important;
        height:48px!important;
        min-height:48px!important;
        padding:0!important;
        margin:2px 0!important;
        border-radius:14px!important;
      }
      .pgs-leftnav .pgs-navitem span { display:none!important; }
      .pgs-leftnav .pgs-navitem svg { width:19px!important; height:19px!important; }
      .pgs-scroll { inset:0 0 0 68px!important; padding:18px 12px 28px!important; }
      .pgs-card { padding:13px!important; }
      .pgs-sectiontitle { margin-top:19px!important; }
      .finance-filter-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
      .finance-heading h1 { font-size:20px!important; }
    }
    @media (prefers-reduced-motion:reduce) {
      .pgs-root *, .pgs-root *::before, .pgs-root *::after {
        animation-duration:.01ms!important; transition-duration:.01ms!important;
        scroll-behavior:auto!important;
      }
    }

    /* =========================================================
       NEW THEME — AURORA / MODERN COMMERCE WORKSPACE
       Replaces the previous dark-blue visual system completely.
       ========================================================= */
    .pgs-root {
      --bg:#050505!important;
      --surface:#101010!important;
      --surface2:#171717!important;
      --border:#292929!important;
      --yellow:#9b7bff!important;
      --blue:#9b7bff!important;
      --green:#12a878!important;
      --red:#e65c72!important;
      --text:#f2f2f2!important;
      --muted:#a0a0a0!important;
      --radius:18px!important;
      color:#f2f2f2!important;
      background:#050505!important;
      font-family:Inter,"Noto Sans Thai",system-ui,sans-serif!important;
    }
    .pgs-root * { box-sizing:border-box; }
    .pgs-root button { color:inherit; }
    .pgs-scroll {
      background:#050505!important;
      padding:30px clamp(18px,3.2vw,52px) 48px!important;
      scrollbar-color:#3a3a3a transparent!important;
    }
    .pgs-scroll > * { max-width:1240px; }
    .pgs-sidebar,.pgs-bottomnav.pgs-leftnav {
      width:252px!important;
      padding:28px 17px!important;
      background:#111111!important;
      border-right:1px solid #292929!important;
      box-shadow:8px 0 32px rgba(34,43,77,.035)!important;
      backdrop-filter:none!important;
    }
    .pgs-sidebrand,.pgs-leftnav-title {
      padding:8px 13px 28px!important;
      color:#f5f5f5!important;
      font-size:12px!important;
      font-weight:800!important;
      letter-spacing:.12em!important;
      text-transform:uppercase!important;
    }
    .pgs-sidebrand .pgs-display { font-size:18px!important; font-weight:850!important; letter-spacing:-.04em!important; color:#f5f5f5!important; }
    .pgs-sidebrand small { display:block; margin-top:6px; color:#888888!important; font-size:11px!important; letter-spacing:0!important; text-transform:none!important; }
    .pgs-sidebar nav,.pgs-leftnav { gap:7px!important; }
    .pgs-sidebar nav button,.pgs-leftnav .pgs-navitem {
      min-height:48px!important;
      display:flex!important; flex-direction:row!important; align-items:center!important;
      gap:13px!important; width:100%!important; padding:12px 14px!important;
      border:1px solid transparent!important; border-radius:13px!important;
      background:transparent!important; color:#a3a3a3!important;
      font-size:13px!important; font-weight:650!important; text-align:left!important;
      text-shadow:none!important; transition:background .18s ease,color .18s ease,transform .18s ease!important;
    }
    .pgs-sidebar nav button svg,.pgs-leftnav .pgs-navitem svg { color:#888888!important; flex-shrink:0!important; }
    .pgs-sidebar nav button:hover,.pgs-leftnav .pgs-navitem:hover { background:#1d172b!important; color:#b49aff!important; transform:translateX(2px); }
    .pgs-sidebar nav button.active,.pgs-leftnav .pgs-navitem.active {
      color:#b49aff!important; background:#211936!important;
      border-color:#3b2d58!important; box-shadow:inset 3px 0 0 #9b7bff!important;
    }
    .pgs-sidebar nav button.active svg,.pgs-leftnav .pgs-navitem.active svg { color:#9b7bff!important; }
    .pgs-card,.pgs-statcard {
      background:#111111!important; border:1px solid #292929!important;
      border-radius:18px!important; padding:18px!important;
      box-shadow:0 5px 20px rgba(36,45,80,.035)!important;
      color:#eeeeee!important;
    }
    button.pgs-card:hover,.pgs-statcard:hover { border-color:#49376e!important; box-shadow:0 12px 28px rgba(73,54,150,.08)!important; }
    .pgs-sectiontitle { color:#a3a3a3!important; font-size:11px!important; font-weight:800!important; letter-spacing:.11em!important; margin:25px 0 12px!important; }
    .pgs-btn { min-height:42px; border-radius:12px!important; font-weight:700!important; }
    .pgs-btn-primary { background:linear-gradient(135deg,#a78bfa,#8057e8)!important; color:#111111!important; box-shadow:0 7px 17px rgba(112,82,239,.22)!important; }
    .pgs-btn-primary:hover { filter:brightness(1.06); }
    .pgs-btn-outline,.pgs-iconbtn { background:#111111!important; border:1px solid #333333!important; color:#b5b5b5!important; }
    .pgs-btn-danger { background:#321b22!important; color:#ff7188!important; }
    .pgs-input,.pgs-select,.pgs-textarea,.finance-filter-grid select,.finance-search {
      background:#111111!important; color:#eeeeee!important; border:1px solid #333333!important;
      border-radius:11px!important; min-height:43px; box-shadow:none!important;
    }
    .pgs-input:focus,.pgs-select:focus,.pgs-textarea:focus { border-color:#a78bfa!important; box-shadow:0 0 0 3px rgba(118,87,246,.11)!important; }
    .pgs-label { color:#a3a3a3!important; font-weight:650!important; }
    .pgs-chip { background:#111111!important; border:1px solid #333333!important; color:#a3a3a3!important; }
    .pgs-chip.active { background:#211936!important; color:#b49aff!important; border-color:#49376e!important; box-shadow:none!important; }
    .pgs-badge { border-radius:8px!important; }
    .pgs-overlay { background:rgba(28,31,52,.42)!important; backdrop-filter:blur(8px)!important; }
    .pgs-sheet { background:#111111!important; color:#eeeeee!important; border:1px solid #333333!important; box-shadow:0 -18px 55px rgba(34,43,77,.15)!important; }
    .pgs-toast { background:#eeeeee!important; color:#111111!important; border:0!important; box-shadow:0 10px 30px rgba(30,34,60,.2)!important; }
    .pgs-roundrow,.pgs-receiptbox { background:#050505!important; border:1px solid #333333!important; color:#dddddd!important; }
    .pgs-cancelbanner { background:#321b22!important; border-color:#63303b!important; }
    .pgs-empty,.finance-empty { color:#929292!important; }
    .finance-page { color:#eeeeee!important; max-width:1240px!important; }
    .finance-heading h1 { color:#eeeeee!important; letter-spacing:-.035em; }
    .finance-panel { background:#111111!important; border:1px solid #303030!important; border-radius:18px!important; box-shadow:0 5px 20px rgba(36,45,80,.035)!important; }
    .finance-row { border-color:#292929!important; }
    .finance-day-head { color:#b5b5b5!important; }
    .finance-row-info small { color:#929292!important; }
    .finance-row-info strong { color:#e8e8e8!important; }
    .finance-icon { background:#211936!important; color:#9b7bff!important; }
    .finance-icon.income { background:#14291f!important; color:#12a878!important; }
    .finance-icon.expense { background:#321b22!important; color:#ff7188!important; }
    .finance-add { background:#9b7bff!important; color:#111111!important; border-radius:11px!important; }
    .pgs-root h1,.pgs-root h2,.pgs-root h3 { letter-spacing:-.025em; }
    .pgs-root table { color:#dddddd; }
    .pgs-root th { color:#a3a3a3; }
    .pgs-root td,.pgs-root th { border-color:#292929; }
    @media (min-width:800px) {
      .pgs-scroll { inset:0 0 0 252px!important; padding:36px clamp(26px,3.4vw,58px) 52px!important; }
      .pgs-sidebar,.pgs-bottomnav.pgs-leftnav { width:252px!important; }
    }
    @media (max-width:799px) {
      .pgs-sidebar,.pgs-bottomnav.pgs-leftnav { width:190px!important; padding:20px 10px!important; }
      .pgs-leftnav-title { padding:5px 10px 19px!important; }
      .pgs-leftnav .pgs-navitem { gap:10px!important; padding:11px 10px!important; font-size:12px!important; }
      .pgs-scroll { inset:0 0 0 190px!important; padding:22px 16px 34px!important; }
    }
    @media (max-width:560px) {
      .pgs-sidebar,.pgs-bottomnav.pgs-leftnav { width:70px!important; padding:17px 8px!important; align-items:center!important; }
      .pgs-leftnav-title { font-size:0!important; height:38px!important; padding:0!important; }
      .pgs-leftnav .pgs-navitem { width:50px!important; height:49px!important; min-height:49px!important; justify-content:center!important; padding:0!important; margin:2px 0!important; border-radius:14px!important; }
      .pgs-leftnav .pgs-navitem span { display:none!important; }
      .pgs-leftnav .pgs-navitem svg { width:19px!important; height:19px!important; }
      .pgs-scroll { inset:0 0 0 70px!important; padding:18px 12px 28px!important; }
      .pgs-card,.pgs-statcard { padding:13px!important; border-radius:15px!important; }
      .finance-filter-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
      .finance-heading h1 { font-size:20px!important; }
    }
    @media (prefers-reduced-motion:reduce) {
      .pgs-root *, .pgs-root *::before, .pgs-root *::after { animation-duration:.01ms!important; transition-duration:.01ms!important; scroll-behavior:auto!important; }
    }

    /* Mobile-first usability overrides: keep desktop layout unchanged. */
    @media (max-width: 640px) {
      .pgs-root {
        width:100%!important; max-width:none!important; min-width:0!important;
        height:100dvh!important; min-height:100dvh!important; overflow:hidden!important;
      }
      /* Replace the narrow left icon rail with a thumb-friendly bottom menu. */
      .pgs-bottomnav.pgs-leftnav {
        position:fixed!important; inset:auto 0 0 0!important;
        width:100%!important; max-width:none!important; height:calc(68px + env(safe-area-inset-bottom))!important;
        min-height:calc(68px + env(safe-area-inset-bottom))!important;
        padding:6px 6px calc(6px + env(safe-area-inset-bottom))!important;
        margin:0!important; display:flex!important; flex-direction:row!important;
        align-items:stretch!important; justify-content:flex-start!important; gap:4px!important;
        overflow-x:auto!important; overflow-y:hidden!important; overscroll-behavior-x:contain;
        -webkit-overflow-scrolling:touch; scrollbar-width:none!important;
        background:rgba(17,17,17,.97)!important; border-right:0!important;
        border-top:1px solid #303030!important; box-shadow:0 -8px 28px rgba(0,0,0,.3)!important;
      }
      .pgs-bottomnav.pgs-leftnav::-webkit-scrollbar { display:none!important; }
      .pgs-leftnav-title { display:none!important; }
      .pgs-leftnav .pgs-navitem {
        flex:0 0 66px!important; width:66px!important; min-width:66px!important;
        height:54px!important; min-height:54px!important; margin:0!important;
        padding:5px 3px!important; display:flex!important; flex-direction:column!important;
        align-items:center!important; justify-content:center!important; gap:3px!important;
        border:1px solid transparent!important; border-radius:11px!important;
        font-size:9px!important; line-height:1.15!important; text-align:center!important;
        white-space:normal!important;
      }
      .pgs-leftnav .pgs-navitem span {
        display:block!important; max-width:60px!important; overflow:hidden!important;
        text-overflow:ellipsis!important; white-space:nowrap!important;
      }
      .pgs-leftnav .pgs-navitem svg { width:19px!important; height:19px!important; flex:0 0 auto!important; }
      .pgs-leftnav .pgs-navitem.active { box-shadow:inset 0 2px 0 #9b7bff!important; }
      .pgs-scroll {
        position:fixed!important; inset:0 0 calc(68px + env(safe-area-inset-bottom)) 0!important;
        width:100%!important; max-width:none!important; margin:0!important;
        padding:16px 12px 24px!important; overflow-x:hidden!important; overflow-y:auto!important;
        -webkit-overflow-scrolling:touch;
      }
      .pgs-scroll > * { width:100%!important; max-width:100%!important; min-width:0!important; }
      .pgs-card,.pgs-statcard { min-width:0!important; }
      .pgs-root input,.pgs-root select,.pgs-root textarea { max-width:100%; font-size:16px!important; }
      .pgs-root button { touch-action:manipulation; }
      .pgs-root table { display:block!important; max-width:100%!important; overflow-x:auto!important; -webkit-overflow-scrolling:touch; }
      .pgs-root img { max-width:100%; height:auto; }
      .finance-page { width:100%!important; max-width:100%!important; }
      .finance-heading { gap:8px; flex-wrap:wrap; }
      .finance-filter-grid { grid-template-columns:repeat(2,minmax(0,1fr))!important; }
      .finance-filter-grid select { min-width:0!important; width:100%!important; }
      .finance-row { min-width:0; }
      .finance-row-info { min-width:0; }
      .finance-amount { white-space:nowrap; }
      .pgs-overlay { padding:10px!important; }
      .pgs-overlay > * { max-width:100%!important; max-height:calc(100dvh - 20px)!important; overflow-y:auto!important; }
    }
    @media (max-width:380px) {
      .pgs-scroll { padding-left:9px!important; padding-right:9px!important; }
      .pgs-leftnav .pgs-navitem { flex-basis:61px!important; min-width:61px!important; width:61px!important; }
      .pgs-leftnav .pgs-navitem span { max-width:56px!important; font-size:8px!important; }
      .finance-filter-grid { grid-template-columns:minmax(0,1fr)!important; }
    }
    @media (max-width:640px) and (orientation:landscape) {
      .pgs-bottomnav.pgs-leftnav { height:58px!important; min-height:58px!important; }
      .pgs-leftnav .pgs-navitem { height:46px!important; min-height:46px!important; }
      .pgs-scroll { inset:0 0 58px 0!important; }
    }
  `}</style>
);
}
