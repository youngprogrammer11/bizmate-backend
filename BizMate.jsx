import { useState } from "react";

const COLORS = {
  primary: "#1E88E5",
  primaryDark: "#1565C0",
  green: "#00C853",
  greenDark: "#00A040",
  bg: "#F5F7FA",
  card: "#FFFFFF",
  red: "#E53935",
  amber: "#FFB300",
  text: "#1A1D23",
  muted: "#7A8394",
  border: "#E8ECF0",
};

const fmt = (n) => `₦${Number(n).toLocaleString("en-NG")}`;

// ─── Sample data ──────────────────────────────────────────────────────────────
const initSales = [
  { id: 1, item_name: "Bags of Rice (10)", amount: 45000, date: "2025-03-08", note: "" },
  { id: 2, item_name: "Palm Oil (5 kegs)", amount: 22000, date: "2025-03-08", note: "Market sale" },
  { id: 3, item_name: "Tomatoes (crate)", amount: 8500, date: "2025-03-07", note: "" },
];
const initExpenses = [
  { id: 1, expense_name: "Market transport", amount: 3000, category: "Transport", date: "2025-03-08", note: "" },
  { id: 2, expense_name: "Shop rent", amount: 20000, category: "Rent", date: "2025-03-07", note: "Monthly" },
  { id: 3, expense_name: "Generator fuel", amount: 5000, category: "Utilities", date: "2025-03-06", note: "" },
];
const initDebts = [
  { id: 1, customer_name: "Ade Martins", phone_number: "08012345678", amount: 15000, due_date: "2025-03-05", status: "overdue" },
  { id: 2, customer_name: "Grace Okafor", phone_number: "08034567890", amount: 8000, due_date: "2025-03-15", status: "unpaid" },
  { id: 3, customer_name: "Chukwu Emeka", phone_number: "08098765432", amount: 5000, due_date: "2025-02-28", status: "paid" },
];
const initWorkers = [
  { id: 1, name: "Segun Adeyemi", skill: "Plumber", location: "Lagos Island", phone_number: "08011223344", rating: 4.8, bio: "10 years experience. Available daily.", rating_count: 24 },
  { id: 2, name: "Fatima Bello", skill: "Electrician", location: "Ikeja, Lagos", phone_number: "08055667788", rating: 4.5, bio: "Certified electrician. Fast response.", rating_count: 18 },
  { id: 3, name: "Tunde Obi", skill: "Carpenter", location: "Surulere, Lagos", phone_number: "08033445566", rating: 4.2, bio: "Furniture and door specialist.", rating_count: 12 },
  { id: 4, name: "Ngozi Eze", skill: "Tailor", location: "Alaba, Lagos", phone_number: "08077889900", rating: 4.9, bio: "Native & modern wear. Quick turnaround.", rating_count: 41 },
  { id: 5, name: "Musa Ibrahim", skill: "Mason", location: "Abuja", phone_number: "08099001122", rating: 4.0, bio: "Blocks, tiles, plaster. Good rates.", rating_count: 9 },
];

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=DM+Sans:wght@400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #F5F7FA; font-family: 'DM Sans', sans-serif; }
  .app { max-width: 390px; margin: 0 auto; min-height: 100vh; background: #F5F7FA; position: relative; padding-bottom: 80px; }
  .screen { padding: 0 16px; }
  .card { background: #fff; border-radius: 16px; padding: 16px; margin-bottom: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
  .btn { border: none; cursor: pointer; border-radius: 12px; font-family: 'DM Sans', sans-serif; font-weight: 500; transition: all 0.15s; }
  .btn:active { transform: scale(0.97); }
  .btn-primary { background: #1E88E5; color: #fff; padding: 14px 20px; font-size: 15px; width: 100%; }
  .btn-green { background: #00C853; color: #fff; padding: 14px 20px; font-size: 15px; width: 100%; }
  .btn-outline { background: transparent; border: 1.5px solid #E8ECF0; color: #1A1D23; padding: 10px 16px; font-size: 14px; }
  .btn-danger { background: #FFF0F0; color: #E53935; padding: 8px 14px; font-size: 13px; }
  .btn-success { background: #F0FFF5; color: #00C853; padding: 8px 14px; font-size: 13px; }
  .tag { display: inline-block; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
  .tag-red { background: #FFF0F0; color: #E53935; }
  .tag-green { background: #F0FFF5; color: #00A040; }
  .tag-amber { background: #FFF8E1; color: #E65100; }
  .fab { position: fixed; bottom: 90px; right: 20px; width: 56px; height: 56px; border-radius: 28px; background: #1E88E5; color: #fff; font-size: 28px; border: none; cursor: pointer; box-shadow: 0 4px 16px rgba(30,136,229,0.4); display: flex; align-items: center; justify-content: center; z-index: 99; transition: all 0.15s; }
  .fab:active { transform: scale(0.93); }
  .input { width: 100%; padding: 13px 14px; border: 1.5px solid #E8ECF0; border-radius: 12px; font-size: 15px; font-family: 'DM Sans', sans-serif; outline: none; color: #1A1D23; background: #FAFBFC; transition: border 0.2s; }
  .input:focus { border-color: #1E88E5; background: #fff; }
  .select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%237A8394' stroke-width='1.5' fill='none'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 14px center; }
  .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 200; display: flex; align-items: flex-end; }
  .modal { background: #fff; border-radius: 24px 24px 0 0; padding: 24px 20px 40px; width: 100%; max-height: 90vh; overflow-y: auto; }
  .modal-handle { width: 40px; height: 4px; background: #E8ECF0; border-radius: 2px; margin: 0 auto 20px; }
  .bottomnav { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 390px; background: #fff; border-top: 1px solid #E8ECF0; display: flex; z-index: 100; }
  .nav-item { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 10px 0; cursor: pointer; gap: 4px; }
  .nav-label { font-size: 11px; font-weight: 500; }
  .header { padding: 52px 0 16px; display: flex; align-items: center; justify-content: space-between; }
  .sora { font-family: 'Sora', sans-serif; }
  .stars { color: #FFB300; font-size: 13px; }
  .divider { height: 1px; background: #E8ECF0; margin: 12px 0; }
  .search-bar { background: #fff; border: 1.5px solid #E8ECF0; border-radius: 14px; padding: 11px 14px 11px 42px; width: 100%; font-size: 14px; font-family: 'DM Sans', sans-serif; outline: none; }
  .search-wrap { position: relative; margin-bottom: 16px; }
  .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #7A8394; font-size: 16px; }
  .profit-positive { color: #00C853; }
  .profit-negative { color: #E53935; }
  .summary-row { display: flex; gap: 10px; margin-bottom: 12px; }
  .summary-card { flex: 1; background: #fff; border-radius: 14px; padding: 14px 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
  .tab-bar { display: flex; background: #EEF2F7; border-radius: 12px; padding: 4px; margin-bottom: 16px; }
  .tab { flex: 1; text-align: center; padding: 9px; border-radius: 9px; font-size: 14px; font-weight: 500; cursor: pointer; transition: all 0.2s; color: #7A8394; }
  .tab.active { background: #fff; color: #1E88E5; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
`;

function StarRating({ rating }) {
  return (
    <span className="stars">
      {"★".repeat(Math.floor(rating))}{"☆".repeat(5 - Math.floor(rating))}
      <span style={{ color: "#7A8394", fontSize: 12, marginLeft: 4 }}>{rating.toFixed(1)}</span>
    </span>
  );
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        <h2 className="sora" style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: COLORS.text }}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

function Label({ children }) {
  return <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.muted, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>{children}</div>;
}

function FieldGroup({ label, children }) {
  return <div style={{ marginBottom: 16 }}><Label>{label}</Label>{children}</div>;
}

// ─── Dashboard Screen ─────────────────────────────────────────────────────────
function Dashboard({ sales, expenses, debts, setActiveTab, setShowAddSale, setShowAddExpense, setShowAddDebt }) {
  const todaySales = sales.filter(s => s.date === "2025-03-08").reduce((a, b) => a + b.amount, 0);
  const todayExp   = expenses.filter(e => e.date === "2025-03-08").reduce((a, b) => a + b.amount, 0);
  const profit     = todaySales - todayExp;
  const totalDebt  = debts.filter(d => d.status !== "paid").reduce((a, b) => a + b.amount, 0);

  return (
    <div className="screen">
      <div className="header">
        <div>
          <div style={{ fontSize: 13, color: COLORS.muted, fontWeight: 500 }}>Good morning 👋</div>
          <div className="sora" style={{ fontSize: 20, fontWeight: 800, color: COLORS.text }}>Mama Chidi Store</div>
        </div>
        <div style={{ width: 42, height: 42, borderRadius: 21, background: "#E3F2FD", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏪</div>
      </div>

      {/* Insight banner */}
      <div style={{ background: "linear-gradient(135deg, #1E88E5, #1565C0)", borderRadius: 16, padding: "14px 16px", marginBottom: 16, color: "#fff" }}>
        <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>💡 Smart Insight</div>
        <div className="sora" style={{ fontSize: 14, fontWeight: 600 }}>You made ₦120,000 profit this week! 🎉</div>
      </div>

      {/* Summary cards */}
      <div className="summary-row">
        <div className="summary-card">
          <div style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Today's Sales</div>
          <div className="sora" style={{ fontSize: 20, fontWeight: 800, color: COLORS.green, marginTop: 4 }}>{fmt(todaySales)}</div>
        </div>
        <div className="summary-card">
          <div style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Expenses</div>
          <div className="sora" style={{ fontSize: 20, fontWeight: 800, color: COLORS.red, marginTop: 4 }}>{fmt(todayExp)}</div>
        </div>
      </div>
      <div className="summary-row">
        <div className="summary-card">
          <div style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Today's Profit</div>
          <div className={`sora ${profit >= 0 ? "profit-positive" : "profit-negative"}`} style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>{fmt(profit)}</div>
        </div>
        <div className="summary-card">
          <div style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Total Debt</div>
          <div className="sora" style={{ fontSize: 20, fontWeight: 800, color: COLORS.amber, marginTop: 4 }}>{fmt(totalDebt)}</div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="card" style={{ padding: 16 }}>
        <div className="sora" style={{ fontWeight: 700, fontSize: 15, marginBottom: 14, color: COLORS.text }}>Quick Actions</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn btn-primary" style={{ flex: 1, padding: "12px 10px", fontSize: 13 }} onClick={() => setShowAddSale(true)}>
            💰 Add Sale
          </button>
          <button className="btn btn-green" style={{ flex: 1, padding: "12px 10px", fontSize: 13 }} onClick={() => setShowAddExpense(true)}>
            🧾 Add Expense
          </button>
          <button className="btn btn-outline" style={{ flex: 1, padding: "12px 10px", fontSize: 13, borderColor: COLORS.amber, color: COLORS.amber }} onClick={() => setShowAddDebt(true)}>
            👤 Add Debt
          </button>
        </div>
      </div>

      {/* Recent sales */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div className="sora" style={{ fontWeight: 700, fontSize: 15 }}>Recent Sales</div>
          <button className="btn btn-outline" style={{ padding: "6px 12px", fontSize: 12, color: COLORS.primary }} onClick={() => setActiveTab("transactions")}>See all</button>
        </div>
        {sales.slice(0, 3).map(s => (
          <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 10, marginBottom: 10, borderBottom: `1px solid ${COLORS.border}` }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text }}>{s.item_name}</div>
              <div style={{ fontSize: 12, color: COLORS.muted }}>{s.date}</div>
            </div>
            <div style={{ fontWeight: 700, color: COLORS.green, fontSize: 15 }}>{fmt(s.amount)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Transactions Screen ──────────────────────────────────────────────────────
function Transactions({ sales, expenses, setSales, setExpenses, setShowAddSale, setShowAddExpense }) {
  const [tab, setTab] = useState("sales");

  return (
    <div className="screen">
      <div className="header" style={{ paddingTop: 52 }}>
        <div className="sora" style={{ fontSize: 22, fontWeight: 800, color: COLORS.text }}>Transactions</div>
      </div>
      <div className="tab-bar">
        <div className={`tab ${tab === "sales" ? "active" : ""}`} onClick={() => setTab("sales")}>💰 Sales</div>
        <div className={`tab ${tab === "expenses" ? "active" : ""}`} onClick={() => setTab("expenses")}>🧾 Expenses</div>
      </div>

      {tab === "sales" ? (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ fontSize: 13, color: COLORS.muted }}>
              Total: <strong style={{ color: COLORS.green }}>{fmt(sales.reduce((a, b) => a + b.amount, 0))}</strong>
            </div>
          </div>
          {sales.map(s => (
            <div className="card" key={s.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15, color: COLORS.text }}>{s.item_name}</div>
                <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{s.date}{s.note ? " · " + s.note : ""}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: COLORS.green, fontSize: 16 }}>{fmt(s.amount)}</div>
                <button className="btn btn-danger" style={{ marginTop: 6, fontSize: 12, padding: "4px 10px" }} onClick={() => setSales(prev => prev.filter(x => x.id !== s.id))}>Delete</button>
              </div>
            </div>
          ))}
        </>
      ) : (
        <>
          <div style={{ marginBottom: 12, fontSize: 13, color: COLORS.muted }}>
            Total: <strong style={{ color: COLORS.red }}>{fmt(expenses.reduce((a, b) => a + b.amount, 0))}</strong>
          </div>
          {expenses.map(e => (
            <div className="card" key={e.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15, color: COLORS.text }}>{e.expense_name}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  <span className="tag tag-amber">{e.category}</span>
                  <span style={{ fontSize: 12, color: COLORS.muted }}>{e.date}</span>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: COLORS.red, fontSize: 16 }}>{fmt(e.amount)}</div>
                <button className="btn btn-danger" style={{ marginTop: 6, fontSize: 12, padding: "4px 10px" }} onClick={() => setExpenses(prev => prev.filter(x => x.id !== e.id))}>Delete</button>
              </div>
            </div>
          ))}
        </>
      )}

      <button className="fab" onClick={() => tab === "sales" ? setShowAddSale(true) : setShowAddExpense(true)}>+</button>
    </div>
  );
}

// ─── Debts Screen ─────────────────────────────────────────────────────────────
function Debts({ debts, setDebts, setShowAddDebt }) {
  const badge = (status) => {
    if (status === "overdue") return <span className="tag tag-red">Overdue 🔴</span>;
    if (status === "paid")    return <span className="tag tag-green">Paid ✅</span>;
    return <span className="tag tag-amber">Pending 🟡</span>;
  };

  return (
    <div className="screen">
      <div className="header">
        <div className="sora" style={{ fontSize: 22, fontWeight: 800, color: COLORS.text }}>Debt Tracker</div>
        <div style={{ fontSize: 13, color: COLORS.muted }}>
          Outstanding: <strong style={{ color: COLORS.red }}>{fmt(debts.filter(d => d.status !== "paid").reduce((a, b) => a + b.amount, 0))}</strong>
        </div>
      </div>

      {debts.map(d => (
        <div className="card" key={d.id}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.text }}>{d.customer_name}</div>
              <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>📞 {d.phone_number}</div>
              <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>Due: {d.due_date}</div>
              <div style={{ marginTop: 8 }}>{badge(d.status)}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="sora" style={{ fontWeight: 800, fontSize: 20, color: d.status === "paid" ? COLORS.green : COLORS.red }}>{fmt(d.amount)}</div>
              {d.status !== "paid" && (
                <button className="btn btn-success" style={{ marginTop: 8, fontSize: 12 }}
                  onClick={() => setDebts(prev => prev.map(x => x.id === d.id ? { ...x, status: "paid" } : x))}>
                  Mark Paid ✅
                </button>
              )}
            </div>
          </div>
        </div>
      ))}

      <button className="fab" onClick={() => setShowAddDebt(true)}>+</button>
    </div>
  );
}

// ─── Workers Screen ───────────────────────────────────────────────────────────
function Workers({ workers }) {
  const [q, setQ] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [selected, setSelected] = useState(null);

  const skills = [...new Set(workers.map(w => w.skill))];
  const filtered = workers.filter(w => {
    const match = q === "" || w.name.toLowerCase().includes(q.toLowerCase()) || w.skill.toLowerCase().includes(q.toLowerCase());
    const sk = skillFilter === "" || w.skill === skillFilter;
    return match && sk;
  });

  if (selected) {
    const w = selected;
    return (
      <div className="screen">
        <div style={{ paddingTop: 52 }}>
          <button className="btn btn-outline" style={{ marginBottom: 16, padding: "8px 16px", fontSize: 13 }} onClick={() => setSelected(null)}>← Back</button>
          <div className="card">
            <div style={{ textAlign: "center", paddingTop: 8 }}>
              <div style={{ width: 72, height: 72, borderRadius: 36, background: "#E3F2FD", margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>👷</div>
              <div className="sora" style={{ fontSize: 20, fontWeight: 800, color: COLORS.text }}>{w.name}</div>
              <div style={{ color: COLORS.primary, fontWeight: 600, marginTop: 4 }}>{w.skill}</div>
              <div style={{ color: COLORS.muted, fontSize: 13, marginTop: 4 }}>📍 {w.location}</div>
              <div style={{ marginTop: 6 }}><StarRating rating={w.rating} /> <span style={{ color: COLORS.muted, fontSize: 12 }}>({w.rating_count} reviews)</span></div>
            </div>
            <div className="divider" />
            <div style={{ fontSize: 14, color: COLORS.text, lineHeight: 1.6 }}>{w.bio}</div>
            <div className="divider" />
            <a href={`tel:${w.phone_number}`} style={{ textDecoration: "none" }}>
              <button className="btn btn-primary" style={{ marginTop: 4 }}>📞 Call {w.name.split(" ")[0]}</button>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <div className="header">
        <div className="sora" style={{ fontSize: 22, fontWeight: 800, color: COLORS.text }}>Find Workers</div>
      </div>
      <div className="search-wrap">
        <span className="search-icon">🔍</span>
        <input className="search-bar" placeholder="Search by name or skill..." value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 16, paddingBottom: 4 }}>
        <button className={`btn btn-outline ${skillFilter === "" ? "active" : ""}`} style={{ whiteSpace: "nowrap", padding: "7px 14px", fontSize: 13, background: skillFilter === "" ? COLORS.primary : "#fff", color: skillFilter === "" ? "#fff" : COLORS.text, borderColor: skillFilter === "" ? COLORS.primary : COLORS.border }} onClick={() => setSkillFilter("")}>All</button>
        {skills.map(s => (
          <button key={s} className="btn btn-outline" style={{ whiteSpace: "nowrap", padding: "7px 14px", fontSize: 13, background: skillFilter === s ? COLORS.primary : "#fff", color: skillFilter === s ? "#fff" : COLORS.text, borderColor: skillFilter === s ? COLORS.primary : COLORS.border }} onClick={() => setSkillFilter(skillFilter === s ? "" : s)}>{s}</button>
        ))}
      </div>

      {filtered.map(w => (
        <div className="card" key={w.id} style={{ display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }} onClick={() => setSelected(w)}>
          <div style={{ width: 50, height: 50, borderRadius: 25, background: "#E3F2FD", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>👷</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.text }}>{w.name}</div>
            <div style={{ fontSize: 13, color: COLORS.primary, fontWeight: 600 }}>{w.skill}</div>
            <div style={{ fontSize: 12, color: COLORS.muted }}>📍 {w.location}</div>
            <StarRating rating={w.rating} />
          </div>
          <button className="btn btn-primary" style={{ padding: "8px 14px", fontSize: 13, whiteSpace: "nowrap" }}>Call</button>
        </div>
      ))}

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px 0", color: COLORS.muted }}>
          <div style={{ fontSize: 40 }}>🔍</div>
          <div style={{ marginTop: 10, fontWeight: 600 }}>No workers found</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Try a different skill or location</div>
        </div>
      )}
    </div>
  );
}

// ─── Profile Screen ───────────────────────────────────────────────────────────
function Profile() {
  return (
    <div className="screen">
      <div className="header">
        <div className="sora" style={{ fontSize: 22, fontWeight: 800, color: COLORS.text }}>Profile</div>
      </div>
      <div className="card" style={{ textAlign: "center", padding: 24 }}>
        <div style={{ width: 80, height: 80, borderRadius: 40, background: "linear-gradient(135deg, #1E88E5, #00C853)", margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>🏪</div>
        <div className="sora" style={{ fontSize: 20, fontWeight: 800, color: COLORS.text }}>Mama Chidi Store</div>
        <div style={{ color: COLORS.muted, fontSize: 14, marginTop: 4 }}>Chidi Okonkwo</div>
        <div style={{ color: COLORS.muted, fontSize: 14 }}>📞 08012345678</div>
      </div>

      {[
        { icon: "📊", label: "Business Reports", sub: "Coming soon" },
        { icon: "🔔", label: "Notifications", sub: "Debt reminders enabled" },
        { icon: "🔒", label: "Change Password", sub: "" },
        { icon: "💎", label: "Upgrade to Pro", sub: "Unlock advanced analytics", highlight: true },
        { icon: "🚪", label: "Logout", sub: "", danger: true },
      ].map((item, i) => (
        <div className="card" key={i} style={{ display: "flex", alignItems: "center", gap: 14, cursor: "pointer", borderLeft: item.highlight ? `3px solid ${COLORS.green}` : item.danger ? `3px solid ${COLORS.red}` : "none" }}>
          <div style={{ fontSize: 24 }}>{item.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 15, color: item.danger ? COLORS.red : COLORS.text }}>{item.label}</div>
            {item.sub && <div style={{ fontSize: 12, color: COLORS.muted }}>{item.sub}</div>}
          </div>
          <div style={{ color: COLORS.muted }}>›</div>
        </div>
      ))}

      <div style={{ textAlign: "center", padding: "20px 0", fontSize: 12, color: COLORS.muted }}>
        BizMate v1.0.0 · Made with ❤️ for Nigerian businesses
      </div>
    </div>
  );
}

// ─── Add Modals ───────────────────────────────────────────────────────────────
function AddSaleModal({ open, onClose, onSave }) {
  const [form, setForm] = useState({ item_name: "", amount: "", date: "2025-03-08", note: "" });
  const save = () => {
    if (!form.item_name || !form.amount) return;
    onSave({ ...form, amount: Number(form.amount), id: Date.now() });
    setForm({ item_name: "", amount: "", date: "2025-03-08", note: "" });
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="💰 Record Sale">
      <FieldGroup label="Item Name"><input className="input" placeholder="e.g. Bags of Rice" value={form.item_name} onChange={e => setForm({ ...form, item_name: e.target.value })} /></FieldGroup>
      <FieldGroup label="Amount (₦)"><input className="input" type="number" placeholder="0" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></FieldGroup>
      <FieldGroup label="Date"><input className="input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></FieldGroup>
      <FieldGroup label="Note (optional)"><input className="input" placeholder="Any note..." value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} /></FieldGroup>
      <button className="btn btn-primary" onClick={save}>Save Sale</button>
    </Modal>
  );
}

function AddExpenseModal({ open, onClose, onSave }) {
  const [form, setForm] = useState({ expense_name: "", amount: "", category: "Other", date: "2025-03-08", note: "" });
  const save = () => {
    if (!form.expense_name || !form.amount) return;
    onSave({ ...form, amount: Number(form.amount), id: Date.now() });
    setForm({ expense_name: "", amount: "", category: "Other", date: "2025-03-08", note: "" });
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="🧾 Record Expense">
      <FieldGroup label="Expense Name"><input className="input" placeholder="e.g. Transport, Fuel" value={form.expense_name} onChange={e => setForm({ ...form, expense_name: e.target.value })} /></FieldGroup>
      <FieldGroup label="Amount (₦)"><input className="input" type="number" placeholder="0" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></FieldGroup>
      <FieldGroup label="Category">
        <select className="input select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
          {["Rent","Salary","Transport","Stock","Utilities","Marketing","Other"].map(c => <option key={c}>{c}</option>)}
        </select>
      </FieldGroup>
      <FieldGroup label="Date"><input className="input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></FieldGroup>
      <FieldGroup label="Note"><input className="input" placeholder="Any note..." value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} /></FieldGroup>
      <button className="btn btn-green" onClick={save}>Save Expense</button>
    </Modal>
  );
}

function AddDebtModal({ open, onClose, onSave }) {
  const [form, setForm] = useState({ customer_name: "", phone_number: "", amount: "", due_date: "", status: "unpaid" });
  const save = () => {
    if (!form.customer_name || !form.amount || !form.due_date) return;
    onSave({ ...form, amount: Number(form.amount), id: Date.now() });
    setForm({ customer_name: "", phone_number: "", amount: "", due_date: "", status: "unpaid" });
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="👤 Add Debt Record">
      <FieldGroup label="Customer Name"><input className="input" placeholder="e.g. John Adeyemi" value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })} /></FieldGroup>
      <FieldGroup label="Phone Number"><input className="input" type="tel" placeholder="080XXXXXXXX" value={form.phone_number} onChange={e => setForm({ ...form, phone_number: e.target.value })} /></FieldGroup>
      <FieldGroup label="Amount Owed (₦)"><input className="input" type="number" placeholder="0" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></FieldGroup>
      <FieldGroup label="Due Date"><input className="input" type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} /></FieldGroup>
      <button className="btn btn-primary" style={{ background: COLORS.amber, color: "#fff" }} onClick={save}>Save Debt Record</button>
    </Modal>
  );
}

// ─── Bottom Navigation ────────────────────────────────────────────────────────
function BottomNav({ active, setActive }) {
  const items = [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "transactions", icon: "💳", label: "Transactions" },
    { id: "debts", icon: "📋", label: "Debts" },
    { id: "workers", icon: "👷", label: "Workers" },
    { id: "profile", icon: "👤", label: "Profile" },
  ];
  return (
    <nav className="bottomnav">
      {items.map(item => (
        <div key={item.id} className="nav-item" onClick={() => setActive(item.id)}>
          <div style={{ fontSize: 22, filter: active === item.id ? "none" : "grayscale(1) opacity(0.5)", transition: "all 0.2s" }}>{item.icon}</div>
          <div className="nav-label" style={{ color: active === item.id ? COLORS.primary : COLORS.muted, fontWeight: active === item.id ? 700 : 400 }}>{item.label}</div>
        </div>
      ))}
    </nav>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function BizMate() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sales, setSales] = useState(initSales);
  const [expenses, setExpenses] = useState(initExpenses);
  const [debts, setDebts] = useState(initDebts);
  const [showAddSale, setShowAddSale] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddDebt, setShowAddDebt] = useState(false);

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        {activeTab === "dashboard"    && <Dashboard sales={sales} expenses={expenses} debts={debts} setActiveTab={setActiveTab} setShowAddSale={setShowAddSale} setShowAddExpense={setShowAddExpense} setShowAddDebt={setShowAddDebt} />}
        {activeTab === "transactions" && <Transactions sales={sales} expenses={expenses} setSales={setSales} setExpenses={setExpenses} setShowAddSale={setShowAddSale} setShowAddExpense={setShowAddExpense} />}
        {activeTab === "debts"        && <Debts debts={debts} setDebts={setDebts} setShowAddDebt={setShowAddDebt} />}
        {activeTab === "workers"      && <Workers workers={initWorkers} />}
        {activeTab === "profile"      && <Profile />}
        <BottomNav active={activeTab} setActive={setActiveTab} />
      </div>

      <AddSaleModal    open={showAddSale}    onClose={() => setShowAddSale(false)}    onSave={s => setSales(prev => [s, ...prev])} />
      <AddExpenseModal open={showAddExpense} onClose={() => setShowAddExpense(false)} onSave={e => setExpenses(prev => [e, ...prev])} />
      <AddDebtModal    open={showAddDebt}    onClose={() => setShowAddDebt(false)}    onSave={d => setDebts(prev => [d, ...prev])} />
    </>
  );
}
