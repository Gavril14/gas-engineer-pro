import { useState, useRef, useEffect } from "react";

// ─── STYLES ──────────────────────────────────────────────────────────────────
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=Barlow:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; background: #0d1117; font-family: 'Barlow', sans-serif; color: #e8eaf0; -webkit-tap-highlight-color: transparent; }
  :root {
    --bg: #0d1117;
    --surface: #161b22;
    --surface2: #1f2733;
    --border: #2a3341;
    --accent: #f97316;
    --accent2: #fb923c;
    --blue: #3b82f6;
    --green: #22c55e;
    --red: #ef4444;
    --yellow: #eab308;
    --text: #e8eaf0;
    --text2: #8b949e;
    --radius: 12px;
  }
  button { cursor: pointer; border: none; background: none; font-family: inherit; }
  input, select, textarea { font-family: inherit; }
  input:focus, select:focus, textarea:focus { outline: none; }
  * { scrollbar-width: thin; scrollbar-color: var(--border) transparent; }
  *::-webkit-scrollbar { width: 4px; }
  *::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

  /* PRINT STYLES */
  @media print {
    body { background: white !important; color: black !important; }
    .no-print { display: none !important; }
    .print-area { background: white !important; color: black !important; padding: 0 !important; }
    .print-area * { color: black !important; background: white !important; border-color: #ccc !important; }
  }
`;

// ─── SEED DATA ────────────────────────────────────────────────────────────────
const INITIAL_COMPANIES = [
  { id: "co1", name: "Max Building Services Ltd", gasSafeNo: "GS-MAX-001", address: "88 Antelope Road, Woolwich, London SE18 1SA", phone: "0800 978 8821", email: "info@maxbuildingservices.co.uk", color: "#f97316", initials: "MBS" },
  { id: "co2", name: "Moatbrook Ltd", gasSafeNo: "GS-MOA-002", address: "Registered Office, London", phone: "0800 000 0000", email: "info@moatbrook.co.uk", color: "#3b82f6", initials: "MB" },
];

const INITIAL_ENGINEERS = [
  { id: "eng1", name: "Gavril Loghin", gasSafeNo: "123456", companyId: "co1", pin: "1234", role: "engineer", phone: "07700000001", email: "gavril@maxbuildingservices.co.uk" },
  { id: "eng2", name: "Vasile Soldanescu", gasSafeNo: "234567", companyId: "co1", pin: "2345", role: "engineer", phone: "07700000002", email: "vasile@maxbuildingservices.co.uk" },
  { id: "eng3", name: "Mihai Bilan", gasSafeNo: "345678", companyId: "co2", pin: "3456", role: "engineer", phone: "07700000003", email: "mihai@moatbrook.co.uk" },
  { id: "adm1", name: "Office Admin", gasSafeNo: "", companyId: "all", pin: "0000", role: "admin", phone: "", email: "office@company.co.uk" },
];

const INITIAL_PROPERTIES = [
  {
    id: "prop1", address: "12 Beresford Street, Woolwich, London", postcode: "SE18 6AY",
    type: "Residential", companyId: "co1", notes: "",
    landlordOrg: "Mr A Landlord", landlordContact: "Mr A Landlord", landlordPhone: "07700111222",
    landlordEmail: "landlord@email.com", landlordAddress: "", landlordRef: "",
    tenantName: "John Smith", tenantPhone: "07700222333", tenantEmail: "john@email.com",
    tenantMoveIn: "2023-06-01", tenantStatus: "Occupied",
  },
  {
    id: "prop2", address: "45 Wellington Street, Woolwich, London", postcode: "SE18 6PD",
    type: "Council", companyId: "co1", notes: "Gas Safe access required 24hrs notice",
    landlordOrg: "Royal Borough of Greenwich Council", landlordContact: "Housing Department",
    landlordPhone: "020 8854 8888", landlordEmail: "housing@royalgreenwich.gov.uk",
    landlordAddress: "Wellington Street, London SE18 6HQ", landlordRef: "RBG-2024-001",
    tenantName: "", tenantPhone: "", tenantEmail: "",
    tenantMoveIn: "", tenantStatus: "Awaiting Tenant",
  },
];

const APPLIANCE_TYPES = ["Boiler (Combi)", "Boiler (System)", "Boiler (Regular/Heat Only)", "Gas Fire", "Cooker/Hob", "Warm Air Unit", "Water Heater", "Back Boiler"];
const FLUE_TYPES = ["Room Sealed", "Open Flued", "Balanced Flue", "Fan Assisted", "Natural Draught"];
const CONDITION_OPTIONS = ["Satisfactory", "Unsatisfactory", "Not Applicable", "Not Tested"];
const BOILER_BRANDS = ["Worcester Bosch", "Vaillant", "Ideal", "Baxi", "Potterton", "Glow-worm", "Remeha", "Viessmann", "Alpha", "Intergas", "Grant", "Other"];
const RADIATOR_TYPES = ["Single Panel", "Double Panel", "Single Convector", "Double Convector", "Towel Rail", "Vertical"];
const PIPE_MATERIALS = ["Copper", "Plastic (MLCP)", "Plastic (Hep2O)", "Steel", "Mixed"];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const today = () => new Date().toISOString().split("T")[0];
const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const formatDate = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
};

// ─── FIELD COMPONENTS ────────────────────────────────────────────────────────
const Field = ({ label, children, half, required }) => (
  <div style={{ gridColumn: half ? "span 1" : "span 2", display: "flex", flexDirection: "column", gap: 4 }}>
    <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text2)" }}>
      {label}{required && <span style={{ color: "var(--accent)", marginLeft: 2 }}>*</span>}
    </label>
    {children}
  </div>
);

const inputStyle = {
  background: "var(--bg)",
  border: "1.5px solid var(--border)",
  borderRadius: 8,
  padding: "10px 12px",
  color: "var(--text)",
  fontSize: 15,
  width: "100%",
  transition: "border-color 0.2s",
};

const Input = ({ ...props }) => (
  <input style={inputStyle} onFocus={e => e.target.style.borderColor = "var(--accent)"} onBlur={e => e.target.style.borderColor = "var(--border)"} {...props} />
);

const Select = ({ children, ...props }) => (
  <select style={{ ...inputStyle, appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b949e' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center" }}
    onFocus={e => e.target.style.borderColor = "var(--accent)"} onBlur={e => e.target.style.borderColor = "var(--border)"} {...props}>
    {children}
  </select>
);

const Textarea = ({ ...props }) => (
  <textarea style={{ ...inputStyle, minHeight: 80, resize: "vertical" }} onFocus={e => e.target.style.borderColor = "var(--accent)"} onBlur={e => e.target.style.borderColor = "var(--border)"} {...props} />
);

const RadioGroup = ({ options, value, onChange }) => (
  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
    {options.map(opt => (
      <button key={opt} onClick={() => onChange(opt)} style={{
        padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600,
        background: value === opt ? "var(--accent)" : "var(--bg)",
        color: value === opt ? "white" : "var(--text2)",
        border: `1.5px solid ${value === opt ? "var(--accent)" : "var(--border)"}`,
        transition: "all 0.15s",
      }}>{opt}</button>
    ))}
  </div>
);

const SectionTitle = ({ children, icon }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, paddingBottom: 10, borderBottom: "1px solid var(--border)" }}>
    {icon && <span style={{ fontSize: 20 }}>{icon}</span>}
    <h3 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--accent)" }}>{children}</h3>
  </div>
);

const Card = ({ children, style }) => (
  <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: 20, ...style }}>
    {children}
  </div>
);

const Btn = ({ children, onClick, variant = "primary", size = "md", style: extraStyle, disabled }) => {
  const variants = {
    primary: { background: "var(--accent)", color: "white" },
    secondary: { background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)" },
    success: { background: "var(--green)", color: "white" },
    danger: { background: "var(--red)", color: "white" },
    blue: { background: "var(--blue)", color: "white" },
  };
  const sizes = { sm: { padding: "6px 14px", fontSize: 13 }, md: { padding: "10px 20px", fontSize: 15 }, lg: { padding: "14px 28px", fontSize: 16 } };
  return (
    <button disabled={disabled} onClick={onClick} style={{
      borderRadius: 8, fontWeight: 600, fontFamily: "'Barlow Condensed', sans-serif",
      letterSpacing: "0.05em", transition: "all 0.15s", opacity: disabled ? 0.5 : 1,
      ...variants[variant], ...sizes[size], ...extraStyle,
    }}>{children}</button>
  );
};

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function Dashboard({ jobs, engineer, onNew }) {
  const boilerJobs = jobs.filter(j => j.type === "boiler");
  const chJobs = jobs.filter(j => j.type === "central-heating");
  const radJobs = jobs.filter(j => j.type === "radiators");
  const cp12Jobs = jobs.filter(j => j.type === "cp12");

  const stats = [
    { label: "Boiler Renewals", count: boilerJobs.length, icon: "🔥", color: "var(--accent)" },
    { label: "CH Installations", count: chJobs.length, icon: "🏠", color: "var(--blue)" },
    { label: "Radiator Works", count: radJobs.length, icon: "♨️", color: "var(--yellow)" },
    { label: "Gas Safety Certs", count: cp12Jobs.length, icon: "📋", color: "var(--green)" },
  ];

  return (
    <div style={{ padding: "0 0 80px" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1a0a00 0%, #1f1500 50%, #0d1117 100%)", padding: "28px 20px 24px", marginBottom: 20, borderBottom: "2px solid var(--accent)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🔧</div>
          <div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 22, letterSpacing: "0.05em" }}>GAS ENGINEER PRO</div>
            <div style={{ fontSize: 13, color: "var(--text2)", marginTop: 2 }}>{engineer.name} · Gas Safe #{engineer.gasSafeNo}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px" }}>
        {/* Quick actions */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text2)", marginBottom: 12 }}>Quick Start</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              { label: "Boiler Renewal", icon: "🔥", type: "boiler", color: "#f97316" },
              { label: "Full Central Heating", icon: "🏠", type: "central-heating", color: "#3b82f6" },
              { label: "Radiator Works", icon: "♨️", type: "radiators", color: "#eab308" },
              { label: "Gas Safety Cert", icon: "📋", type: "cp12", color: "#22c55e" },
            ].map(item => (
              <button key={item.type} onClick={() => onNew(item.type)} style={{
                background: "var(--surface)", border: `1.5px solid ${item.color}22`,
                borderRadius: 12, padding: "16px 12px", textAlign: "left",
                transition: "all 0.15s", cursor: "pointer",
              }}
                onMouseOver={e => { e.currentTarget.style.background = "var(--surface2)"; e.currentTarget.style.borderColor = item.color; }}
                onMouseOut={e => { e.currentTarget.style.background = "var(--surface)"; e.currentTarget.style.borderColor = `${item.color}22`; }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{item.icon}</div>
                <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 16, color: item.color, letterSpacing: "0.03em" }}>{item.label}</div>
                <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 3 }}>Create new →</div>
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text2)", marginBottom: 12 }}>Job Summary</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {stats.map(s => (
              <div key={s.label} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <span style={{ fontSize: 22 }}>{s.icon}</span>
                  <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 32, color: s.color, lineHeight: 1 }}>{s.count}</span>
                </div>
                <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 8, fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent jobs */}
        {jobs.length > 0 && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text2)", marginBottom: 12 }}>Recent Jobs</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[...jobs].reverse().slice(0, 5).map(job => {
                const typeColors = { boiler: "#f97316", "central-heating": "#3b82f6", radiators: "#eab308", cp12: "#22c55e" };
                const typeLabels = { boiler: "Boiler", "central-heating": "C.H.", radiators: "Radiators", cp12: "CP12" };
                return (
                  <div key={job.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{job.address || job.propertyAddress || "No address"}</div>
                      <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>{formatDate(job.date)} · #{job.id}</div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 6, background: `${typeColors[job.type]}22`, color: typeColors[job.type] }}>{typeLabels[job.type]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {jobs.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text2)" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔧</div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>No jobs yet</div>
            <div style={{ fontSize: 13, marginTop: 6 }}>Tap a quick start button above to create your first job</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PROPERTY ADDRESS SELECTOR ───────────────────────────────────────────────
function PropertyAddressSelector({ properties, form, set, isCP12 = false }) {
  const [search, setSearch] = useState("");
  const [showDrop, setShowDrop] = useState(false);
  const [mode, setMode] = useState("select"); // "select" | "manual"
  const [selectedId, setSelectedId] = useState(null);

  const addrField = isCP12 ? "propertyAddress" : "address";
  const currentAddr = form[addrField] || "";

  const filtered = (properties || []).filter(p => {
    const q = search.toLowerCase();
    return (
      p.address.toLowerCase().includes(q) ||
      (p.postcode || "").toLowerCase().includes(q) ||
      (p.customerName || "").toLowerCase().includes(q) ||
      (p.landlordName || "").toLowerCase().includes(q)
    );
  }).slice(0, 8);

  const applyProperty = (prop) => {
    setSelectedId(prop.id);
    setSearch(prop.address);
    setShowDrop(false);
    // Always tag the job with propertyId for history linking
    set("propertyId", prop.id);
    // Fill address + postcode
    set(addrField, prop.address);
    set("postcode", prop.postcode || "");
    // Fill name/contact depending on form type
    if (isCP12) {
      // CP12: landlord = landlordOrg/landlordContact, tenant = tenantName
      set("landlordName",    prop.landlordOrg || prop.landlordContact || "");
      set("landlordPhone",   prop.landlordPhone || "");
      set("landlordEmail",   prop.landlordEmail || "");
      set("landlordAddress", prop.landlordAddress || "");
      set("tenantName",      prop.tenantName || "");
      set("tenantPhone",     prop.tenantPhone || "");
    } else {
      // Work forms: customer = current tenant (or landlord if vacant)
      const contactName = prop.tenantStatus === "Occupied"
        ? prop.tenantName
        : (prop.landlordContact || prop.landlordOrg || "");
      set("customerName", contactName || "");
      set("phone", (prop.tenantStatus === "Occupied" ? prop.tenantPhone : prop.landlordPhone) || "");
      set("email", (prop.tenantStatus === "Occupied" ? prop.tenantEmail : prop.landlordEmail) || "");
    }
  };

  const clearSelection = () => {
    setSelectedId(null);
    setSearch("");
    set(addrField, "");
    set("postcode", "");
    setMode("select");
  };

  // ── Manual entry mode ──
  if (mode === "manual") {
    return (
      <div style={{ gridColumn: "span 2", display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text2)" }}>
            Property Address <span style={{ color: "var(--accent)" }}>*</span>
          </label>
          <button onClick={() => { setMode("select"); set(addrField, ""); set("postcode", ""); }}
            style={{ fontSize: 11, color: "var(--blue)", cursor: "pointer", background: "none", border: "none", fontWeight: 600 }}>
            ← Search saved properties
          </button>
        </div>
        <input value={currentAddr} placeholder="Type address manually..."
          onChange={e => set(addrField, e.target.value)}
          style={{ ...inputStyle }}
          onFocus={e => e.target.style.borderColor = "var(--accent)"}
          onBlur={e => e.target.style.borderColor = "var(--border)"}
        />
        <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 2 }}>
          ✏️ Manual entry — this address will not be saved to the property list automatically
        </div>
      </div>
    );
  }

  // ── Search / select mode ──
  const selected = selectedId ? (properties || []).find(p => p.id === selectedId) : null;

  return (
    <div style={{ gridColumn: "span 2", display: "flex", flexDirection: "column", gap: 4 }}>
      <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text2)" }}>
        Property Address <span style={{ color: "var(--accent)" }}>*</span>
      </label>

      {/* Selected property banner */}
      {selected && (
        <div style={{ background: "#052e16", border: "1.5px solid #22c55e55", borderRadius: 8, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: "var(--text)" }}>{selected.address}</div>
            <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>
              {selected.postcode}
              {selected.landlordOrg ? " · 🏢 " + selected.landlordOrg : ""}
            </div>
            <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 1 }}>
              {selected.tenantStatus === "Occupied" && selected.tenantName ? "👤 Tenant: " + selected.tenantName : ""}
              {selected.tenantStatus !== "Occupied" ? "⚠️ " + (selected.tenantStatus || "Status unknown") : ""}
            </div>
          </div>
          <button onClick={clearSelection} style={{ color: "var(--red)", fontSize: 18, cursor: "pointer", background: "none", border: "none", flexShrink: 0 }}>×</button>
        </div>
      )}

      {/* Search input (hidden when selected) */}
      {!selected && (
        <div style={{ position: "relative" }}>
          <input
            value={search}
            placeholder={(properties || []).length > 0
              ? "🔍  Search by address, postcode or name..."
              : "No saved properties — tap 'Enter manually' below"}
            onChange={e => { setSearch(e.target.value); setShowDrop(true); }}
            onFocus={() => setShowDrop(true)}
            onBlur={() => setTimeout(() => setShowDrop(false), 180)}
            style={{ ...inputStyle, paddingLeft: search ? 12 : 12 }}
          />

          {/* Dropdown */}
          {showDrop && (
            <div style={{
              position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 200,
              background: "var(--surface)", border: "1.5px solid var(--border)",
              borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.4)", overflow: "hidden",
            }}>
              {/* Saved properties */}
              {filtered.length > 0 && filtered.map(p => (
                <button key={p.id} onMouseDown={() => applyProperty(p)} style={{
                  display: "block", width: "100%", padding: "12px 14px", textAlign: "left",
                  borderBottom: "1px solid var(--border)", cursor: "pointer", background: "none",
                  transition: "background 0.1s",
                }}
                  onMouseOver={e => e.currentTarget.style.background = "var(--surface2)"}
                  onMouseOut={e => e.currentTarget.style.background = "none"}
                >
                  <div style={{ fontWeight: 600, fontSize: 14, color: "var(--text)" }}>📍 {p.address}</div>
                  <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>
                    {p.postcode}{p.landlordOrg ? " · " + p.landlordOrg : ""}
                    {" · "}<span style={{ color: p.tenantStatus === "Occupied" ? "#22c55e" : "#eab308" }}>{p.tenantStatus || "Unknown"}</span>
                  </div>
                </button>
              ))}

              {/* No match message */}
              {filtered.length === 0 && search.length > 0 && (
                <div style={{ padding: "10px 14px", fontSize: 12, color: "var(--text2)" }}>
                  No saved properties match "{search}"
                </div>
              )}

              {/* Empty state */}
              {(properties || []).length === 0 && (
                <div style={{ padding: "10px 14px", fontSize: 12, color: "var(--text2)" }}>
                  No properties saved yet — add them in Office Portal → Properties
                </div>
              )}

              {/* Divider + manual entry */}
              <button onMouseDown={() => { setShowDrop(false); setMode("manual"); }} style={{
                display: "flex", alignItems: "center", gap: 8, width: "100%",
                padding: "11px 14px", textAlign: "left", cursor: "pointer",
                background: "var(--surface2)", border: "none", borderTop: "1px solid var(--border)",
                color: "var(--accent)", fontWeight: 700, fontSize: 13,
              }}>
                <span style={{ fontSize: 16 }}>✏️</span>
                <span>Enter new address manually</span>
                <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--text2)", fontWeight: 400 }}>not in the list yet?</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


// ─── BOILER RENEWAL FORM ─────────────────────────────────────────────────────
function BoilerRenewalForm({ onSave, onBack, engineer, properties = [] }) {
  const [form, setForm] = useState({
    id: uid(), type: "boiler", date: today(), jobRef: `BLR-${uid()}`,
    // Customer
    propertyId: "", customerName: "", phone: "", email: "",
    address: "", postcode: "",
    // Old boiler
    oldMake: "", oldModel: "", oldSerial: "", oldAge: "", oldFuelType: "Natural Gas",
    oldCondition: "", disconnectionReason: "",
    // New boiler
    newMake: "", newModel: "", newSerial: "", newGc: "", newKw: "",
    newFlueType: "Room Sealed", newFlueDirection: "Horizontal", newFlueLength: "",
    warrantyYears: "", warrantyRef: "",
    // Pipework
    gasSupplyPipe: "", gasWorkingPressure: "", gasRateAtMeter: "",
    // System
    magneticFilter: "Yes", inhibitor: "Yes", inhibitorBrand: "", powerFlush: "No",
    systemPressure: "", expansionVessel: "Checked", safetyValve: "Checked",
    // Controls
    thermostat: "Smart (Wireless)", programmer: "Included", trvs: "Installed",
    // Flue
    flueTest: "Pass", spillageTest: "Pass", combustionTest: "Pass",
    co2Reading: "", o2Reading: "", coReading: "",
    // Certification
    gasWorkCert: "", buildingRegs: "", installationNotes: "",
    nextService: "",
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const gridStyle = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 };

  return (
    <div style={{ padding: "0 0 100px" }}>
      <div style={{ background: "var(--surface)", padding: "16px 20px", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 10, display: "flex", alignItems: "center", gap: 14 }} className="no-print">
        <button onClick={onBack} style={{ color: "var(--accent)", fontSize: 22, background: "none", border: "none", cursor: "pointer" }}>←</button>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: "0.05em" }}>🔥 BOILER RENEWAL</div>
          <div style={{ fontSize: 11, color: "var(--text2)" }}>Ref: {form.jobRef}</div>
        </div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>

        {/* Job Details */}
        <Card>
          <SectionTitle icon="📅">Job Details</SectionTitle>
          <div style={gridStyle}>
            <Field label="Job Date" half required><Input type="date" value={form.date} onChange={e => set("date", e.target.value)} /></Field>
            <Field label="Job Reference" half><Input value={form.jobRef} onChange={e => set("jobRef", e.target.value)} /></Field>
            <Field label="Customer Name" required><Input value={form.customerName} placeholder="Full name" onChange={e => set("customerName", e.target.value)} /></Field>
            <Field label="Phone" half><Input type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} /></Field>
            <Field label="Email" half><Input type="email" value={form.email} onChange={e => set("email", e.target.value)} /></Field>
            <PropertyAddressSelector properties={properties} form={form} set={set} />
            <Field label="Postcode" half><Input value={form.postcode} onChange={e => set("postcode", e.target.value)} /></Field>
          </div>
        </Card>

        {/* Old Boiler */}
        <Card>
          <SectionTitle icon="🗑️">Existing Boiler (Removed)</SectionTitle>
          <div style={gridStyle}>
            <Field label="Make/Brand" half><Select value={form.oldMake} onChange={e => set("oldMake", e.target.value)}><option value="">Select</option>{BOILER_BRANDS.map(b => <option key={b}>{b}</option>)}</Select></Field>
            <Field label="Model" half><Input value={form.oldModel} onChange={e => set("oldModel", e.target.value)} /></Field>
            <Field label="Serial Number" half><Input value={form.oldSerial} onChange={e => set("oldSerial", e.target.value)} /></Field>
            <Field label="Approx Age (years)" half><Input type="number" value={form.oldAge} onChange={e => set("oldAge", e.target.value)} /></Field>
            <Field label="Condition at Removal">
              <RadioGroup options={["Working", "Faulty", "Condemned", "Beyond Repair"]} value={form.oldCondition} onChange={v => set("oldCondition", v)} />
            </Field>
            <Field label="Reason for Replacement">
              <Textarea value={form.disconnectionReason} rows={2} onChange={e => set("disconnectionReason", e.target.value)} />
            </Field>
          </div>
        </Card>

        {/* New Boiler */}
        <Card>
          <SectionTitle icon="✅">New Boiler Installed</SectionTitle>
          <div style={gridStyle}>
            <Field label="Make/Brand" half required><Select value={form.newMake} onChange={e => set("newMake", e.target.value)}><option value="">Select</option>{BOILER_BRANDS.map(b => <option key={b}>{b}</option>)}</Select></Field>
            <Field label="Model" half required><Input value={form.newModel} onChange={e => set("newModel", e.target.value)} /></Field>
            <Field label="Serial Number" half><Input value={form.newSerial} onChange={e => set("newSerial", e.target.value)} /></Field>
            <Field label="GC Number" half><Input value={form.newGc} onChange={e => set("newGc", e.target.value)} /></Field>
            <Field label="Output (kW)" half><Input type="number" value={form.newKw} onChange={e => set("newKw", e.target.value)} /></Field>
            <Field label="Flue Type" half><Select value={form.newFlueType} onChange={e => set("newFlueType", e.target.value)}>{FLUE_TYPES.map(f => <option key={f}>{f}</option>)}</Select></Field>
            <Field label="Flue Direction" half>
              <RadioGroup options={["Horizontal", "Vertical", "Both"]} value={form.newFlueDirection} onChange={v => set("newFlueDirection", v)} />
            </Field>
            <Field label="Flue Length (m)" half><Input type="number" value={form.newFlueLength} onChange={e => set("newFlueLength", e.target.value)} /></Field>
            <Field label="Warranty (years)" half><Input type="number" value={form.warrantyYears} onChange={e => set("warrantyYears", e.target.value)} /></Field>
            <Field label="Warranty Reference" half><Input value={form.warrantyRef} onChange={e => set("warrantyRef", e.target.value)} /></Field>
          </div>
        </Card>

        {/* Gas Supply */}
        <Card>
          <SectionTitle icon="⚡">Gas Supply & Pressure</SectionTitle>
          <div style={gridStyle}>
            <Field label="Gas Supply Pipe Size" half><Input value={form.gasSupplyPipe} placeholder='e.g. 22mm copper' onChange={e => set("gasSupplyPipe", e.target.value)} /></Field>
            <Field label="Working Pressure (mbar)" half><Input type="number" value={form.gasWorkingPressure} onChange={e => set("gasWorkingPressure", e.target.value)} /></Field>
            <Field label="Gas Rate at Meter (m³/h)" half><Input type="number" value={form.gasRateAtMeter} onChange={e => set("gasRateAtMeter", e.target.value)} /></Field>
          </div>
        </Card>

        {/* System */}
        <Card>
          <SectionTitle icon="🔩">System Treatment & Checks</SectionTitle>
          <div style={gridStyle}>
            <Field label="Magnetic Filter" half><RadioGroup options={["Yes", "No"]} value={form.magneticFilter} onChange={v => set("magneticFilter", v)} /></Field>
            <Field label="Inhibitor Added" half><RadioGroup options={["Yes", "No"]} value={form.inhibitor} onChange={v => set("inhibitor", v)} /></Field>
            {form.inhibitor === "Yes" && <Field label="Inhibitor Brand" half><Input value={form.inhibitorBrand} placeholder="e.g. Fernox F1" onChange={e => set("inhibitorBrand", e.target.value)} /></Field>}
            <Field label="Power Flush" half><RadioGroup options={["Yes", "No"]} value={form.powerFlush} onChange={v => set("powerFlush", v)} /></Field>
            <Field label="System Pressure (bar)" half><Input type="number" value={form.systemPressure} onChange={e => set("systemPressure", e.target.value)} /></Field>
            <Field label="Expansion Vessel" half><RadioGroup options={["Checked", "Replaced", "N/A"]} value={form.expansionVessel} onChange={v => set("expansionVessel", v)} /></Field>
            <Field label="Safety Relief Valve" half><RadioGroup options={["Checked", "Replaced", "New"]} value={form.safetyValve} onChange={v => set("safetyValve", v)} /></Field>
          </div>
        </Card>

        {/* Controls */}
        <Card>
          <SectionTitle icon="🎛️">Controls Installed</SectionTitle>
          <div style={gridStyle}>
            <Field label="Thermostat Type" half>
              <Select value={form.thermostat} onChange={e => set("thermostat", e.target.value)}>
                {["Smart (Wireless)", "Standard Wireless", "Wired Room Stat", "None (Combi)"].map(t => <option key={t}>{t}</option>)}
              </Select>
            </Field>
            <Field label="Programmer/Timer" half>
              <RadioGroup options={["Included", "Existing", "New", "None"]} value={form.programmer} onChange={v => set("programmer", v)} />
            </Field>
            <Field label="TRVs" half>
              <RadioGroup options={["Installed", "Existing", "Some", "None"]} value={form.trvs} onChange={v => set("trvs", v)} />
            </Field>
          </div>
        </Card>

        {/* Combustion & Flue Tests */}
        <Card>
          <SectionTitle icon="🧪">Combustion & Flue Analysis</SectionTitle>
          <div style={gridStyle}>
            <Field label="Flue Test" half><RadioGroup options={["Pass", "Fail", "N/A"]} value={form.flueTest} onChange={v => set("flueTest", v)} /></Field>
            <Field label="Spillage Test" half><RadioGroup options={["Pass", "Fail", "N/A"]} value={form.spillageTest} onChange={v => set("spillageTest", v)} /></Field>
            <Field label="Combustion Analysis" half><RadioGroup options={["Pass", "Fail", "N/A"]} value={form.combustionTest} onChange={v => set("combustionTest", v)} /></Field>
            <Field label="CO₂ (%)" half><Input type="number" step="0.1" value={form.co2Reading} onChange={e => set("co2Reading", e.target.value)} /></Field>
            <Field label="O₂ (%)" half><Input type="number" step="0.1" value={form.o2Reading} onChange={e => set("o2Reading", e.target.value)} /></Field>
            <Field label="CO (ppm)" half><Input type="number" value={form.coReading} onChange={e => set("coReading", e.target.value)} /></Field>
          </div>
        </Card>

        {/* Certification */}
        <Card>
          <SectionTitle icon="📜">Certification & Notes</SectionTitle>
          <div style={gridStyle}>
            <Field label="Gas Work Cert No." half><Input value={form.gasWorkCert} onChange={e => set("gasWorkCert", e.target.value)} /></Field>
            <Field label="Building Regs Notif. No." half><Input value={form.buildingRegs} onChange={e => set("buildingRegs", e.target.value)} /></Field>
            <Field label="Recommended Next Service"><Input type="date" value={form.nextService} onChange={e => set("nextService", e.target.value)} /></Field>
            <Field label="Installation Notes">
              <Textarea value={form.installationNotes} rows={3} onChange={e => set("installationNotes", e.target.value)} />
            </Field>
          </div>
        </Card>

        <div style={{ display: "flex", gap: 12 }}>
          <Btn onClick={onBack} variant="secondary" style={{ flex: 1 }}>← Cancel</Btn>
          <Btn onClick={() => onSave(form)} variant="success" style={{ flex: 2 }}>✓ Save Job Record</Btn>
        </div>
      </div>
    </div>
  );
}

// ─── CENTRAL HEATING FORM ────────────────────────────────────────────────────
function CentralHeatingForm({ onSave, onBack, properties = [] }) {
  const [form, setForm] = useState({
    id: uid(), type: "central-heating", date: today(), jobRef: `CH-${uid()}`,
    propertyId: "", customerName: "", phone: "", address: "", postcode: "",
    // System type
    systemType: "S-Plan (Separate DHW + CH)", boilerType: "Combi",
    boilerMake: "", boilerModel: "", boilerKw: "", boilerSerial: "",
    // Pipework
    pipeMaterial: "Copper", pipeSize: "22mm flow/return, 15mm branches",
    totalRadiators: "", totalLength: "",
    // Radiators
    radiators: [],
    // Hot water
    cylinderInstalled: "No", cylinderCapacity: "", cylinderType: "Unvented (Megaflo)",
    // Pressure test
    pressureTest: "Pass", testPressure: "", testDuration: "1 hour",
    // Flushing
    systemFlushed: "Yes", inhibitorAdded: "Yes", inhibitorBrand: "Fernox F1",
    magneticFilter: "Yes",
    // Controls
    thermostatType: "Smart", zoneValves: "", timers: "",
    // Notes
    notes: "",
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const gridStyle = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 };

  const addRadiator = () => {
    setForm(p => ({
      ...p, radiators: [...p.radiators, {
        id: uid(), room: "", type: "Double Panel", size: "", btu: "", trv: "Yes",
        roomL: "", roomW: "", roomH: "", insulation: "Good", roomType: "Living Room",
        extWalls: "1", numWindows: "1", glazing: "Double", groundFloor: "No", northFacing: "No",
        wallSpaceH: "", wallSpaceW: "",
      }]
    }));
  };

  const updateRadiator = (id, k, v) => {
    setForm(p => ({ ...p, radiators: p.radiators.map(r => r.id === id ? { ...r, [k]: v } : r) }));
  };

  const removeRadiator = (id) => {
    setForm(p => ({ ...p, radiators: p.radiators.filter(r => r.id !== id) }));
  };

  return (
    <div style={{ padding: "0 0 100px" }}>
      <div style={{ background: "var(--surface)", padding: "16px 20px", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 10, display: "flex", alignItems: "center", gap: 14 }}>
        <button onClick={onBack} style={{ color: "var(--blue)", fontSize: 22, background: "none", border: "none", cursor: "pointer" }}>←</button>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: "0.05em", color: "var(--blue)" }}>🏠 CENTRAL HEATING INSTALLATION</div>
          <div style={{ fontSize: 11, color: "var(--text2)" }}>Ref: {form.jobRef}</div>
        </div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Job & Customer */}
        <Card>
          <SectionTitle icon="📅">Job & Customer</SectionTitle>
          <div style={gridStyle}>
            <Field label="Date" half><Input type="date" value={form.date} onChange={e => set("date", e.target.value)} /></Field>
            <Field label="Job Ref" half><Input value={form.jobRef} onChange={e => set("jobRef", e.target.value)} /></Field>
            <Field label="Customer Name" required><Input value={form.customerName} onChange={e => set("customerName", e.target.value)} /></Field>
            <Field label="Phone" half><Input type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} /></Field>
            <PropertyAddressSelector properties={properties} form={form} set={set} />
            <Field label="Postcode" half><Input value={form.postcode} onChange={e => set("postcode", e.target.value)} /></Field>
          </div>
        </Card>

        {/* System Type */}
        <Card>
          <SectionTitle icon="⚙️">System Specification</SectionTitle>
          <div style={gridStyle}>
            <Field label="Boiler Type" half>
              <RadioGroup options={["Combi", "System", "Regular/Open Vent"]} value={form.boilerType} onChange={v => set("boilerType", v)} />
            </Field>
            <Field label="System Configuration">
              <Select value={form.systemType} onChange={e => set("systemType", e.target.value)}>
                {["S-Plan (Separate DHW + CH)", "Y-Plan (Mid-Position Valve)", "Combi (No Cylinder)", "Single Zone", "Multi-Zone"].map(t => <option key={t}>{t}</option>)}
              </Select>
            </Field>
            <Field label="Boiler Make" half><Select value={form.boilerMake} onChange={e => set("boilerMake", e.target.value)}><option value="">Select</option>{BOILER_BRANDS.map(b => <option key={b}>{b}</option>)}</Select></Field>
            <Field label="Model" half><Input value={form.boilerModel} onChange={e => set("boilerModel", e.target.value)} /></Field>
            <Field label="Output (kW)" half><Input type="number" value={form.boilerKw} onChange={e => set("boilerKw", e.target.value)} /></Field>
            <Field label="Serial No." half><Input value={form.boilerSerial} onChange={e => set("boilerSerial", e.target.value)} /></Field>
          </div>
        </Card>

        {/* Pipework */}
        <Card>
          <SectionTitle icon="🔧">Pipework</SectionTitle>
          <div style={gridStyle}>
            <Field label="Pipe Material">
              <RadioGroup options={PIPE_MATERIALS} value={form.pipeMaterial} onChange={v => set("pipeMaterial", v)} />
            </Field>
            <Field label="Pipe Sizing"><Input value={form.pipeSize} onChange={e => set("pipeSize", e.target.value)} /></Field>
            <Field label="No. of Radiators" half><Input type="number" value={form.totalRadiators} onChange={e => set("totalRadiators", e.target.value)} /></Field>
            <Field label="Approx Total Pipe Length" half><Input value={form.totalLength} placeholder="e.g. 120m" onChange={e => set("totalLength", e.target.value)} /></Field>
          </div>
        </Card>

        {/* Radiator Schedule */}
        <Card>
          <SectionTitle icon="♨️">Radiator Schedule</SectionTitle>
          {form.radiators.length === 0 && (
            <div style={{ textAlign: "center", padding: "20px 0", color: "var(--text2)", fontSize: 13 }}>No radiators added yet</div>
          )}
          {form.radiators.map((rad, i) => (
            <div key={rad.id} style={{ background: "var(--bg)", borderRadius: 8, padding: 14, marginBottom: 10, border: "1px solid var(--border)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: "var(--yellow)" }}>Radiator #{i + 1}</span>
                <button onClick={() => removeRadiator(rad.id)} style={{ color: "var(--red)", fontSize: 18, background: "none", border: "none", cursor: "pointer" }}>×</button>
              </div>
              <div style={gridStyle}>
                <BTUCalculator rad={rad} onUpdate={updateRadiator} />
                <Field label="Room" half><Input value={rad.room} placeholder="e.g. Living Room" onChange={e => updateRadiator(rad.id, "room", e.target.value)} /></Field>
                <Field label="Type" half><Select value={rad.type} onChange={e => updateRadiator(rad.id, "type", e.target.value)}>{RADIATOR_TYPES.map(t => <option key={t}>{t}</option>)}</Select></Field>
                <Field label="Size (mm)" half><Input value={rad.size} placeholder="e.g. 600×1200" onChange={e => updateRadiator(rad.id, "size", e.target.value)} /></Field>
                <Field label="BTU Output" half><Input type="number" value={rad.btu} onChange={e => updateRadiator(rad.id, "btu", e.target.value)} /></Field>
                <Field label="TRV Fitted" half><RadioGroup options={["Yes", "No"]} value={rad.trv} onChange={v => updateRadiator(rad.id, "trv", v)} /></Field>
              </div>
            </div>
          ))}
          <Btn onClick={addRadiator} variant="secondary" style={{ width: "100%", marginTop: 4 }}>+ Add Radiator</Btn>
        </Card>

        {/* Hot Water Cylinder */}
        <Card>
          <SectionTitle icon="🚿">Hot Water Cylinder</SectionTitle>
          <div style={gridStyle}>
            <Field label="Cylinder Installed" half><RadioGroup options={["Yes", "No"]} value={form.cylinderInstalled} onChange={v => set("cylinderInstalled", v)} /></Field>
            {form.cylinderInstalled === "Yes" && <>
              <Field label="Cylinder Type" half>
                <Select value={form.cylinderType} onChange={e => set("cylinderType", e.target.value)}>
                  {["Unvented (Megaflo)", "Vented (Open System)", "Thermal Store", "Pre-Plumbed"].map(t => <option key={t}>{t}</option>)}
                </Select>
              </Field>
              <Field label="Capacity (litres)" half><Input type="number" value={form.cylinderCapacity} onChange={e => set("cylinderCapacity", e.target.value)} /></Field>
            </>}
          </div>
        </Card>

        {/* Pressure Test */}
        <Card>
          <SectionTitle icon="🔬">Pressure Test</SectionTitle>
          <div style={gridStyle}>
            <Field label="Pressure Test Result" half><RadioGroup options={["Pass", "Fail"]} value={form.pressureTest} onChange={v => set("pressureTest", v)} /></Field>
            <Field label="Test Pressure (bar)" half><Input type="number" step="0.1" value={form.testPressure} onChange={e => set("testPressure", e.target.value)} /></Field>
            <Field label="Test Duration" half><Input value={form.testDuration} onChange={e => set("testDuration", e.target.value)} /></Field>
          </div>
        </Card>

        {/* System Treatment */}
        <Card>
          <SectionTitle icon="🧪">Flushing & Chemical Treatment</SectionTitle>
          <div style={gridStyle}>
            <Field label="System Flushed" half><RadioGroup options={["Yes", "No"]} value={form.systemFlushed} onChange={v => set("systemFlushed", v)} /></Field>
            <Field label="Inhibitor Added" half><RadioGroup options={["Yes", "No"]} value={form.inhibitorAdded} onChange={v => set("inhibitorAdded", v)} /></Field>
            <Field label="Inhibitor Brand" half><Input value={form.inhibitorBrand} onChange={e => set("inhibitorBrand", e.target.value)} /></Field>
            <Field label="Magnetic Filter" half><RadioGroup options={["Yes", "No"]} value={form.magneticFilter} onChange={v => set("magneticFilter", v)} /></Field>
          </div>
        </Card>

        {/* Notes */}
        <Card>
          <SectionTitle icon="📝">Additional Notes</SectionTitle>
          <Textarea value={form.notes} rows={4} onChange={e => set("notes", e.target.value)} style={{ width: "100%" }} />
        </Card>

        <div style={{ display: "flex", gap: 12 }}>
          <Btn onClick={onBack} variant="secondary" style={{ flex: 1 }}>← Cancel</Btn>
          <Btn onClick={() => onSave(form)} variant="success" style={{ flex: 2 }}>✓ Save CH Record</Btn>
        </div>
      </div>
    </div>
  );
}

// ─── BTU CALCULATOR ───────────────────────────────────────────────────────────
function BTUCalculator({ rad, onUpdate }) {
  const [open, setOpen] = useState(false);

  const calcBTU = (r) => {
    const L = parseFloat(r.roomL) || 0;
    const W = parseFloat(r.roomW) || 0;
    const H = parseFloat(r.roomH) || 2.4;
    if (!L || !W) return null;
    const vol = L * W * H;
    // Correct UK residential BTU/m3 values (Delta-T 50C standard)
    // Excellent ~26 W/m3 | Good ~34 W/m3 | Average ~45 W/m3 | Poor ~60 W/m3
    const insFactors = {
      "Excellent": 88,
      "Good": 116,
      "Average": 153,
      "Poor": 205,
    };
    let btu = vol * (insFactors[r.insulation] || 116);
    const extWalls = parseInt(r.extWalls) || 1;
    if (extWalls >= 2) btu *= 1.10;
    if (extWalls >= 3) btu *= 1.10;
    const wins = parseInt(r.numWindows) || 1;
    const winFactor = r.glazing === "Single" ? 0.10 : r.glazing === "Triple" ? 0.025 : 0.05;
    if (wins > 1) btu *= (1 + (wins - 1) * winFactor);
    const typeAdj = { "Bathroom/En-suite": 1.25, "Kitchen": 0.90, "Hallway": 1.10, "Living Room": 1.0, "Bedroom": 0.95, "Dining Room": 1.05, "Study/Office": 1.0 };
    btu *= (typeAdj[r.roomType] || 1.0);
    if (r.groundFloor === "Yes") btu *= 1.10;
    if (r.northFacing === "Yes") btu *= 1.10;
    return Math.round(btu);
  };

  // ── Full BTU lookup database per panel type ──
  // Each entry: [height_mm, width_mm, btu_output]  (Delta-T 50°C, standard UK)
  const RAD_DB = {
    "K1 (Single Panel)": {
      color: "#06b6d4", radType: "Single Panel",
      label: "K1 — Single Panel", shortLabel: "K1",
      note: "Slim & light. Best for small well-insulated rooms or where depth matters.",
      data: [
        [300,600,683],[300,800,910],[300,1000,1138],[300,1200,1365],[300,1400,1593],[300,1600,1820],
        [400,600,910],[400,800,1213],[400,1000,1517],[400,1200,1820],[400,1400,2123],[400,1600,2427],
        [500,600,1138],[500,800,1517],[500,1000,1896],[500,1200,2275],[500,1400,2654],[500,1600,3033],[500,1800,3412],[500,2000,3791],
        [600,600,1365],[600,800,1820],[600,1000,2275],[600,1200,2730],[600,1400,3185],[600,1600,3640],[600,1800,4095],[600,2000,4550],
        [700,600,1593],[700,800,2123],[700,1000,2654],[700,1200,3185],[700,1400,3716],[700,1600,4247],[700,1800,4778],[700,2000,5309],
      ]
    },
    "P+ (Single Panel + Fins)": {
      color: "#8b5cf6", radType: "Single Convector",
      label: "P+ — Single Panel Convector", shortLabel: "P+",
      note: "One panel with convector fins. Popular for bedrooms. Good balance of depth vs output.",
      data: [
        [300,600,1024],[300,800,1365],[300,1000,1706],[300,1200,2048],[300,1400,2389],[300,1600,2730],
        [400,600,1365],[400,800,1820],[400,1000,2275],[400,1200,2730],[400,1400,3185],[400,1600,3640],
        [500,600,1706],[500,800,2275],[500,1000,2844],[500,1200,3413],[500,1400,3981],[500,1600,4550],[500,1800,5119],[500,2000,5688],
        [600,600,2047],[600,800,2730],[600,1000,3412],[600,1200,4095],[600,1400,4778],[600,1600,5461],[600,1800,6143],[600,2000,6826],
        [700,600,2389],[700,800,3185],[700,1000,3981],[700,1200,4778],[700,1400,5574],[700,1600,6370],[700,1800,7167],[700,2000,7963],
      ]
    },
    "K2 (Double Panel)": {
      color: "#f97316", radType: "Double Panel",
      label: "K2 — Double Panel", shortLabel: "K2",
      note: "Two panels, no extra fins. More output than P+, quieter convection. Good all-rounder.",
      data: [
        [300,600,1365],[300,800,1820],[300,1000,2275],[300,1200,2730],[300,1400,3185],[300,1600,3640],
        [400,600,1820],[400,800,2427],[400,1000,3033],[400,1200,3640],[400,1400,4247],[400,1600,4853],
        [500,600,2275],[500,800,3033],[500,1000,3791],[500,1200,4550],[500,1400,5309],[500,1600,6067],[500,1800,6826],[500,2000,7585],
        [600,600,2730],[600,800,3640],[600,1000,4550],[600,1200,5461],[600,1400,6371],[600,1600,7281],[600,1800,8191],[600,2000,9101],
        [700,600,3185],[700,800,4247],[700,1000,5309],[700,1200,6370],[700,1400,7432],[700,1600,8494],[700,1800,9556],[700,2000,10618],
      ]
    },
    "K22 (Double Panel + Fins)": {
      color: "#22c55e", radType: "Double Convector",
      label: "K22 — Double Panel Double Convector", shortLabel: "K22",
      note: "Maximum output in single radiator. Best for large, older or poorly insulated rooms.",
      data: [
        [300,600,1503],[300,800,2004],[300,1000,2505],[300,1200,3006],[300,1400,3507],[300,1600,4009],
        [400,600,2004],[400,800,2672],[400,1000,3340],[400,1200,4009],[400,1400,4677],[400,1600,5345],
        [500,600,2505],[500,800,3340],[500,1000,4175],[500,1200,5010],[500,1400,5845],[500,1600,6680],[500,1800,7515],[500,2000,8350],
        [600,600,3006],[600,800,4009],[600,1000,5011],[600,1200,6013],[600,1400,7015],[600,1600,8018],[600,1800,9020],[600,2000,10022],
        [700,600,3507],[700,800,4677],[700,1000,5846],[700,1200,7015],[700,1400,8184],[700,1600,9353],[700,1800,10523],[700,2000,11692],
      ]
    },
  };

  // Find radiator options filtered by BTU requirement and optional wall space constraint
  const getSuggestions = (btu, maxH, maxW) => {
    if (!btu) return null;
    const results = {};
    const mH = maxH ? parseInt(maxH) : null;
    const mW = maxW ? parseInt(maxW) : null;
    for (const [typeName, typeData] of Object.entries(RAD_DB)) {
      const sorted = [...typeData.data].sort((a, b) => a[2] - b[2]);
      // Separate into fitting (within wall space) and excluded (too tall/wide)
      const fits = mH || mW
        ? sorted.filter(r => (!mH || r[0] <= mH) && (!mW || r[1] <= mW))
        : sorted;
      // Within fitting sizes, find those that meet BTU
      const matching = fits.filter(r => r[2] >= btu);
      const options = [];
      if (matching.length > 0) {
        options.push(matching[0]);
        if (matching.length > 1) options.push(matching[1]);
        if (matching.length > 2) options.push(matching[2]);
      }
      // Largest fitting sizes (for reference / 2-rad fallback)
      const largestFitting = [...fits].sort((a, b) => b[2] - a[2]).slice(0, 2);
      // Count how many were excluded by wall space
      const excludedBySpace = (mH || mW) ? sorted.filter(r => (mH && r[0] > mH) || (mW && r[1] > mW)) : [];
      if (options.length === 0 && fits.length === 0) {
        // Nothing fits at all in this type within wall space
        results[typeName] = { ...typeData, options: [], insufficient: true, noFit: true, excludedBySpace: excludedBySpace.length };
      } else if (options.length === 0) {
        // Fitting sizes exist but none reach required BTU
        results[typeName] = { ...typeData, options: largestFitting, insufficient: true, noFit: false, excludedBySpace: excludedBySpace.length };
      } else {
        results[typeName] = { ...typeData, options, insufficient: false, noFit: false, excludedBySpace: excludedBySpace.length };
      }
    }
    return results;
  };

  const computed = calcBTU(rad);
  const maxH = rad.wallSpaceH ? parseInt(rad.wallSpaceH) : null;
  const maxW = rad.wallSpaceW ? parseInt(rad.wallSpaceW) : null;
  const suggestions = getSuggestions(computed, maxH, maxW);

  const hasBasic = (parseFloat(rad.roomL) > 0) && (parseFloat(rad.roomW) > 0);

  return (
    <div style={{ gridColumn: "span 2", marginBottom: 2 }}>
      <button onClick={() => setOpen(o => !o)} style={{
        width: "100%", padding: "10px 14px", borderRadius: 8,
        border: `1.5px dashed ${computed ? "#22c55e66" : "#eab30866"}`,
        background: open ? (computed ? "#22c55e0a" : "#eab3080a") : "var(--bg)",
        color: computed ? "var(--green)" : "var(--yellow)",
        fontWeight: 700, fontSize: 13, fontFamily: "'Barlow Condensed', sans-serif",
        letterSpacing: "0.05em", cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <span>🧮 BTU ROOM CALCULATOR{computed ? ` — ${computed.toLocaleString()} BTU / ${Math.round(computed * 0.2931).toLocaleString()} W` : " — Tap to calculate"}</span>
        <span style={{ fontSize: 16 }}>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 8, padding: 14, marginTop: 6, display: "flex", flexDirection: "column", gap: 12 }}>

          {/* Dimensions */}
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--accent)", marginBottom: 8 }}>📐 Room Dimensions</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[["roomL", "Length (m)"], ["roomW", "Width (m)"], ["roomH", "Height (m)"]].map(([k, lbl]) => (
                <div key={k}>
                  <div style={{ fontSize: 10, color: "var(--text2)", marginBottom: 4 }}>{lbl}</div>
                  <input type="number" step="0.1" min="0" value={rad[k] || ""} placeholder={k === "roomH" ? "2.4" : "0.0"}
                    onChange={e => onUpdate(rad.id, k, e.target.value)}
                    style={{ ...inputStyle, fontSize: 15, padding: "9px 10px", textAlign: "center" }} />
                </div>
              ))}
            </div>
            {hasBasic && (
              <div style={{ marginTop: 8, padding: "6px 10px", background: "var(--surface2)", borderRadius: 6, fontSize: 12, color: "var(--text2)" }}>
                Room volume: <strong style={{ color: "var(--text)" }}>{(parseFloat(rad.roomL) * parseFloat(rad.roomW) * (parseFloat(rad.roomH) || 2.4)).toFixed(1)} m³</strong>
                {" · "}{(parseFloat(rad.roomL) * parseFloat(rad.roomW)).toFixed(1)} m² floor area
              </div>
            )}
          </div>

          {/* Wall Space */}
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8b5cf6", marginBottom: 6 }}>📏 Available Wall Space (under window / recess)</div>
            <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 10, lineHeight: 1.5 }}>
              Enter the <strong style={{ color: "var(--text)" }}>maximum height &amp; width</strong> of the space where the radiator will go — e.g. under a window. Only radiators that physically fit will be shown. Leave blank to see all sizes.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <div style={{ fontSize: 10, color: "var(--text2)", marginBottom: 4 }}>Max Height (mm)</div>
                <div style={{ position: "relative" }}>
                  <input type="number" step="50" min="0" value={rad.wallSpaceH || ""} placeholder="e.g. 800"
                    onChange={e => onUpdate(rad.id, "wallSpaceH", e.target.value)}
                    style={{ ...inputStyle, fontSize: 15, padding: "9px 10px", paddingRight: 38,
                      borderColor: rad.wallSpaceH ? "#8b5cf6" : "var(--border)",
                      background: rad.wallSpaceH ? "#8b5cf608" : "var(--bg)",
                    }} />
                  <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: "var(--text2)", pointerEvents: "none" }}>mm</span>
                </div>
                {rad.wallSpaceH && (
                  <div style={{ marginTop: 4, fontSize: 10, color: "#8b5cf6" }}>
                    ↳ Max radiator height: <strong>{parseInt(rad.wallSpaceH) - 100}mm</strong> (−100mm clearance)
                  </div>
                )}
              </div>
              <div>
                <div style={{ fontSize: 10, color: "var(--text2)", marginBottom: 4 }}>Max Width (mm)</div>
                <div style={{ position: "relative" }}>
                  <input type="number" step="50" min="0" value={rad.wallSpaceW || ""} placeholder="e.g. 1200"
                    onChange={e => onUpdate(rad.id, "wallSpaceW", e.target.value)}
                    style={{ ...inputStyle, fontSize: 15, padding: "9px 10px", paddingRight: 38,
                      borderColor: rad.wallSpaceW ? "#8b5cf6" : "var(--border)",
                      background: rad.wallSpaceW ? "#8b5cf608" : "var(--bg)",
                    }} />
                  <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: "var(--text2)", pointerEvents: "none" }}>mm</span>
                </div>
                {rad.wallSpaceW && (
                  <div style={{ marginTop: 4, fontSize: 10, color: "#8b5cf6" }}>
                    ↳ Max radiator width: <strong>{parseInt(rad.wallSpaceW)}mm</strong>
                  </div>
                )}
              </div>
            </div>
            {(rad.wallSpaceH || rad.wallSpaceW) && (
              <div style={{ marginTop: 10, padding: "8px 12px", background: "#8b5cf611", border: "1px solid #8b5cf633", borderRadius: 8, fontSize: 11, color: "#c4b5fd", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 16 }}>🔲</span>
                <span>
                  Filtering to radiators that fit within{rad.wallSpaceH ? <strong> {parseInt(rad.wallSpaceH) - 100}mm height</strong> : ""}{rad.wallSpaceH && rad.wallSpaceW ? " ×" : ""}{rad.wallSpaceW ? <strong> {parseInt(rad.wallSpaceW)}mm width</strong> : ""}
                  {" "}— oversized options will be hidden or flagged.
                </span>
              </div>
            )}
          </div>

          {/* Insulation */}
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--accent)", marginBottom: 8 }}>🏠 Insulation Level</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {[
                ["Excellent", "Post-2000, fully insulated"],
                ["Good", "Cavity wall + loft insulation"],
                ["Average", "Partial/mixed insulation"],
                ["Poor", "Solid walls, no/old insulation"],
              ].map(([val, desc]) => (
                <button key={val} onClick={() => onUpdate(rad.id, "insulation", val)} style={{
                  padding: "9px 10px", borderRadius: 7, cursor: "pointer", textAlign: "left",
                  background: rad.insulation === val ? "#f9731622" : "var(--surface2)",
                  border: `1.5px solid ${rad.insulation === val ? "var(--accent)" : "var(--border)"}`,
                }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: rad.insulation === val ? "var(--accent)" : "var(--text)" }}>{val}</div>
                  <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 2 }}>{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Room factors */}
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--accent)", marginBottom: 8 }}>⚙️ Room Factors</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>

              <div>
                <div style={{ fontSize: 10, color: "var(--text2)", marginBottom: 5 }}>Room Type</div>
                <select value={rad.roomType || "Living Room"} onChange={e => onUpdate(rad.id, "roomType", e.target.value)}
                  style={{ ...inputStyle, fontSize: 13, padding: "8px 10px" }}>
                  {["Living Room", "Bedroom", "Dining Room", "Kitchen", "Bathroom/En-suite", "Hallway", "Study/Office"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <div style={{ fontSize: 10, color: "var(--text2)", marginBottom: 5 }}>Glazing Type</div>
                <div style={{ display: "flex", gap: 5 }}>
                  {["Single", "Double", "Triple"].map(g => (
                    <button key={g} onClick={() => onUpdate(rad.id, "glazing", g)} style={{
                      flex: 1, padding: "8px 0", borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: "pointer",
                      background: rad.glazing === g ? "#8b5cf6" : "var(--surface2)",
                      color: rad.glazing === g ? "#fff" : "var(--text2)",
                      border: `1px solid ${rad.glazing === g ? "#8b5cf6" : "var(--border)"}`,
                    }}>{g}</button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 10, color: "var(--text2)", marginBottom: 5 }}>External Walls</div>
                <div style={{ display: "flex", gap: 5 }}>
                  {["1", "2", "3"].map(n => (
                    <button key={n} onClick={() => onUpdate(rad.id, "extWalls", n)} style={{
                      flex: 1, padding: "8px 0", borderRadius: 6, fontSize: 15, fontWeight: 800, cursor: "pointer",
                      background: rad.extWalls === n ? "var(--accent)" : "var(--surface2)",
                      color: rad.extWalls === n ? "#fff" : "var(--text2)",
                      border: `1px solid ${rad.extWalls === n ? "var(--accent)" : "var(--border)"}`,
                    }}>{n}</button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 10, color: "var(--text2)", marginBottom: 5 }}>No. of Windows</div>
                <div style={{ display: "flex", gap: 5 }}>
                  {["0", "1", "2", "3+"].map(n => (
                    <button key={n} onClick={() => onUpdate(rad.id, "numWindows", n === "3+" ? "3" : n)} style={{
                      flex: 1, padding: "8px 0", borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: "pointer",
                      background: (rad.numWindows === n || (n === "3+" && rad.numWindows === "3")) ? "var(--blue)" : "var(--surface2)",
                      color: (rad.numWindows === n || (n === "3+" && rad.numWindows === "3")) ? "#fff" : "var(--text2)",
                      border: `1px solid ${(rad.numWindows === n || (n === "3+" && rad.numWindows === "3")) ? "var(--blue)" : "var(--border)"}`,
                    }}>{n}</button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 10, color: "var(--text2)", marginBottom: 5 }}>Ground Floor / Suspended?</div>
                <div style={{ display: "flex", gap: 5 }}>
                  {["Yes", "No"].map(v => (
                    <button key={v} onClick={() => onUpdate(rad.id, "groundFloor", v)} style={{
                      flex: 1, padding: "8px 0", borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: "pointer",
                      background: rad.groundFloor === v ? "var(--green)" : "var(--surface2)",
                      color: rad.groundFloor === v ? "#fff" : "var(--text2)",
                      border: `1px solid ${rad.groundFloor === v ? "var(--green)" : "var(--border)"}`,
                    }}>{v}</button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 10, color: "var(--text2)", marginBottom: 5 }}>North / East Facing?</div>
                <div style={{ display: "flex", gap: 5 }}>
                  {["Yes", "No"].map(v => (
                    <button key={v} onClick={() => onUpdate(rad.id, "northFacing", v)} style={{
                      flex: 1, padding: "8px 0", borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: "pointer",
                      background: rad.northFacing === v ? "#06b6d4" : "var(--surface2)",
                      color: rad.northFacing === v ? "#fff" : "var(--text2)",
                      border: `1px solid ${rad.northFacing === v ? "#06b6d4" : "var(--border)"}`,
                    }}>{v}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Result */}
          {computed && suggestions ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>

              {/* BTU Summary row */}
              <div style={{ background: "#051a05", border: "1.5px solid #22c55e55", borderRadius: 10, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text2)", marginBottom: 4 }}>Required Heat Output</div>
                  <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 34, color: "var(--green)", lineHeight: 1 }}>
                    {computed.toLocaleString()} BTU
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 3 }}>{Math.round(computed * 0.2931).toLocaleString()} W · {(computed * 0.2931 / 1000).toFixed(2)} kW</div>
                </div>
                <button onClick={() => onUpdate(rad.id, "btu", String(computed))} style={{
                  background: "var(--green)", color: "#fff", border: "none", borderRadius: 8,
                  padding: "10px 18px", fontSize: 13, fontWeight: 800, cursor: "pointer",
                  fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em",
                }}>↑ APPLY BTU</button>
              </div>

              {/* Panel type cards */}
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text2)", marginTop: 2 }}>
                Single Radiator Options — tap a size to apply:
              </div>

              {Object.entries(suggestions).map(([typeName, typeInfo]) => (
                <div key={typeName} style={{
                  background: "var(--bg)", border: `1.5px solid ${typeInfo.color}44`,
                  borderRadius: 10, padding: 12, borderLeft: `4px solid ${typeInfo.color}`,
                }}>
                  {/* Type header */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                    <div style={{ flex: 1, marginRight: 8 }}>
                      <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 15, color: typeInfo.noFit ? "var(--text2)" : typeInfo.color, letterSpacing: "0.04em" }}>
                        {typeInfo.label}
                      </div>
                      <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 2, lineHeight: 1.4 }}>{typeInfo.note}</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
                      {typeInfo.noFit && (
                        <span style={{ fontSize: 9, fontWeight: 800, padding: "3px 7px", borderRadius: 5, background: "#ef444422", color: "#ef4444", whiteSpace: "nowrap" }}>
                          ✕ NONE FIT
                        </span>
                      )}
                      {!typeInfo.noFit && typeInfo.insufficient && (
                        <span style={{ fontSize: 9, fontWeight: 800, padding: "3px 7px", borderRadius: 5, background: "#ef444422", color: "#ef4444", whiteSpace: "nowrap" }}>
                          ⚠ 2 RADS
                        </span>
                      )}
                      {typeInfo.excludedBySpace > 0 && !typeInfo.noFit && (
                        <span style={{ fontSize: 9, fontWeight: 700, padding: "3px 7px", borderRadius: 5, background: "#8b5cf622", color: "#a78bfa", whiteSpace: "nowrap" }}>
                          {typeInfo.excludedBySpace} size{typeInfo.excludedBySpace > 1 ? "s" : ""} hidden (too large)
                        </span>
                      )}
                    </div>
                  </div>
                  {typeInfo.noFit && (
                    <div style={{ padding: "8px 10px", background: "#ef444411", border: "1px dashed #ef444444", borderRadius: 7, fontSize: 11, color: "#fca5a5", marginBottom: 6 }}>
                      No {typeInfo.shortLabel} radiators fit within the available wall space. Consider a different panel type, or increase the available space.
                    </div>
                  )}

                  {/* Size options */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {typeInfo.options.map(([h, w, btuOut]) => {
                      const over = btuOut - computed;
                      const pct = Math.round((over / computed) * 100);
                      const isInsuff = typeInfo.insufficient;
                      return (
                        <button key={`${h}x${w}`} onClick={() => {
                          onUpdate(rad.id, "size", `${h}×${w}mm`);
                          onUpdate(rad.id, "newType", typeInfo.radType);
                          onUpdate(rad.id, "btu", String(computed));
                        }} style={{
                          background: `${typeInfo.color}18`,
                          border: `1.5px solid ${typeInfo.color}55`,
                          borderRadius: 8, padding: "8px 12px", cursor: "pointer",
                          display: "flex", flexDirection: "column", alignItems: "flex-start",
                          minWidth: 90, transition: "all 0.15s",
                        }}
                          onMouseOver={e => { e.currentTarget.style.background = `${typeInfo.color}35`; e.currentTarget.style.borderColor = typeInfo.color; }}
                          onMouseOut={e => { e.currentTarget.style.background = `${typeInfo.color}18`; e.currentTarget.style.borderColor = `${typeInfo.color}55`; }}
                        >
                          <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 15, color: typeInfo.color, letterSpacing: "0.03em" }}>
                            {h}×{w}mm
                          </div>
                          <div style={{ fontSize: 10, color: "#e8eaf0", marginTop: 2 }}>
                            {btuOut.toLocaleString()} BTU
                          </div>
                          <div style={{ fontSize: 9, marginTop: 2, color: isInsuff ? "#ef4444" : pct <= 15 ? "#22c55e" : "#eab308" }}>
                            {isInsuff ? `${Math.abs(pct)}% under` : `+${pct}% over`}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* 2-rad suggestion if insufficient */}
                  {typeInfo.insufficient && !typeInfo.noFit && (() => {
                    const halfBtu = Math.ceil(computed / 2);
                    const allSorted = [...RAD_DB[typeName].data].sort((a, b) => a[2] - b[2]);
                    // Respect wall space for 2-rad solution too
                    const spaceFits = allSorted.filter(r =>
                      (!maxH || r[0] <= maxH) && (!maxW || r[1] <= maxW)
                    );
                    const pool = spaceFits.length > 0 ? spaceFits : allSorted;
                    const match = pool.find(r => r[2] >= halfBtu) || pool[pool.length - 1];
                    if (!match) return null;
                    const fitsSpace = (!maxH || match[0] <= maxH) && (!maxW || match[1] <= maxW);
                    return (
                      <div style={{ marginTop: 8, padding: "7px 10px", background: "#ef444411", borderRadius: 7, border: "1px dashed #ef444444" }}>
                        <div style={{ fontSize: 10, color: "#ef4444", fontWeight: 700, marginBottom: 4 }}>2 Radiator Solution:</div>
                        <button onClick={() => {
                          onUpdate(rad.id, "size", `2× ${match[0]}×${match[1]}mm`);
                          onUpdate(rad.id, "newType", typeInfo.radType);
                          onUpdate(rad.id, "btu", String(computed));
                        }} style={{
                          background: "#ef444422", border: "1px solid #ef444466",
                          borderRadius: 6, padding: "6px 12px", cursor: "pointer", color: "#fca5a5",
                          fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 13,
                          display: "flex", alignItems: "center", gap: 8,
                        }}>
                          <span>📐 2× {match[0]}×{match[1]}mm ({typeInfo.shortLabel})</span>
                          <span style={{ color: "#e8eaf0" }}>{(match[2] * 2).toLocaleString()} BTU total</span>
                        </button>
                        {!fitsSpace && (maxH || maxW) && (
                          <div style={{ marginTop: 5, fontSize: 9, color: "#f87171" }}>
                            ⚠ These may exceed your wall space — check dimensions
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              ))}

              {/* Calculation factors */}
              <div style={{ padding: "8px 10px", background: "var(--surface2)", borderRadius: 7, fontSize: 10, color: "var(--text2)", lineHeight: 1.6 }}>
                <strong style={{ color: "var(--text)" }}>Factors:</strong> {rad.insulation || "Good"} insulation · {rad.extWalls || "1"} ext wall(s) · {rad.numWindows || "1"} window(s) ({rad.glazing || "Double"} glazed) · {rad.roomType || "Living Room"}{rad.groundFloor === "Yes" ? " · Ground floor +10%" : ""}{rad.northFacing === "Yes" ? " · North/East facing +10%" : ""}
              </div>
            </div>
          ) : (
            <div style={{ padding: "12px 14px", background: "var(--surface2)", borderRadius: 8, fontSize: 12, color: "var(--text2)", textAlign: "center" }}>
              Enter room length &amp; width above to calculate BTU requirement
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── RADIATOR WORKS FORM ─────────────────────────────────────────────────────
function RadiatorWorksForm({ onSave, onBack, properties = [] }) {
  const [form, setForm] = useState({
    id: uid(), type: "radiators", date: today(), jobRef: `RAD-${uid()}`,
    propertyId: "", customerName: "", phone: "", address: "", postcode: "",
    workType: "New Radiator Installation",
    systemDrained: "Yes", inhibitorTopUp: "Yes",
    radiators: [],
    balancing: "Yes",
    pressureAfter: "",
    notes: "",
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const addRad = () => setForm(p => ({
    ...p, radiators: [...p.radiators, {
      id: uid(), room: "", oldType: "", newType: "Double Panel", size: "", btu: "", trv: "Yes", lockshield: "Yes", notes: "",
      roomL: "", roomW: "", roomH: "", insulation: "Good", roomType: "Living Room",
      extWalls: "1", numWindows: "1", glazing: "Double", groundFloor: "No", northFacing: "No",
      wallSpaceH: "", wallSpaceW: "",
    }]
  }));

  const updRad = (id, k, v) => setForm(p => ({ ...p, radiators: p.radiators.map(r => r.id === id ? { ...r, [k]: v } : r) }));
  const removeRad = (id) => setForm(p => ({ ...p, radiators: p.radiators.filter(r => r.id !== id) }));

  const gridStyle = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 };

  return (
    <div style={{ padding: "0 0 100px" }}>
      <div style={{ background: "var(--surface)", padding: "16px 20px", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 10, display: "flex", alignItems: "center", gap: 14 }}>
        <button onClick={onBack} style={{ color: "var(--yellow)", fontSize: 22, background: "none", border: "none", cursor: "pointer" }}>←</button>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: "0.05em", color: "var(--yellow)" }}>♨️ RADIATOR WORKS</div>
          <div style={{ fontSize: 11, color: "var(--text2)" }}>Ref: {form.jobRef}</div>
        </div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Customer */}
        <Card>
          <SectionTitle icon="👤">Customer & Property</SectionTitle>
          <div style={gridStyle}>
            <Field label="Date" half><Input type="date" value={form.date} onChange={e => set("date", e.target.value)} /></Field>
            <Field label="Job Ref" half><Input value={form.jobRef} onChange={e => set("jobRef", e.target.value)} /></Field>
            <Field label="Customer Name" required><Input value={form.customerName} onChange={e => set("customerName", e.target.value)} /></Field>
            <Field label="Phone" half><Input type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} /></Field>
            <PropertyAddressSelector properties={properties} form={form} set={set} />
            <Field label="Postcode" half><Input value={form.postcode} onChange={e => set("postcode", e.target.value)} /></Field>
          </div>
        </Card>

        {/* Work Type */}
        <Card>
          <SectionTitle icon="⚙️">Work Type</SectionTitle>
          <Field label="Type of Work">
            <RadioGroup options={["New Radiator Installation", "Radiator Replacement", "Addition to Existing System", "Full Radiator Renewal"]} value={form.workType} onChange={v => set("workType", v)} />
          </Field>
          <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="System Drained" half><RadioGroup options={["Yes", "No", "Partial"]} value={form.systemDrained} onChange={v => set("systemDrained", v)} /></Field>
            <Field label="Inhibitor Top-Up" half><RadioGroup options={["Yes", "No"]} value={form.inhibitorTopUp} onChange={v => set("inhibitorTopUp", v)} /></Field>
          </div>
        </Card>

        {/* Radiators */}
        <Card>
          <SectionTitle icon="♨️">Radiator Details</SectionTitle>
          {form.radiators.length === 0 && (
            <div style={{ textAlign: "center", padding: "16px 0", color: "var(--text2)", fontSize: 13 }}>No radiators added</div>
          )}
          {form.radiators.map((rad, i) => (
            <div key={rad.id} style={{ background: "var(--bg)", borderRadius: 8, padding: 14, marginBottom: 10, border: "1px solid var(--border)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: "var(--yellow)" }}>Radiator #{i + 1}</span>
                <button onClick={() => removeRad(rad.id)} style={{ color: "var(--red)", fontSize: 18, cursor: "pointer", background: "none", border: "none" }}>×</button>
              </div>
              <div style={gridStyle}>
                <BTUCalculator rad={rad} onUpdate={updRad} />
                <Field label="Room" half><Input value={rad.room} placeholder="e.g. Bedroom 1" onChange={e => updRad(rad.id, "room", e.target.value)} /></Field>
                <Field label="New Radiator Type" half><Select value={rad.newType} onChange={e => updRad(rad.id, "newType", e.target.value)}>{RADIATOR_TYPES.map(t => <option key={t}>{t}</option>)}</Select></Field>
                <Field label="Size (H×W mm)" half><Input value={rad.size} placeholder="e.g. 600×1200" onChange={e => updRad(rad.id, "size", e.target.value)} /></Field>
                <Field label="BTU Output" half><Input type="number" value={rad.btu} onChange={e => updRad(rad.id, "btu", e.target.value)} /></Field>
                <Field label="TRV Fitted" half><RadioGroup options={["Yes", "No"]} value={rad.trv} onChange={v => updRad(rad.id, "trv", v)} /></Field>
                <Field label="Lockshield Valve" half><RadioGroup options={["Yes", "No"]} value={rad.lockshield} onChange={v => updRad(rad.id, "lockshield", v)} /></Field>
                <Field label="Notes"><Input value={rad.notes} placeholder="e.g. Angled valves, 15mm tails" onChange={e => updRad(rad.id, "notes", e.target.value)} /></Field>
              </div>
            </div>
          ))}
          <Btn onClick={addRad} variant="secondary" style={{ width: "100%", marginTop: 4 }}>+ Add Radiator</Btn>
        </Card>

        {/* Commissioning */}
        <Card>
          <SectionTitle icon="✅">Commissioning</SectionTitle>
          <div style={gridStyle}>
            <Field label="System Balanced" half><RadioGroup options={["Yes", "No"]} value={form.balancing} onChange={v => set("balancing", v)} /></Field>
            <Field label="System Pressure (bar)" half><Input type="number" step="0.1" value={form.pressureAfter} onChange={e => set("pressureAfter", e.target.value)} /></Field>
          </div>
        </Card>

        <Card>
          <SectionTitle icon="📝">Notes</SectionTitle>
          <Textarea value={form.notes} rows={3} onChange={e => set("notes", e.target.value)} style={{ width: "100%" }} />
        </Card>

        <div style={{ display: "flex", gap: 12 }}>
          <Btn onClick={onBack} variant="secondary" style={{ flex: 1 }}>← Cancel</Btn>
          <Btn onClick={() => onSave(form)} variant="success" style={{ flex: 2 }}>✓ Save Works Record</Btn>
        </div>
      </div>
    </div>
  );
}

// ─── GAS SAFETY CERTIFICATE (CP12) ───────────────────────────────────────────
function CP12Form({ onSave, onBack, engineer, properties = [] }) {
  const [form, setForm] = useState({
    id: uid(), type: "cp12", date: today(), jobRef: `CP12-${uid()}`,
    // Property
    propertyId: "", propertyAddress: "", postcode: "",
    // Landlord
    landlordName: "", landlordAddress: "", landlordPhone: "", landlordEmail: "",
    // Tenant
    tenantName: "", tenantPhone: "",
    // Appliances (up to 3)
    appliances: [
      { id: "1", location: "", applianceType: "Boiler (Combi)", make: "", model: "", flueType: "Room Sealed", vcCondition: "Satisfactory", safetyCritical: "No", safetyAdvice: "", burnerPressure: "", heatInput: "", safetyDevices: "Satisfactory", result: "Pass" }
    ],
    // Gas supply
    gasMeterRef: "", emergencyControl: "Yes", bonding: "Satisfactory", installCondition: "Satisfactory",
    pipeworkCondition: "Satisfactory", tightnessTest: "Pass", standingPressure: "", workingPressure: "",
    // Overall result
    overallResult: "Pass",
    warningNoticeIssued: "No", warningNoticeReason: "",
    nextInspection: "",
    inspectorNotes: "",
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const gridStyle = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 };

  const updateAppliance = (id, k, v) => {
    setForm(p => ({ ...p, appliances: p.appliances.map(a => a.id === id ? { ...a, [k]: v } : a) }));
  };

  const addAppliance = () => {
    if (form.appliances.length >= 4) return;
    setForm(p => ({
      ...p, appliances: [...p.appliances, {
        id: String(p.appliances.length + 1), location: "", applianceType: "Gas Fire", make: "", model: "",
        flueType: "Room Sealed", vcCondition: "Satisfactory", safetyCritical: "No", safetyAdvice: "",
        burnerPressure: "", heatInput: "", safetyDevices: "Satisfactory", result: "Pass"
      }]
    }));
  };

  const removeAppliance = (id) => {
    if (form.appliances.length <= 1) return;
    setForm(p => ({ ...p, appliances: p.appliances.filter(a => a.id !== id) }));
  };

  // Compute next inspection date (12 months from today)
  const defaultNextInspection = () => {
    const d = new Date(form.date);
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().split("T")[0];
  };

  return (
    <div style={{ padding: "0 0 100px" }}>
      <div style={{ background: "var(--surface)", padding: "16px 20px", borderBottom: "2px solid var(--green)", position: "sticky", top: 0, zIndex: 10, display: "flex", alignItems: "center", gap: 14 }} className="no-print">
        <button onClick={onBack} style={{ color: "var(--green)", fontSize: 22, background: "none", border: "none", cursor: "pointer" }}>←</button>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: "0.05em", color: "var(--green)" }}>📋 GAS SAFETY RECORD (CP12)</div>
          <div style={{ fontSize: 11, color: "var(--text2)" }}>Landlord Gas Safety Certificate · Ref: {form.jobRef}</div>
        </div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Dates */}
        <Card>
          <SectionTitle icon="📅">Inspection Details</SectionTitle>
          <div style={gridStyle}>
            <Field label="Inspection Date" half required><Input type="date" value={form.date} onChange={e => set("date", e.target.value)} /></Field>
            <Field label="Certificate Ref" half><Input value={form.jobRef} onChange={e => set("jobRef", e.target.value)} /></Field>
            <Field label="Next Inspection Due" half>
              <Input type="date" value={form.nextInspection || defaultNextInspection()} onChange={e => set("nextInspection", e.target.value)} />
            </Field>
          </div>
        </Card>

        {/* Property */}
        <Card>
          <SectionTitle icon="🏠">Property Address</SectionTitle>
          <div style={gridStyle}>
            <PropertyAddressSelector properties={properties} form={form} set={set} isCP12={true} />
            <Field label="Postcode" half><Input value={form.postcode} onChange={e => set("postcode", e.target.value)} /></Field>
          </div>
        </Card>

        {/* Landlord */}
        <Card>
          <SectionTitle icon="👔">Landlord Details</SectionTitle>
          <div style={gridStyle}>
            <Field label="Landlord Name" required><Input value={form.landlordName} onChange={e => set("landlordName", e.target.value)} /></Field>
            <Field label="Phone" half><Input type="tel" value={form.landlordPhone} onChange={e => set("landlordPhone", e.target.value)} /></Field>
            <Field label="Email" half><Input type="email" value={form.landlordEmail} onChange={e => set("landlordEmail", e.target.value)} /></Field>
            <Field label="Landlord Address"><Input value={form.landlordAddress} onChange={e => set("landlordAddress", e.target.value)} /></Field>
          </div>
        </Card>

        {/* Tenant */}
        <Card>
          <SectionTitle icon="🧑">Tenant Details</SectionTitle>
          <div style={gridStyle}>
            <Field label="Tenant Name"><Input value={form.tenantName} placeholder="(if known)" onChange={e => set("tenantName", e.target.value)} /></Field>
            <Field label="Tenant Phone" half><Input type="tel" value={form.tenantPhone} onChange={e => set("tenantPhone", e.target.value)} /></Field>
          </div>
        </Card>

        {/* Appliances */}
        <Card>
          <SectionTitle icon="🔥">Gas Appliances</SectionTitle>
          {form.appliances.map((app, i) => (
            <div key={app.id} style={{ background: "var(--bg)", borderRadius: 10, padding: 16, marginBottom: 12, border: `1px solid ${app.result === "Pass" ? "var(--green)" : "var(--red)"}44` }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 16, color: "var(--accent)" }}>APPLIANCE {i + 1}</span>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 6, background: app.result === "Pass" ? "var(--green)22" : "var(--red)22", color: app.result === "Pass" ? "var(--green)" : "var(--red)" }}>{app.result}</span>
                  {form.appliances.length > 1 && <button onClick={() => removeAppliance(app.id)} style={{ color: "var(--red)", fontSize: 18, cursor: "pointer", background: "none", border: "none" }}>×</button>}
                </div>
              </div>
              <div style={gridStyle}>
                <Field label="Location" half><Input value={app.location} placeholder="e.g. Kitchen, Airing Cupboard" onChange={e => updateAppliance(app.id, "location", e.target.value)} /></Field>
                <Field label="Appliance Type" half><Select value={app.applianceType} onChange={e => updateAppliance(app.id, "applianceType", e.target.value)}>{APPLIANCE_TYPES.map(t => <option key={t}>{t}</option>)}</Select></Field>
                <Field label="Make/Brand" half><Input value={app.make} onChange={e => updateAppliance(app.id, "make", e.target.value)} /></Field>
                <Field label="Model" half><Input value={app.model} onChange={e => updateAppliance(app.id, "model", e.target.value)} /></Field>
                <Field label="Flue Type" half><Select value={app.flueType} onChange={e => updateAppliance(app.id, "flueType", e.target.value)}>{FLUE_TYPES.map(f => <option key={f}>{f}</option>)}</Select></Field>
                <Field label="Visual/Combustion Check">
                  <RadioGroup options={CONDITION_OPTIONS} value={app.vcCondition} onChange={v => updateAppliance(app.id, "vcCondition", v)} />
                </Field>
                <Field label="Burner Pressure (mbar)" half><Input type="number" value={app.burnerPressure} onChange={e => updateAppliance(app.id, "burnerPressure", e.target.value)} /></Field>
                <Field label="Heat Input (kW)" half><Input type="number" value={app.heatInput} onChange={e => updateAppliance(app.id, "heatInput", e.target.value)} /></Field>
                <Field label="Safety Devices">
                  <RadioGroup options={CONDITION_OPTIONS} value={app.safetyDevices} onChange={v => updateAppliance(app.id, "safetyDevices", v)} />
                </Field>
                <Field label="Safety Critical Defect">
                  <RadioGroup options={["No", "Yes – Warning Notice Issued"]} value={app.safetyCritical} onChange={v => updateAppliance(app.id, "safetyCritical", v)} />
                </Field>
                {app.safetyCritical !== "No" && (
                  <Field label="Advice / Warning Issued"><Textarea value={app.safetyAdvice} rows={2} onChange={e => updateAppliance(app.id, "safetyAdvice", e.target.value)} /></Field>
                )}
                <Field label="Appliance Result">
                  <RadioGroup options={["Pass", "Fail – At Risk", "Fail – Immediately Dangerous", "Not Checked"]} value={app.result} onChange={v => updateAppliance(app.id, "result", v)} />
                </Field>
              </div>
            </div>
          ))}
          {form.appliances.length < 4 && (
            <Btn onClick={addAppliance} variant="secondary" style={{ width: "100%", marginTop: 4 }}>+ Add Appliance</Btn>
          )}
        </Card>

        {/* Gas Installation */}
        <Card>
          <SectionTitle icon="⚡">Gas Installation Condition</SectionTitle>
          <div style={gridStyle}>
            <Field label="Gas Meter Reference" half><Input value={form.gasMeterRef} onChange={e => set("gasMeterRef", e.target.value)} /></Field>
            <Field label="Emergency Control Accessible">
              <RadioGroup options={["Yes", "No"]} value={form.emergencyControl} onChange={v => set("emergencyControl", v)} />
            </Field>
            <Field label="Equipotential Bonding">
              <RadioGroup options={["Satisfactory", "Unsatisfactory", "Not Checked"]} value={form.bonding} onChange={v => set("bonding", v)} />
            </Field>
            <Field label="Installation Pipework Condition">
              <RadioGroup options={["Satisfactory", "Unsatisfactory"]} value={form.pipeworkCondition} onChange={v => set("pipeworkCondition", v)} />
            </Field>
            <Field label="Tightness Test">
              <RadioGroup options={["Pass", "Fail", "Not Carried Out"]} value={form.tightnessTest} onChange={v => set("tightnessTest", v)} />
            </Field>
            <Field label="Standing Pressure (mbar)" half><Input type="number" value={form.standingPressure} onChange={e => set("standingPressure", e.target.value)} /></Field>
            <Field label="Working Pressure (mbar)" half><Input type="number" value={form.workingPressure} onChange={e => set("workingPressure", e.target.value)} /></Field>
          </div>
        </Card>

        {/* Overall Result */}
        <Card style={{ border: `2px solid ${form.overallResult === "Pass" ? "var(--green)" : "var(--red)"}` }}>
          <SectionTitle icon="🏆">Overall Inspection Result</SectionTitle>
          <Field label="Overall Result">
            <RadioGroup options={["Pass", "Warning Notice Issued", "Immediately Dangerous"]} value={form.overallResult} onChange={v => set("overallResult", v)} />
          </Field>
          {form.overallResult !== "Pass" && (
            <div style={{ marginTop: 14 }}>
              <Field label="Reason / Warning Details">
                <Textarea value={form.warningNoticeReason} rows={3} onChange={e => set("warningNoticeReason", e.target.value)} />
              </Field>
            </div>
          )}
          <div style={{ marginTop: 14 }}>
            <Field label="Inspector Notes">
              <Textarea value={form.inspectorNotes} rows={3} onChange={e => set("inspectorNotes", e.target.value)} />
            </Field>
          </div>
        </Card>

        <div style={{ display: "flex", gap: 12 }}>
          <Btn onClick={onBack} variant="secondary" style={{ flex: 1 }}>← Cancel</Btn>
          <Btn onClick={() => onSave(form)} variant="success" style={{ flex: 2 }}>✓ Issue Certificate</Btn>
        </div>
      </div>
    </div>
  );
}

// ─── CP12 PRINT VIEW ──────────────────────────────────────────────────────────
function CP12Print({ job, engineer, onBack }) {
  const overall = job.overallResult;
  const passColor = overall === "Pass" ? "#16a34a" : "#dc2626";

  return (
    <div style={{ background: "#fff", color: "#111", minHeight: "100vh", fontFamily: "'Barlow', sans-serif" }} className="print-area">
      {/* Toolbar */}
      <div style={{ background: "#1f2733", padding: "12px 20px", display: "flex", gap: 12, alignItems: "center" }} className="no-print">
        <button onClick={onBack} style={{ color: "#f97316", cursor: "pointer", background: "none", border: "none", fontSize: 20 }}>←</button>
        <span style={{ color: "#e8eaf0", fontWeight: 600 }}>CP12 Certificate Preview</span>
        <Btn onClick={() => window.print()} variant="success" size="sm" style={{ marginLeft: "auto" }}>🖨️ Print / Save PDF</Btn>
      </div>

      {/* Certificate */}
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "24px 20px" }}>
        {/* Header */}
        <div style={{ borderBottom: "3px solid #166534", paddingBottom: 16, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 26, letterSpacing: "0.05em", color: "#111" }}>LANDLORD GAS SAFETY RECORD</div>
              <div style={{ fontSize: 14, color: "#555", marginTop: 4 }}>Gas Safety (Installation and Use) Regulations 1998</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ background: passColor, color: "#fff", padding: "8px 20px", borderRadius: 6, fontWeight: 800, fontSize: 18, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.1em" }}>{overall?.toUpperCase()}</div>
              <div style={{ fontSize: 11, color: "#777", marginTop: 4 }}>Cert Ref: {job.jobRef}</div>
            </div>
          </div>
        </div>

        {/* Two-column grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          {/* Engineer */}
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#555", marginBottom: 10, borderBottom: "1px solid #eee", paddingBottom: 6 }}>GAS ENGINEER</div>
            <PrintRow label="Engineer" value={engineer.name} />
            <PrintRow label="Company" value={engineer.company} />
            <PrintRow label="Gas Safe Reg No." value={engineer.gasSafeNo} />
            <PrintRow label="Address" value={engineer.address} />
            <PrintRow label="Phone" value={engineer.phone} />
            <PrintRow label="Inspection Date" value={formatDate(job.date)} />
            <PrintRow label="Next Due" value={formatDate(job.nextInspection)} bold />
          </div>

          {/* Property & Landlord */}
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#555", marginBottom: 10, borderBottom: "1px solid #eee", paddingBottom: 6 }}>PROPERTY & LANDLORD</div>
            <PrintRow label="Property Address" value={`${job.propertyAddress}, ${job.postcode}`} />
            <PrintRow label="Landlord" value={job.landlordName} />
            <PrintRow label="Landlord Address" value={job.landlordAddress} />
            <PrintRow label="Landlord Phone" value={job.landlordPhone} />
            <PrintRow label="Tenant" value={job.tenantName || "—"} />
          </div>
        </div>

        {/* Appliances */}
        <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#555", marginBottom: 12, borderBottom: "1px solid #eee", paddingBottom: 6 }}>GAS APPLIANCES INSPECTED</div>
          {job.appliances?.map((app, i) => (
            <div key={app.id} style={{ marginBottom: i < job.appliances.length - 1 ? 14 : 0, paddingBottom: i < job.appliances.length - 1 ? 14 : 0, borderBottom: i < job.appliances.length - 1 ? "1px dashed #eee" : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontWeight: 700, color: "#333" }}>Appliance {i + 1}: {app.applianceType}</span>
                <span style={{ background: app.result?.startsWith("Pass") ? "#dcfce7" : "#fee2e2", color: app.result?.startsWith("Pass") ? "#166534" : "#991b1b", padding: "2px 10px", borderRadius: 4, fontSize: 12, fontWeight: 700 }}>{app.result}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                <PrintRow label="Location" value={app.location} small />
                <PrintRow label="Make" value={app.make} small />
                <PrintRow label="Model" value={app.model} small />
                <PrintRow label="Flue Type" value={app.flueType} small />
                <PrintRow label="Visual Check" value={app.vcCondition} small />
                <PrintRow label="Safety Devices" value={app.safetyDevices} small />
                {app.burnerPressure && <PrintRow label="Burner Pressure" value={`${app.burnerPressure} mbar`} small />}
                {app.heatInput && <PrintRow label="Heat Input" value={`${app.heatInput} kW`} small />}
                {app.safetyCritical !== "No" && <PrintRow label="Safety Critical" value={app.safetyCritical} small warn />}
              </div>
            </div>
          ))}
        </div>

        {/* Gas Installation */}
        <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#555", marginBottom: 10, borderBottom: "1px solid #eee", paddingBottom: 6 }}>GAS INSTALLATION</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
            <PrintRow label="Meter Reference" value={job.gasMeterRef || "—"} small />
            <PrintRow label="Emergency Control" value={job.emergencyControl} small />
            <PrintRow label="Equipotential Bonding" value={job.bonding} small />
            <PrintRow label="Pipework Condition" value={job.pipeworkCondition} small />
            <PrintRow label="Tightness Test" value={job.tightnessTest} small />
            <PrintRow label="Standing Pressure" value={job.standingPressure ? `${job.standingPressure} mbar` : "—"} small />
            <PrintRow label="Working Pressure" value={job.workingPressure ? `${job.workingPressure} mbar` : "—"} small />
          </div>
        </div>

        {/* Notes */}
        {job.inspectorNotes && (
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14, marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#555", marginBottom: 8 }}>INSPECTOR NOTES</div>
            <div style={{ fontSize: 13, color: "#333", lineHeight: 1.6 }}>{job.inspectorNotes}</div>
          </div>
        )}

        {/* Signatures */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 12, textTransform: "uppercase", color: "#555", marginBottom: 8 }}>Gas Engineer Signature</div>
            <div style={{ height: 50, borderBottom: "1px solid #333", marginBottom: 8 }}></div>
            <div style={{ fontSize: 11, color: "#555" }}>Name: {engineer.name}</div>
            <div style={{ fontSize: 11, color: "#555", marginTop: 4 }}>Gas Safe No: {engineer.gasSafeNo}</div>
            <div style={{ fontSize: 11, color: "#555", marginTop: 4 }}>Date: {formatDate(job.date)}</div>
          </div>
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 12, textTransform: "uppercase", color: "#555", marginBottom: 8 }}>Landlord / Agent Signature</div>
            <div style={{ height: 50, borderBottom: "1px solid #333", marginBottom: 8 }}></div>
            <div style={{ fontSize: 11, color: "#555" }}>Name: {job.landlordName}</div>
            <div style={{ fontSize: 11, color: "#555", marginTop: 4 }}>Date: _______________</div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: 12, fontSize: 11, color: "#166534", lineHeight: 1.7 }}>
          <strong>Important:</strong> This certificate confirms that the gas appliances and installation at the above address were inspected on the date shown. The next inspection is due by {formatDate(job.nextInspection || (() => { const d = new Date(job.date); d.setFullYear(d.getFullYear() + 1); return d.toISOString(); })())}. Landlords are legally required under the Gas Safety (Installation and Use) Regulations 1998 to ensure gas appliances are inspected annually by a Gas Safe registered engineer. A copy must be provided to tenants within 28 days of each inspection.
        </div>
      </div>
    </div>
  );
}

const PrintRow = ({ label, value, small, bold, warn }) => (
  <div style={{ marginBottom: 4 }}>
    <span style={{ fontSize: small ? 10 : 11, color: "#888", fontWeight: 500 }}>{label}: </span>
    <span style={{ fontSize: small ? 11 : 12, color: warn ? "#dc2626" : "#111", fontWeight: bold ? 700 : 500 }}>{value || "—"}</span>
  </div>
);

// ─── JOB HISTORY ─────────────────────────────────────────────────────────────
function JobHistory({ jobs, onView, onDelete }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const typeLabels = { boiler: "Boiler", "central-heating": "C.H.", radiators: "Radiators", cp12: "CP12" };
  const typeColors = { boiler: "#f97316", "central-heating": "#3b82f6", radiators: "#eab308", cp12: "#22c55e" };
  const typeIcons = { boiler: "🔥", "central-heating": "🏠", radiators: "♨️", cp12: "📋" };

  const filtered = jobs.filter(j => {
    const matchFilter = filter === "all" || j.type === filter;
    const addr = (j.address || j.propertyAddress || "").toLowerCase();
    const name = (j.customerName || j.landlordName || "").toLowerCase();
    const matchSearch = !search || addr.includes(search.toLowerCase()) || name.includes(search.toLowerCase()) || j.jobRef?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  }).reverse();

  return (
    <div style={{ padding: "0 0 80px" }}>
      <div style={{ background: "var(--surface)", padding: "16px 20px", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: "0.05em", marginBottom: 12 }}>📂 JOB HISTORY</div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by address, name, ref..." style={{ ...inputStyle, marginBottom: 10 }} />
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          {["all", "boiler", "central-heating", "radiators", "cp12"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "6px 14px", borderRadius: 6, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap",
              background: filter === f ? "var(--accent)" : "var(--surface2)",
              color: filter === f ? "white" : "var(--text2)",
              border: `1px solid ${filter === f ? "var(--accent)" : "var(--border)"}`,
            }}>
              {f === "all" ? "All" : typeLabels[f]}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: 16 }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text2)" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
            <div>No jobs found</div>
          </div>
        )}
        {filtered.map(job => (
          <div key={job.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 16, marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div style={{ flex: 1, marginRight: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 18 }}>{typeIcons[job.type]}</span>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{job.address || job.propertyAddress || "No address"}</span>
                </div>
                <div style={{ fontSize: 12, color: "var(--text2)" }}>{job.customerName || job.landlordName || "—"} · {formatDate(job.date)}</div>
                <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>Ref: {job.jobRef}</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 6, background: `${typeColors[job.type]}22`, color: typeColors[job.type], whiteSpace: "nowrap" }}>{typeLabels[job.type]}</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {job.type === "cp12" && (
                <Btn onClick={() => onView(job)} variant="blue" size="sm">👁 View / Print</Btn>
              )}
              <Btn onClick={() => onDelete(job.id)} variant="danger" size="sm">🗑 Delete</Btn>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SETTINGS ─────────────────────────────────────────────────────────────────
function Settings({ engineer, onSave }) {
  const [eng, setEng] = useState(engineer);
  const set = (k, v) => setEng(p => ({ ...p, [k]: v }));

  return (
    <div style={{ padding: "0 0 80px" }}>
      <div style={{ background: "var(--surface)", padding: "16px 20px", borderBottom: "1px solid var(--border)", marginBottom: 16 }}>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: "0.05em" }}>⚙️ ENGINEER SETTINGS</div>
      </div>
      <div style={{ padding: "0 16px" }}>
        <Card>
          <SectionTitle icon="👷">Engineer Profile</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Full Name" required><Input value={eng.name} onChange={e => set("name", e.target.value)} /></Field>
            <Field label="Gas Safe Reg No." half required><Input value={eng.gasSafeNo} onChange={e => set("gasSafeNo", e.target.value)} /></Field>
            <Field label="Company Name"><Input value={eng.company} onChange={e => set("company", e.target.value)} /></Field>
            <Field label="Company Address"><Input value={eng.address} onChange={e => set("address", e.target.value)} /></Field>
            <Field label="Phone" half><Input type="tel" value={eng.phone} onChange={e => set("phone", e.target.value)} /></Field>
            <Field label="Email" half><Input type="email" value={eng.email} onChange={e => set("email", e.target.value)} /></Field>
          </div>
          <div style={{ marginTop: 16 }}>
            <Btn onClick={() => onSave(eng)} variant="success" style={{ width: "100%" }}>✓ Save Settings</Btn>
          </div>
        </Card>

        {/* Gas Safe badge */}
        <Card style={{ marginTop: 16, background: "linear-gradient(135deg, #1a2a1a, #1e2e1e)", border: "1px solid var(--green)44" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 12, background: "var(--green)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>🛡️</div>
            <div>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, color: "var(--green)" }}>GAS SAFE REGISTERED</div>
              <div style={{ fontSize: 13, color: "var(--text2)", marginTop: 2 }}>Reg No. {eng.gasSafeNo}</div>
              <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>{eng.name}</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── PROPERTIES TAB ──────────────────────────────────────────────────────────
const TENANT_STATUSES = ["Occupied", "Vacant", "Awaiting Tenant", "Void"];
const PROP_TYPES = ["Residential", "Council / Housing Association", "HMO", "Commercial", "Flat", "Bungalow", "Other"];

function getNextCp12Due(propId, propAddress, jobs) {
  const cp12s = (jobs || []).filter(j =>
    j.type === "cp12" && (j.propertyId === propId || (j.propertyAddress || "") === propAddress)
  ).sort((a, b) => new Date(b.date) - new Date(a.date));
  if (!cp12s.length) return null;
  const last = cp12s[0];
  if (!last.date) return null;
  const due = new Date(last.nextInspection || last.date);
  if (!last.nextInspection) due.setFullYear(due.getFullYear() + 1);
  return { date: due, lastDate: last.date, lastResult: last.overallResult, cert: last };
}

function DueBadge({ due }) {
  if (!due) return <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "var(--surface2)", color: "var(--text2)", fontWeight: 600 }}>No CP12 on record</span>;
  const today = new Date();
  const days = Math.round((due.date - today) / (1000 * 60 * 60 * 24));
  if (days < 0)   return <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "#ef444422", color: "#ef4444", fontWeight: 700 }}>⚠️ OVERDUE {Math.abs(days)}d</span>;
  if (days <= 30)  return <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "#eab30822", color: "#eab308", fontWeight: 700 }}>⏰ DUE IN {days}d</span>;
  if (days <= 60)  return <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "#f9731622", color: "#f97316", fontWeight: 700 }}>📅 DUE SOON {days}d</span>;
  return <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "#22c55e22", color: "#22c55e", fontWeight: 700 }}>✓ VALID · {new Date(due.date).toLocaleDateString("en-GB")}</span>;
}

// Standalone section wrapper — must be top-level to avoid focus loss on re-render
function PropSection({ title, icon, accentColor, children }) {
  return (
    <div style={{ background: "var(--bg)", borderRadius: 10, padding: 14, marginBottom: 14, border: "1px solid var(--border)" }}>
      <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 14, color: accentColor, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: 6 }}>
        <span>{icon}</span><span>{title}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {children}
      </div>
    </div>
  );
}

function PropForm({ prop, companies, isNew, onSave, onCancel }) {
  const [form, setForm] = useState({ ...prop });
  const s = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const co = companies.find(c => c.id === form.companyId);
  const accentColor = co?.color || "#f97316";

  return (
    <div style={{ background: "var(--surface2)", border: `1.5px solid ${accentColor}`, borderRadius: 12, padding: 16, marginBottom: 14 }}>
      <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 16, color: accentColor, marginBottom: 14 }}>
        {isNew ? "➕ ADD PROPERTY" : "✏️ EDIT PROPERTY"}
      </div>

      {/* Property details */}
      <PropSection title="Property Details" icon="📍" accentColor={accentColor}>
        <Field label="Full Address" required>
          <Input value={form.address} placeholder="e.g. 12 Station Road, London" onChange={e => s("address", e.target.value)} />
        </Field>
        <Field label="Postcode" half>
          <Input value={form.postcode} placeholder="SE18 6AY" onChange={e => s("postcode", e.target.value.toUpperCase())} />
        </Field>
        <Field label="Property Type" half>
          <Select value={form.type} onChange={e => s("type", e.target.value)}>
            {PROP_TYPES.map(t => <option key={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label="Assigned Company" half>
          <Select value={form.companyId} onChange={e => s("companyId", e.target.value)}>
            {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>
        <Field label="Access / Site Notes">
          <Input value={form.notes} placeholder="e.g. 24hrs notice required, key with office" onChange={e => s("notes", e.target.value)} />
        </Field>
      </PropSection>

      {/* Landlord / Owner */}
      <PropSection title="Landlord / Owner" icon="🏢" accentColor={accentColor}>
        <Field label="Organisation / Owner Name" required>
          <Input value={form.landlordOrg} placeholder="e.g. Royal Borough of Greenwich Council" onChange={e => s("landlordOrg", e.target.value)} />
        </Field>
        <Field label="Contact Person" half>
          <Input value={form.landlordContact} placeholder="e.g. Housing Department" onChange={e => s("landlordContact", e.target.value)} />
        </Field>
        <Field label="Phone" half>
          <Input type="tel" value={form.landlordPhone} placeholder="Landlord phone" onChange={e => s("landlordPhone", e.target.value)} />
        </Field>
        <Field label="Email" half>
          <Input type="email" value={form.landlordEmail} placeholder="Landlord email" onChange={e => s("landlordEmail", e.target.value)} />
        </Field>
        <Field label="Landlord Address">
          <Input value={form.landlordAddress} placeholder="Correspondence address" onChange={e => s("landlordAddress", e.target.value)} />
        </Field>
        <Field label="Their Property Ref" half>
          <Input value={form.landlordRef} placeholder="e.g. RBG-2024-001" onChange={e => s("landlordRef", e.target.value)} />
        </Field>
      </PropSection>

      {/* Tenant */}
      <PropSection title="Current Tenant / Occupier" icon="👤" accentColor={accentColor}>
        <Field label="Occupancy Status">
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {TENANT_STATUSES.map(st => (
              <button key={st} onClick={() => s("tenantStatus", st)} style={{
                padding: "8px 12px", borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: "pointer", border: "none",
                background: form.tenantStatus === st
                  ? st === "Occupied" ? "#22c55e" : st === "Vacant" || st === "Void" ? "#ef4444" : "#eab308"
                  : "var(--surface)",
                color: form.tenantStatus === st ? "#fff" : "var(--text2)",
              }}>{st}</button>
            ))}
          </div>
        </Field>
        <Field label="Tenant Full Name">
          <Input value={form.tenantName} placeholder={form.tenantStatus === "Occupied" ? "Tenant name" : "Leave blank if vacant"} onChange={e => s("tenantName", e.target.value)} />
        </Field>
        <Field label="Tenant Phone" half>
          <Input type="tel" value={form.tenantPhone} onChange={e => s("tenantPhone", e.target.value)} />
        </Field>
        <Field label="Tenant Email" half>
          <Input type="email" value={form.tenantEmail} onChange={e => s("tenantEmail", e.target.value)} />
        </Field>
        <Field label="Move-in Date" half>
          <Input type="date" value={form.tenantMoveIn} onChange={e => s("tenantMoveIn", e.target.value)} />
        </Field>
      </PropSection>

      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={onCancel} style={{ flex: 1, padding: "11px", borderRadius: 8, background: "var(--surface)", border: "1px solid var(--border)", fontWeight: 600, fontSize: 13, cursor: "pointer", color: "var(--text)" }}>Cancel</button>
        <button onClick={() => { if (!form.address.trim()) { alert("Address is required"); return; } onSave(form); }}
          style={{ flex: 2, padding: "11px", borderRadius: 8, background: "var(--green)", color: "#fff", border: "none", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
          ✓ {isNew ? "Save Property" : "Update Property"}
        </button>
      </div>
    </div>
  );
}

function PropertiesTab({ properties, companies, jobs, onAdd, onUpdate, onDelete, showToast }) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [editProp, setEditProp] = useState(null);
  const [addMode, setAddMode] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const blankProp = () => ({
    id: "prop-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
    address: "", postcode: "", type: "Residential", companyId: companies[0]?.id || "", notes: "",
    landlordOrg: "", landlordContact: "", landlordPhone: "", landlordEmail: "", landlordAddress: "", landlordRef: "",
    tenantName: "", tenantPhone: "", tenantEmail: "", tenantMoveIn: "", tenantStatus: "Vacant",
  });

  const getCompany = id => companies.find(c => c.id === id);

  const getPropJobs = (prop) => (jobs || []).filter(j =>
    j.propertyId === prop.id || (j.address || j.propertyAddress || "") === prop.address
  ).sort((a, b) => new Date(b.date) - new Date(a.date));

  const filtered = (properties || []).filter(p => {
    const q = search.toLowerCase();
    const matchSearch =
      (p.address || "").toLowerCase().includes(q) ||
      (p.postcode || "").toLowerCase().includes(q) ||
      (p.landlordOrg || "").toLowerCase().includes(q) ||
      (p.tenantName || "").toLowerCase().includes(q) ||
      (p.landlordRef || "").toLowerCase().includes(q);
    const matchStatus = filterStatus === "all" || p.tenantStatus === filterStatus;
    return matchSearch && matchStatus;
  });

  const statusColor = s => ({ Occupied: "#22c55e", Vacant: "#ef4444", "Awaiting Tenant": "#eab308", Void: "#6b7280" })[s] || "#6b7280";

  const typeIcons = { boiler: "🔥", "central-heating": "🏠", radiators: "♨️", cp12: "📋" };
  const typeLabels = { boiler: "Boiler", "central-heating": "C.H.", radiators: "Radiators", cp12: "CP12" };

  // Summary counts
  const counts = { total: (properties||[]).length };
  TENANT_STATUSES.forEach(s => { counts[s] = (properties||[]).filter(p => p.tenantStatus === s).length; });
  const overdue = (properties||[]).filter(p => {
    const due = getNextCp12Due(p.id, p.address, jobs);
    return due && due.date < new Date();
  }).length;

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 20, color: "#22c55e" }}>📍 PROPERTIES</div>
          <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>{counts.total} properties · {counts.Occupied || 0} occupied · {counts["Awaiting Tenant"] || 0} awaiting tenant</div>
        </div>
        <button onClick={() => { setAddMode(true); setEditProp(null); }}
          style={{ background: "var(--accent)", color: "#fff", padding: "9px 18px", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer", border: "none" }}>
          + Add Property
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { label: "Total", count: counts.total, color: "var(--blue)" },
          { label: "Occupied", count: counts.Occupied || 0, color: "#22c55e" },
          { label: "Awaiting", count: counts["Awaiting Tenant"] || 0, color: "#eab308" },
          { label: "Vacant/Void", count: (counts.Vacant || 0) + (counts.Void || 0), color: "#ef4444" },
          { label: "CP12 Overdue", count: overdue, color: "#ef4444" },
        ].map(s => (
          <div key={s.label} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 14px", textAlign: "center", minWidth: 80 }}>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 22, color: s.color, lineHeight: 1 }}>{s.count}</div>
            <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 3, fontWeight: 600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Info banner */}
      <div style={{ background: "#052e16", border: "1px solid #22c55e33", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: 12, color: "#86efac", lineHeight: 1.6 }}>
        <strong style={{ color: "#4ade80" }}>How it works:</strong> Properties added here appear in the engineer's job form as a searchable dropdown. All job history and certificates are automatically linked to the property.
      </div>

      {/* Add form */}
      {addMode && (
        <PropForm prop={blankProp()} companies={companies} isNew
          onSave={p => { onAdd(p); setAddMode(false); showToast("Property added!"); }}
          onCancel={() => setAddMode(false)} />
      )}

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  Search address, postcode, landlord, tenant..."
          style={{ ...inputStyle, flex: "1 1 200px", fontSize: 13 }} />
        <div style={{ display: "flex", gap: 6 }}>
          {["all", "Occupied", "Awaiting Tenant", "Vacant", "Void"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} style={{
              padding: "8px 12px", borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: "pointer", border: "none",
              background: filterStatus === s ? (s === "all" ? "var(--blue)" : statusColor(s)) : "var(--surface2)",
              color: filterStatus === s ? "#fff" : "var(--text2)",
            }}>{s === "all" ? "All" : s}</button>
          ))}
        </div>
      </div>

      {/* Property list */}
      {filtered.length === 0 && !addMode && (
        <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text2)" }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>📍</div>
          <div style={{ fontWeight: 600 }}>{(properties||[]).length === 0 ? "No properties yet" : "No results"}</div>
          <div style={{ fontSize: 12, marginTop: 6 }}>Add properties so engineers can select them on job forms</div>
        </div>
      )}

      {filtered.map(prop => {
        if (editProp?.id === prop.id) return (
          <PropForm key={prop.id} prop={editProp} companies={companies}
            onSave={p => { onUpdate(p); setEditProp(null); showToast("Property updated!"); }}
            onCancel={() => setEditProp(null)} />
        );
        const co = getCompany(prop.companyId);
        const propJobs = getPropJobs(prop);
        const due = getNextCp12Due(prop.id, prop.address, jobs);
        const isExpanded = expandedId === prop.id;
        const stColor = statusColor(prop.tenantStatus);

        return (
          <div key={prop.id} style={{ background: "var(--surface)", border: `1.5px solid ${co?.color || "var(--border)"}33`, borderRadius: 12, marginBottom: 12, overflow: "hidden" }}>
            {/* Main card */}
            <div style={{ padding: 16 }}>
              {/* Top row: address + action buttons */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                    <span style={{ fontSize: 18 }}>📍</span>
                    <span style={{ fontWeight: 800, fontSize: 15 }}>{prop.address}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: `${co?.color || "#666"}22`, color: co?.color || "#666" }}>{co?.initials || "?"}</span>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 4, background: "var(--surface2)", color: "var(--text2)" }}>{prop.type}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text2)", marginLeft: 26 }}>{prop.postcode}</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => setEditProp({ ...prop })} style={{ color: "var(--accent)", fontSize: 12, fontWeight: 700, border: "1px solid var(--border)", padding: "5px 12px", borderRadius: 6, cursor: "pointer", background: "none" }}>Edit</button>
                  <button onClick={() => { if (window.confirm(`Delete "${prop.address}"?`)) { onDelete(prop.id); showToast("Deleted", "error"); }}}
                    style={{ color: "var(--red)", fontSize: 12, fontWeight: 700, border: "1px solid #ef444433", padding: "5px 10px", borderRadius: 6, cursor: "pointer", background: "none" }}>🗑</button>
                </div>
              </div>

              {/* Two columns: Landlord | Tenant */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                {/* Landlord block */}
                <div style={{ background: "var(--bg)", borderRadius: 8, padding: 10, border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 9, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--blue)", marginBottom: 6 }}>🏢 Landlord / Owner</div>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>{prop.landlordOrg || "—"}</div>
                  {prop.landlordContact && prop.landlordContact !== prop.landlordOrg && (
                    <div style={{ fontSize: 11, color: "var(--text2)" }}>{prop.landlordContact}</div>
                  )}
                  {prop.landlordPhone && <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 3 }}>📞 {prop.landlordPhone}</div>}
                  {prop.landlordEmail && <div style={{ fontSize: 11, color: "var(--text2)" }}>✉️ {prop.landlordEmail}</div>}
                  {prop.landlordRef && <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 4, padding: "2px 6px", background: "var(--surface2)", borderRadius: 4, display: "inline-block" }}>Ref: {prop.landlordRef}</div>}
                </div>

                {/* Tenant block */}
                <div style={{ background: "var(--bg)", borderRadius: 8, padding: 10, border: `1px solid ${stColor}44` }}>
                  <div style={{ fontSize: 9, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: stColor, marginBottom: 6, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>👤 Tenant / Occupier</span>
                    <span style={{ padding: "1px 7px", borderRadius: 4, background: `${stColor}22`, color: stColor, fontSize: 9 }}>{prop.tenantStatus}</span>
                  </div>
                  {prop.tenantName ? (
                    <>
                      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>{prop.tenantName}</div>
                      {prop.tenantPhone && <div style={{ fontSize: 11, color: "var(--text2)" }}>📞 {prop.tenantPhone}</div>}
                      {prop.tenantEmail && <div style={{ fontSize: 11, color: "var(--text2)" }}>✉️ {prop.tenantEmail}</div>}
                      {prop.tenantMoveIn && <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 4 }}>Move-in: {formatDate(prop.tenantMoveIn)}</div>}
                    </>
                  ) : (
                    <div style={{ fontSize: 12, color: "var(--text2)", fontStyle: "italic", marginTop: 4 }}>
                      {prop.tenantStatus === "Awaiting Tenant" ? "New tenant to be allocated" : prop.tenantStatus === "Void" ? "Property void" : "No tenant on record"}
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              {prop.notes && (
                <div style={{ marginBottom: 10, fontSize: 11, color: "var(--yellow)", padding: "6px 10px", background: "#eab30811", borderRadius: 6, border: "1px solid #eab30822" }}>
                  ⚠️ {prop.notes}
                </div>
              )}

              {/* CP12 status + job count row */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <DueBadge due={due} />
                  {due && <span style={{ fontSize: 11, color: "var(--text2)" }}>Last: {formatDate(due.lastDate)} · {due.lastResult}</span>}
                </div>
                <button onClick={() => setExpandedId(isExpanded ? null : prop.id)} style={{
                  fontSize: 12, fontWeight: 700, color: "var(--blue)", cursor: "pointer", background: "none", border: "none",
                  display: "flex", alignItems: "center", gap: 4,
                }}>
                  📂 {propJobs.length} job{propJobs.length !== 1 ? "s" : ""} {isExpanded ? "▲" : "▼"}
                </button>
              </div>
            </div>

            {/* Expanded job/cert history */}
            {isExpanded && (
              <div style={{ borderTop: "1px solid var(--border)", background: "var(--bg)", padding: 14 }}>
                <div style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text2)", marginBottom: 10 }}>Job & Certificate History</div>
                {propJobs.length === 0 ? (
                  <div style={{ fontSize: 12, color: "var(--text2)", textAlign: "center", padding: "16px 0" }}>No jobs recorded for this property yet</div>
                ) : propJobs.map((job, i) => {
                  const typeColors = { boiler: "#f97316", "central-heating": "#3b82f6", radiators: "#eab308", cp12: "#22c55e" };
                  const tc = typeColors[job.type] || "var(--text2)";
                  return (
                    <div key={job.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < propJobs.length - 1 ? "1px solid var(--border)" : "none", flexWrap: "wrap", gap: 6 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 16 }}>{typeIcons[job.type]}</span>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 700 }}>{typeLabels[job.type]} · {formatDate(job.date)}</div>
                          <div style={{ fontSize: 10, color: "var(--text2)" }}>
                            Ref: {job.jobRef}
                            {job.type === "cp12" && job.overallResult ? ` · ${job.overallResult}` : ""}
                            {job.type === "cp12" && job.nextInspection ? ` · Next: ${formatDate(job.nextInspection)}` : ""}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: `${tc}22`, color: tc }}>{typeLabels[job.type]}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── BACKUP TAB ───────────────────────────────────────────────────────────────
function BackupTab({ jobs, engineers, companies, showToast }) {
  const [importing, setImporting] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");
  const [storageInfo, setStorageInfo] = useState(null);

  React.useEffect(() => {
    (async () => {
      try {
        const keys = await window.storage.list("gep_");
        let total = 0;
        const info = {};
        for (const key of (keys?.keys || [])) {
          const v = await window.storage.get(key);
          const size = v?.value ? new Blob([v.value]).size : 0;
          info[key] = { size, records: key === "gep_jobs" ? JSON.parse(v?.value||"[]").length : null };
          total += size;
        }
        setStorageInfo({ keys: keys?.keys || [], total, info });
      } catch(e) { setStorageInfo({ error: String(e) }); }
    })();
  }, []);

  const exportAll = () => {
    const data = { exported: new Date().toISOString(), version: "1.0", jobs, engineers, companies, properties };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `gas-engineer-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click(); URL.revokeObjectURL(url);
    showToast("Backup downloaded!");
  };

  const copyToClipboard = () => {
    const data = { exported: new Date().toISOString(), version: "1.0", jobs, engineers, companies, properties };
    navigator.clipboard?.writeText(JSON.stringify(data, null, 2))
      .then(() => showToast("Backup copied to clipboard!"))
      .catch(() => showToast("Copy failed — use Download instead", "error"));
  };

  const handleImport = async () => {
    setImportError("");
    try {
      const data = JSON.parse(importText);
      if (!data.jobs || !data.engineers || !data.companies) throw new Error("Invalid backup format");
      await window.storage.set("gep_jobs", JSON.stringify(data.jobs));
      await window.storage.set("gep_engineers", JSON.stringify(data.engineers));
      await window.storage.set("gep_companies", JSON.stringify(data.companies));
      if (data.properties) await window.storage.set("gep_properties", JSON.stringify(data.properties));
      showToast(`Imported: ${data.jobs.length} jobs · ${data.engineers.length} engineers · ${data.companies.length} companies · ${(data.properties||[]).length} properties. Reload to apply.`);
      setImporting(false); setImportText("");
    } catch(e) { setImportError("Invalid JSON or backup format: " + e.message); }
  };

  const clearStorage = async () => {
    if (!window.confirm("⚠️ This will wipe ALL saved data. Are you sure?")) return;
    try {
      await window.storage.delete("gep_jobs");
      await window.storage.delete("gep_engineers");
      await window.storage.delete("gep_companies");
      showToast("Storage cleared — reload to reset", "error");
    } catch(e) { showToast("Clear failed: " + e.message, "error"); }
  };

  const summaryRows = [
    { label: "Jobs saved", value: jobs.length, icon: "📂", color: "var(--blue)" },
    { label: "Engineers", value: engineers.length, icon: "👷", color: "var(--accent)" },
    { label: "Companies", value: companies.length, icon: "🏢", color: "var(--blue)" },
    { label: "CP12 Certs", value: jobs.filter(j=>j.type==="cp12").length, icon: "📋", color: "var(--green)" },
    { label: "Radiator Jobs", value: jobs.filter(j=>j.type==="radiators"||j.type==="central-heating").length, icon: "♨️", color: "var(--yellow)" },
    { label: "Boiler Jobs", value: jobs.filter(j=>j.type==="boiler").length, icon: "🔥", color: "var(--accent)" },
    { label: "Saved Properties", value: (properties||[]).length, icon: "📍", color: "#22c55e" },
  ];

  return (
    <div>
      <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 6, color: "var(--green)" }}>💾 BACKUP &amp; DATA STORAGE</div>
      <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 20 }}>All data is automatically saved to browser storage after every change. Use Export to create a manual backup file.</div>

      {/* Storage status */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--green)", marginBottom: 12 }}>📊 Storage Status</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
          {summaryRows.map(r => (
            <div key={r.label} style={{ background: "var(--bg)", borderRadius: 8, padding: "10px 12px", border: "1px solid var(--border)" }}>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{r.icon}</div>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 24, color: r.color, lineHeight: 1 }}>{r.value}</div>
              <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 4 }}>{r.label}</div>
            </div>
          ))}
        </div>
        {storageInfo && !storageInfo.error && (
          <div style={{ fontSize: 11, color: "var(--text2)", padding: "8px 10px", background: "var(--bg)", borderRadius: 6 }}>
            Storage used: ~{(storageInfo.total / 1024).toFixed(1)} KB across {storageInfo.keys.length} key{storageInfo.keys.length !== 1 ? "s" : ""}
            {" · "}Auto-save: <span style={{ color: "var(--green)", fontWeight: 600 }}>Active ✓</span>
          </div>
        )}
      </div>

      {/* Export */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--blue)", marginBottom: 10 }}>📤 Export / Download Backup</div>
        <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 14, lineHeight: 1.6 }}>
          Creates a <strong style={{ color: "var(--text)" }}>.json</strong> file containing all jobs, engineers and company data. Save this file somewhere safe — email it to yourself, save to iCloud/Google Drive, or keep on your PC.
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button onClick={exportAll} style={{ flex: 1, padding: "12px 0", background: "var(--blue)", color: "#fff", borderRadius: 8, fontWeight: 800, fontSize: 14, cursor: "pointer", border: "none", fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em" }}>
            ⬇️ DOWNLOAD BACKUP FILE
          </button>
          <button onClick={copyToClipboard} style={{ padding: "12px 16px", background: "var(--surface2)", color: "var(--text2)", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer", border: "1px solid var(--border)" }}>
            📋 Copy JSON
          </button>
        </div>
        <div style={{ marginTop: 10, fontSize: 10, color: "var(--text2)" }}>
          Last backup: {jobs.length > 0 ? `${jobs.length} jobs · ${new Date().toLocaleDateString("en-GB")}` : "No jobs yet"}
        </div>
      </div>

      {/* Import */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--yellow)", marginBottom: 10 }}>📥 Restore from Backup</div>
        {!importing ? (
          <div>
            <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 12, lineHeight: 1.6 }}>
              Paste a previously exported JSON backup to restore all data. This will overwrite current storage — reload the page after restoring.
            </div>
            <button onClick={() => setImporting(true)} style={{ padding: "10px 20px", background: "#eab30822", color: "var(--yellow)", border: "1px solid #eab30844", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
              📥 Restore from JSON...
            </button>
          </div>
        ) : (
          <div>
            <textarea value={importText} onChange={e => setImportText(e.target.value)} placeholder='Paste your backup JSON here...'
              style={{ ...inputStyle, minHeight: 120, fontSize: 12, fontFamily: "monospace", marginBottom: 10, width: "100%" }} />
            {importError && <div style={{ color: "var(--red)", fontSize: 12, marginBottom: 10, fontWeight: 600 }}>⚠️ {importError}</div>}
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => { setImporting(false); setImportText(""); setImportError(""); }}
                style={{ flex: 1, padding: "10px", background: "var(--surface2)", color: "var(--text2)", border: "1px solid var(--border)", borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>Cancel</button>
              <button onClick={handleImport} disabled={!importText.trim()}
                style={{ flex: 2, padding: "10px", background: "var(--green)", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer", opacity: importText.trim() ? 1 : 0.5 }}>✓ Restore &amp; Save</button>
            </div>
          </div>
        )}
      </div>

      {/* Danger zone */}
      <div style={{ background: "var(--surface)", border: "1px solid #ef444433", borderRadius: 10, padding: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--red)", marginBottom: 10 }}>⚠️ Danger Zone</div>
        <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 12 }}>Wipe all stored data and reset to defaults. This cannot be undone — export a backup first.</div>
        <button onClick={clearStorage} style={{ padding: "10px 20px", background: "#ef444422", color: "var(--red)", border: "1px solid #ef444444", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
          🗑 Clear All Storage
        </button>
      </div>
    </div>
  );
}

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
function LoginScreen({ engineers, companies, onLogin }) {
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState("select");

  const handleSelect = (eng) => { setSelected(eng); setPin(""); setError(""); setMode("pin"); };
  const handlePin = (d) => {
    if (d === "⌫") { setPin(p => p.slice(0, -1)); return; }
    const next = pin + d;
    setPin(next);
    if (next.length === 4) {
      if (next === selected.pin) {
        const co = companies.find(c => c.id === selected.companyId);
        onLogin({ ...selected, company: co });
      } else { setError("Incorrect PIN"); setPin(""); }
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ marginBottom: 28, textAlign: "center" }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: "0 auto 14px" }}>🔧</div>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 26, letterSpacing: "0.06em" }}>GAS ENGINEER PRO</div>
        <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 4 }}>Select your profile to continue</div>
      </div>

      {mode === "select" && (
        <div style={{ width: "100%", maxWidth: 420, display: "flex", flexDirection: "column", gap: 16 }}>
          {companies.map(co => {
            const members = engineers.filter(e => e.companyId === co.id);
            if (members.length === 0) return null;
            return (
              <div key={co.id}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: co.color, marginBottom: 8, paddingLeft: 4 }}>{co.name}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {members.map(eng => (
                    <button key={eng.id} onClick={() => handleSelect(eng)} style={{
                      background: "var(--surface)", border: `1.5px solid ${co.color}33`, borderRadius: 12,
                      padding: "14px 16px", textAlign: "left", cursor: "pointer", transition: "all 0.15s",
                      display: "flex", alignItems: "center", gap: 14, width: "100%",
                    }}>
                      <div style={{ width: 42, height: 42, borderRadius: 10, background: `${co.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: co.color, fontWeight: 800, fontFamily: "'Barlow Condensed', sans-serif", flexShrink: 0 }}>
                        {eng.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{eng.name}</div>
                        <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>
                          {eng.role === "admin" ? "🏢 Office / Admin" : `⛽ Gas Safe ${eng.gasSafeNo}`}
                        </div>
                      </div>
                      <span style={{ color: "var(--text2)" }}>→</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {engineers.filter(e => e.companyId === "all").map(eng => (
            <div key={eng.id}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text2)", marginBottom: 8, paddingLeft: 4 }}>Office / Management</div>
              <button onClick={() => handleSelect(eng)} style={{
                width: "100%", background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: 12,
                padding: "14px 16px", textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", gap: 14,
              }}>
                <div style={{ width: 42, height: 42, borderRadius: 10, background: "#ffffff11", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>🏢</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{eng.name}</div>
                  <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>All companies · Full access</div>
                </div>
                <span style={{ color: "var(--text2)" }}>→</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {mode === "pin" && selected && (
        <div style={{ width: "100%", maxWidth: 320, textAlign: "center" }}>
          <button onClick={() => { setMode("select"); setPin(""); setError(""); }} style={{ color: "var(--accent)", fontSize: 13, fontWeight: 600, marginBottom: 20, cursor: "pointer", background: "none", border: "none" }}>← Back</button>
          <div style={{ width: 52, height: 52, borderRadius: 12, background: "var(--surface2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, margin: "0 auto 10px" }}>
            {selected.role === "admin" ? "🏢" : "👷"}
          </div>
          <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>{selected.name}</div>
          <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 24 }}>Enter your 4-digit PIN</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 24 }}>
            {[0,1,2,3].map(i => (
              <div key={i} style={{ width: 16, height: 16, borderRadius: "50%", background: pin.length > i ? "var(--accent)" : "var(--surface2)", border: "2px solid " + (pin.length > i ? "var(--accent)" : "var(--border)"), transition: "all 0.15s" }} />
            ))}
          </div>
          {error && <div style={{ color: "var(--red)", fontSize: 13, marginBottom: 12, fontWeight: 600 }}>{error}</div>}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {["1","2","3","4","5","6","7","8","9","","0","⌫"].map((d, i) => (
              d === "" ? <div key={i} /> :
              <button key={i} onClick={() => handlePin(d)} style={{
                padding: "18px 0", borderRadius: 10, fontSize: d === "⌫" ? 20 : 22, fontWeight: 700,
                background: "var(--surface)", border: "1px solid var(--border)", cursor: "pointer",
                color: d === "⌫" ? "var(--red)" : "var(--text)", transition: "all 0.1s",
              }}>{d}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ENGINEER EDIT CARD ───────────────────────────────────────────────────────
function EngineerEditCard({ eng, companies, isNew, onSave, onCancel }) {
  const [form, setForm] = useState({ ...eng });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div style={{ background: "var(--surface2)", border: "1.5px solid var(--accent)", borderRadius: 10, padding: 16, marginBottom: 12 }}>
      <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 15, color: "var(--accent)", marginBottom: 14 }}>{isNew ? "➕ ADD ENGINEER" : "✏️ EDIT ENGINEER"}</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Full Name" required><Input value={form.name} onChange={e => set("name", e.target.value)} /></Field>
        <Field label="Gas Safe No." half><Input value={form.gasSafeNo} onChange={e => set("gasSafeNo", e.target.value)} /></Field>
        <Field label="Company" half>
          <Select value={form.companyId} onChange={e => set("companyId", e.target.value)}>
            {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value="all">Office / All Companies</option>
          </Select>
        </Field>
        <Field label="Role" half>
          <Select value={form.role} onChange={e => set("role", e.target.value)}>
            <option value="engineer">Gas Engineer</option>
            <option value="admin">Office Admin</option>
          </Select>
        </Field>
        <Field label="Phone" half><Input type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} /></Field>
        <Field label="Email" half><Input type="email" value={form.email} onChange={e => set("email", e.target.value)} /></Field>
        <Field label="4-Digit PIN" half><Input type="password" maxLength={4} value={form.pin} onChange={e => set("pin", e.target.value)} placeholder="••••" /></Field>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button onClick={onCancel} style={{ flex: 1, padding: "10px", borderRadius: 8, background: "var(--surface)", border: "1px solid var(--border)", fontWeight: 600, fontSize: 13, cursor: "pointer", color: "var(--text)" }}>Cancel</button>
        <button onClick={() => onSave(form)} style={{ flex: 2, padding: "10px", borderRadius: 8, background: "var(--green)", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", border: "none" }}>✓ Save</button>
      </div>
    </div>
  );
}

// ─── COMPANY EDIT CARD ────────────────────────────────────────────────────────
function CompanyEditCard({ co, onSave, onCancel }) {
  const [form, setForm] = useState({ ...co });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div style={{ background: "var(--surface2)", border: `1.5px solid ${co.color}`, borderRadius: 10, padding: 16, marginBottom: 12 }}>
      <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 15, color: co.color, marginBottom: 14 }}>✏️ EDIT COMPANY</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Company Name" required><Input value={form.name} onChange={e => set("name", e.target.value)} /></Field>
        <Field label="Gas Safe Reg No." half><Input value={form.gasSafeNo} onChange={e => set("gasSafeNo", e.target.value)} /></Field>
        <Field label="Address"><Input value={form.address} onChange={e => set("address", e.target.value)} /></Field>
        <Field label="Phone" half><Input type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} /></Field>
        <Field label="Email" half><Input type="email" value={form.email} onChange={e => set("email", e.target.value)} /></Field>
        <Field label="Initials (2-3 chars)" half><Input value={form.initials} maxLength={3} onChange={e => set("initials", e.target.value)} /></Field>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button onClick={onCancel} style={{ flex: 1, padding: "10px", borderRadius: 8, background: "var(--surface)", border: "1px solid var(--border)", fontWeight: 600, fontSize: 13, cursor: "pointer", color: "var(--text)" }}>Cancel</button>
        <button onClick={() => onSave(form)} style={{ flex: 2, padding: "10px", borderRadius: 8, background: "var(--green)", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", border: "none" }}>✓ Save Company</button>
      </div>
    </div>
  );
}

// ─── OFFICE PORTAL ────────────────────────────────────────────────────────────
// ─── CERTS TAB ────────────────────────────────────────────────────────────────
function CertsTab({ jobs, properties, getEngineer, getCompany, onViewJob }) {
  const [certFilter, setCertFilter] = useState("all");

  const today = new Date();
  const in60 = new Date();
  in60.setDate(today.getDate() + 60);

  const getDue = (job) => {
    if (job.nextInspection) return new Date(job.nextInspection);
    const d = new Date(job.date);
    d.setFullYear(d.getFullYear() + 1);
    return d;
  };

  const allCp12 = [...(jobs || [])].filter(j => j.type === "cp12")
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const overdue = allCp12.filter(j => getDue(j) < today).length;
  const dueSoon = allCp12.filter(j => { const d = getDue(j); return d >= today && d <= in60; }).length;

  const certFiltered = allCp12.filter(j => {
    if (certFilter === "all")     return true;
    const due = getDue(j);
    if (certFilter === "overdue") return due < today;
    if (certFilter === "month")   return due >= today && due <= in60;
    if (certFilter === "pass")    return j.overallResult === "Pass";
    if (certFilter === "fail")    return j.overallResult !== "Pass";
    return true;
  });

  return (
    <div>
      <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 20, marginBottom: 6, color: "var(--green)" }}>
        📋 GAS SAFETY CERTIFICATES (CP12)
      </div>
      <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 14 }}>
        {allCp12.length} total
        {overdue > 0 && <span style={{ color: "var(--red)", fontWeight: 700 }}> · ⚠️ {overdue} overdue</span>}
        {dueSoon > 0 && <span style={{ color: "var(--yellow)", fontWeight: 700 }}> · ⏰ {dueSoon} due within 60 days</span>}
      </div>

      {/* Filter buttons */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
        {[
          { id: "all",     label: `All (${allCp12.length})`,        color: "var(--blue)"   },
          { id: "overdue", label: `⚠️ Overdue (${overdue})`,        color: "var(--red)"    },
          { id: "month",   label: `⏰ Due 60 days (${dueSoon})`,    color: "var(--yellow)" },
          { id: "pass",    label: "Pass",                            color: "var(--green)"  },
          { id: "fail",    label: "Fail / Warning",                  color: "var(--red)"    },
        ].map(f => (
          <button key={f.id} onClick={() => setCertFilter(f.id)} style={{
            padding: "7px 14px", borderRadius: 7, fontSize: 12, fontWeight: 700,
            cursor: "pointer", border: "none",
            background: certFilter === f.id ? f.color : "var(--surface2)",
            color: certFilter === f.id ? "#fff" : "var(--text2)",
          }}>{f.label}</button>
        ))}
      </div>

      {certFiltered.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text2)" }}>
          No certificates match this filter
        </div>
      )}

      {certFiltered.map(job => {
        const eng  = getEngineer(job.engineerId);
        const co   = getCompany(job.companyId);
        const prop = (properties || []).find(p => p.id === job.propertyId || p.address === job.propertyAddress);
        const passed      = job.overallResult === "Pass";
        const dueDate     = getDue(job);
        const daysLeft    = Math.round((dueDate - today) / (1000 * 60 * 60 * 24));
        const isOverdue   = daysLeft < 0;
        const isDueSoon   = !isOverdue && daysLeft <= 60;
        const borderColor = isOverdue ? "#ef444466" : isDueSoon ? "#eab30844" : passed ? "#22c55e33" : "#ef444433";

        return (
          <div key={job.id} style={{ background: "var(--surface)", border: `1.5px solid ${borderColor}`, borderRadius: 10, padding: 14, marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                {/* Address + result badges */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 16 }}>📋</span>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{job.propertyAddress}</span>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 10px", borderRadius: 5,
                    background: passed ? "#22c55e22" : "#ef444422",
                    color: passed ? "var(--green)" : "var(--red)" }}>{job.overallResult}</span>
                  {isOverdue && (
                    <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 4, background: "#ef444422", color: "#ef4444" }}>
                      ⚠️ OVERDUE {Math.abs(daysLeft)}d
                    </span>
                  )}
                  {isDueSoon && (
                    <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 4, background: "#eab30822", color: "#eab308" }}>
                      ⏰ DUE IN {daysLeft}d
                    </span>
                  )}
                </div>
                {/* Details */}
                <div style={{ fontSize: 11, color: "var(--text2)" }}>
                  Landlord: <strong>{job.landlordName || prop?.landlordOrg || "—"}</strong>
                </div>
                {prop?.tenantName && (
                  <div style={{ fontSize: 11, color: "var(--text2)" }}>
                    Tenant: <strong>{prop.tenantName}</strong>
                  </div>
                )}
                <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 3 }}>
                  Inspected: {formatDate(job.date)} · Next due:{" "}
                  <strong style={{ color: isOverdue ? "var(--red)" : isDueSoon ? "var(--yellow)" : "var(--green)" }}>
                    {dueDate.toLocaleDateString("en-GB")}
                  </strong>
                </div>
                <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>Ref: {job.jobRef}</div>
                <div style={{ fontSize: 11, marginTop: 6, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {co  && <span style={{ padding: "2px 8px", borderRadius: 4, background: `${co.color}22`, color: co.color, fontWeight: 600 }}>{co.initials}</span>}
                  {eng && <span style={{ color: "var(--text2)" }}>👷 {eng.name}</span>}
                </div>
              </div>
              <button onClick={() => onViewJob(job)} style={{
                background: "var(--green)", color: "#fff", padding: "8px 16px",
                borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer",
                border: "none", alignSelf: "flex-start",
              }}>👁 View / PDF</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}


function OfficePortal({ jobs, engineers, companies, properties = [], onLogout, onDeleteJob, onUpdateEngineer, onAddEngineer, onUpdateCompany, onAddProperty, onUpdateProperty, onDeleteProperty, showToast }) {
  const [tab, setTab] = useState("jobs");
  const [filterCo, setFilterCo] = useState("all");
  const [filterEng, setFilterEng] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [search, setSearch] = useState("");
  const [viewJob, setViewJob] = useState(null);
  const [viewRadJob, setViewRadJob] = useState(null);
  const [editEng, setEditEng] = useState(null);
  const [newEng, setNewEng] = useState(false);
  const [editCo, setEditCo] = useState(null);

  const typeLabels = { boiler: "Boiler", "central-heating": "C.H.", radiators: "Radiators", cp12: "CP12" };
  const typeColors = { boiler: "#f97316", "central-heating": "#3b82f6", radiators: "#eab308", cp12: "#22c55e" };
  const typeIcons  = { boiler: "🔥", "central-heating": "🏠", radiators: "♨️", cp12: "📋" };

  const getEngineer = id => engineers.find(e => e.id === id);
  const getCompany  = id => companies.find(c => c.id === id);

  const filteredJobs = [...jobs].reverse().filter(j => {
    if (filterCo   !== "all" && j.companyId  !== filterCo)   return false;
    if (filterEng  !== "all" && j.engineerId !== filterEng)   return false;
    if (filterType !== "all" && j.type       !== filterType)  return false;
    const addr = (j.address || j.propertyAddress || "").toLowerCase();
    const name = (j.customerName || j.landlordName || "").toLowerCase();
    if (search && !addr.includes(search.toLowerCase()) && !name.includes(search.toLowerCase()) && !j.jobRef?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const radJobs  = filteredJobs.filter(j => j.type === "radiators" || j.type === "central-heating");
  const cp12Jobs = filteredJobs.filter(j => j.type === "cp12");

  const getRadList = job => (job.radiators || []).map(r => ({
    room: r.room || "—", type: r.newType || r.type || "—", size: r.size || "—",
    btu: r.btu || "—", trv: r.trv || "—", notes: r.notes || "—",
  }));

  const navTabs = [
    { id: "jobs",       label: "All Jobs",    icon: "📂" },
    { id: "certs",      label: "Certificates",icon: "📋" },
    { id: "orders",     label: "Rad Orders",  icon: "♨️" },
    { id: "properties", label: "Properties",  icon: "📍" },
    { id: "engineers",  label: "Engineers",   icon: "👷" },
    { id: "companies",  label: "Companies",   icon: "🏢" },
    { id: "backup",     label: "Backup",      icon: "💾" },
  ];

  if (viewJob) return <CP12Print job={viewJob} engineer={getEngineer(viewJob.engineerId) || {}} onBack={() => setViewJob(null)} />;

  if (viewRadJob) {
    const rList = getRadList(viewRadJob);
    const eng = getEngineer(viewRadJob.engineerId);
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
        <div style={{ background: "var(--surface)", padding: "14px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 14 }} className="no-print">
          <button onClick={() => setViewRadJob(null)} style={{ color: "var(--yellow)", fontSize: 20, cursor: "pointer", background: "none", border: "none" }}>←</button>
          <div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 17, color: "var(--yellow)" }}>♨️ RADIATOR ORDER SHEET</div>
            <div style={{ fontSize: 11, color: "var(--text2)" }}>{viewRadJob.address || viewRadJob.propertyAddress} · {viewRadJob.jobRef}</div>
          </div>
          <button onClick={() => window.print()} style={{ marginLeft: "auto", background: "var(--green)", color: "#fff", padding: "8px 16px", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer", border: "none" }}>🖨️ Print / PDF</button>
        </div>
        <div style={{ padding: 20, maxWidth: 800, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 24, fontWeight: 800, marginBottom: 6 }}>RADIATOR ORDER SHEET</h2>
          <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 4 }}>Job: {viewRadJob.jobRef} · {viewRadJob.address || viewRadJob.propertyAddress}</div>
          <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 20 }}>Engineer: {eng?.name || "—"} · Date: {formatDate(viewRadJob.date)}</div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "var(--surface2)", borderBottom: "2px solid var(--yellow)" }}>
                  {["#","Room","Type","Size (mm)","BTU","TRV","Notes"].map(h => (
                    <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text2)", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rList.map((r, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "10px 12px", color: "var(--yellow)", fontWeight: 700 }}>{i+1}</td>
                    <td style={{ padding: "10px 12px", fontWeight: 600 }}>{r.room}</td>
                    <td style={{ padding: "10px 12px", color: "var(--text2)" }}>{r.type}</td>
                    <td style={{ padding: "10px 12px" }}><strong>{r.size}</strong></td>
                    <td style={{ padding: "10px 12px", color: "var(--yellow)" }}>{r.btu ? `${parseInt(r.btu).toLocaleString()} BTU` : "—"}</td>
                    <td style={{ padding: "10px 12px" }}>
                      <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700, background: r.trv === "Yes" ? "#22c55e22" : "#ef444422", color: r.trv === "Yes" ? "var(--green)" : "var(--red)" }}>{r.trv}</span>
                    </td>
                    <td style={{ padding: "10px 12px", color: "var(--text2)", fontSize: 11 }}>{r.notes}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: "var(--surface2)", borderTop: "2px solid var(--border)" }}>
                  <td colSpan={3} style={{ padding: "10px 12px", fontWeight: 700 }}>TOTALS</td>
                  <td style={{ padding: "10px 12px", fontWeight: 800 }}>{rList.length} rads</td>
                  <td style={{ padding: "10px 12px", fontWeight: 800, color: "var(--yellow)" }}>{rList.reduce((s,r) => s + (parseInt(r.btu)||0), 0).toLocaleString()} BTU</td>
                  <td style={{ padding: "10px 12px", fontWeight: 700, color: "var(--green)" }}>{rList.filter(r => r.trv==="Yes").length}× TRV</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div style={{ background: "linear-gradient(135deg, #0d1a2d, #0d1117)", borderBottom: "2px solid var(--blue)", padding: "14px 20px", display: "flex", alignItems: "center", gap: 14 }} className="no-print">
        <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>🏢</div>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 18, letterSpacing: "0.05em" }}>OFFICE PORTAL</div>
          <div style={{ fontSize: 11, color: "var(--text2)" }}>Management &amp; Admin Access · All Companies</div>
        </div>
        <button onClick={onLogout} style={{ marginLeft: "auto", color: "var(--text2)", fontSize: 12, fontWeight: 600, border: "1px solid var(--border)", padding: "6px 12px", borderRadius: 6, cursor: "pointer", background: "none" }}>Sign Out</button>
      </div>

      <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", display: "flex", overflowX: "auto", padding: "0 12px" }} className="no-print">
        {navTabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "12px 16px", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", cursor: "pointer", background: "none", border: "none",
            color: tab === t.id ? "var(--blue)" : "var(--text2)",
            borderBottom: `2px solid ${tab === t.id ? "var(--blue)" : "transparent"}`,
          }}>{t.icon} {t.label}</button>
        ))}
      </div>

      <div style={{ padding: "16px 16px 80px", maxWidth: 900, margin: "0 auto" }}>

        {tab === "jobs" && (
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search address, name, ref..." style={{ ...inputStyle, flex: "1 1 200px", fontSize: 13 }} />
              <select value={filterCo} onChange={e => setFilterCo(e.target.value)} style={{ ...inputStyle, flex: "0 1 180px", fontSize: 12 }}>
                <option value="all">All Companies</option>
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select value={filterEng} onChange={e => setFilterEng(e.target.value)} style={{ ...inputStyle, flex: "0 1 160px", fontSize: 12 }}>
                <option value="all">All Engineers</option>
                {engineers.filter(e => e.role==="engineer").map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ ...inputStyle, flex: "0 1 140px", fontSize: 12 }}>
                <option value="all">All Types</option>
                <option value="boiler">Boiler</option>
                <option value="central-heating">C.H.</option>
                <option value="radiators">Radiators</option>
                <option value="cp12">CP12</option>
              </select>
            </div>
            <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 12 }}>{filteredJobs.length} job{filteredJobs.length!==1?"s":""} found</div>
            {filteredJobs.length === 0 && <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text2)" }}>📭 No jobs found</div>}
            {filteredJobs.map(job => {
              const eng = getEngineer(job.engineerId);
              const co  = getCompany(job.companyId);
              return (
                <div key={job.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 14, marginBottom: 8 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "flex-start" }}>
                    <div style={{ flex: 1, minWidth: 180 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 16 }}>{typeIcons[job.type]}</span>
                        <span style={{ fontWeight: 700, fontSize: 14 }}>{job.address || job.propertyAddress || "No address"}</span>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: `${typeColors[job.type]}22`, color: typeColors[job.type] }}>{typeLabels[job.type]}</span>
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text2)" }}>{job.customerName || job.landlordName || "—"} · {formatDate(job.date)} · {job.jobRef}</div>
                      <div style={{ fontSize: 11, marginTop: 4, display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {co && <span style={{ padding: "2px 8px", borderRadius: 4, background: `${co.color}22`, color: co.color, fontWeight: 600 }}>{co.initials}</span>}
                        {eng && <span style={{ color: "var(--text2)" }}>👷 {eng.name}</span>}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {job.type === "cp12" && <button onClick={() => setViewJob(job)} style={{ background: "var(--blue)", color: "#fff", padding: "7px 14px", borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: "pointer", border: "none" }}>📋 CP12</button>}
                      {(job.type==="radiators"||job.type==="central-heating") && (job.radiators?.length>0) &&
                        <button onClick={() => setViewRadJob(job)} style={{ background: "#eab30822", color: "var(--yellow)", border: "1px solid #eab30844", padding: "7px 14px", borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>♨️ Order</button>
                      }
                      <button onClick={() => { if(window.confirm("Delete this job?")) onDeleteJob(job.id); }} style={{ background: "#ef444422", color: "var(--red)", border: "1px solid #ef444433", padding: "7px 12px", borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>🗑</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "certs" && (
          <CertsTab
            jobs={jobs}
            properties={properties}
            engineers={engineers}
            companies={companies}
            getEngineer={getEngineer}
            getCompany={getCompany}
            onViewJob={setViewJob}
          />
        )}

        {tab === "orders" && (
          <div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 6, color: "var(--yellow)" }}>♨️ RADIATOR ORDER SHEETS</div>
            <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 16 }}>Tap Order Sheet to generate a printable order for your supplier</div>
            {radJobs.filter(j=>(j.radiators?.length||0)>0).length===0 && <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text2)" }}>No radiator jobs yet</div>}
            {radJobs.filter(j=>(j.radiators?.length||0)>0).map(job => {
              const rads = job.radiators || [];
              const eng = getEngineer(job.engineerId);
              const co  = getCompany(job.companyId);
              const totalBtu = rads.reduce((s,r) => s+(parseInt(r.btu)||0), 0);
              return (
                <div key={job.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 14, marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{job.address || job.propertyAddress}</div>
                      <div style={{ fontSize: 11, color: "var(--text2)" }}>{formatDate(job.date)} · {job.jobRef}</div>
                      <div style={{ fontSize: 11, marginTop: 4, display: "flex", gap: 8 }}>
                        {co && <span style={{ padding: "2px 8px", borderRadius: 4, background: `${co.color}22`, color: co.color, fontWeight: 600 }}>{co.initials}</span>}
                        {eng && <span style={{ color: "var(--text2)" }}>👷 {eng.name}</span>}
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                        {rads.map((r,i) => (
                          <div key={i} style={{ fontSize: 11, padding: "4px 10px", background: "var(--surface2)", borderRadius: 6, border: "1px solid var(--border)" }}>
                            <strong>{r.room||`Rad ${i+1}`}</strong>: {r.newType||r.type} {r.size}{r.btu ? ` · ${parseInt(r.btu).toLocaleString()} BTU` : ""}
                          </div>
                        ))}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 6 }}>{rads.length} radiator{rads.length!==1?"s":""} · {totalBtu.toLocaleString()} BTU total</div>
                    </div>
                    <button onClick={() => setViewRadJob(job)} style={{ background: "#eab30822", color: "var(--yellow)", border: "1px solid #eab30844", padding: "10px 18px", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer", alignSelf: "flex-start" }}>📋 Order Sheet</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "properties" && (
          <PropertiesTab
            properties={properties}
            companies={companies}
            jobs={jobs}
            onAdd={onAddProperty}
            onUpdate={onUpdateProperty}
            onDelete={onDeleteProperty}
            showToast={showToast}
          />
        )}

        {tab === "engineers" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, color: "var(--accent)" }}>👷 ENGINEERS</div>
              <button onClick={() => setNewEng(true)} style={{ background: "var(--accent)", color: "#fff", padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer", border: "none" }}>+ Add Engineer</button>
            </div>
            {newEng && (
              <EngineerEditCard
                eng={{ id: "eng-"+uid(), name: "", gasSafeNo: "", companyId: companies[0]?.id||"", pin: "", role: "engineer", phone: "", email: "" }}
                companies={companies} isNew
                onSave={e => { onAddEngineer(e); setNewEng(false); showToast("Engineer added!"); }}
                onCancel={() => setNewEng(false)} />
            )}
            {companies.map(co => {
              const coEngs = engineers.filter(e => e.companyId === co.id);
              if (coEngs.length === 0) return null;
              return (
                <div key={co.id} style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: co.color, marginBottom: 10, paddingLeft: 4 }}>{co.name}</div>
                  {coEngs.map(eng => (
                    editEng?.id === eng.id
                      ? <EngineerEditCard key={eng.id} eng={editEng} companies={companies}
                          onSave={e => { onUpdateEngineer(e); setEditEng(null); showToast("Engineer updated!"); }}
                          onCancel={() => setEditEng(null)} />
                      : (
                        <div key={eng.id} style={{ background: "var(--surface)", border: `1px solid ${co.color}33`, borderRadius: 10, padding: 14, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                              <div style={{ width: 36, height: 36, borderRadius: 8, background: `${co.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: co.color, fontWeight: 800, fontFamily: "'Barlow Condensed', sans-serif", flexShrink: 0 }}>
                                {eng.name.split(" ").map(n=>n[0]).join("").slice(0,2)}
                              </div>
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 14 }}>{eng.name}</div>
                                <div style={{ fontSize: 11, color: "var(--text2)" }}>{eng.role==="admin"?"Office/Admin":`Gas Safe: ${eng.gasSafeNo}`}</div>
                              </div>
                            </div>
                            <div style={{ fontSize: 11, color: "var(--text2)" }}>{eng.phone} · {eng.email}</div>
                            <div style={{ fontSize: 11, marginTop: 4, display: "flex", gap: 8, alignItems: "center" }}>
                              <span style={{ background: "var(--surface2)", padding: "2px 8px", borderRadius: 4, fontWeight: 600 }}>PIN: {eng.pin||"—"}</span>
                              <span style={{ color: "var(--text2)" }}>{jobs.filter(j=>j.engineerId===eng.id).length} jobs</span>
                            </div>
                          </div>
                          <button onClick={() => setEditEng({...eng})} style={{ color: "var(--accent)", fontSize: 12, fontWeight: 700, border: "1px solid var(--border)", padding: "6px 12px", borderRadius: 6, cursor: "pointer", background: "none" }}>Edit</button>
                        </div>
                      )
                  ))}
                </div>
              );
            })}
            {engineers.filter(e=>e.companyId==="all").map(eng => (
              <div key={eng.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 14, marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{eng.name} <span style={{ fontSize: 11, color: "var(--text2)", fontWeight: 400 }}>· Office Admin</span></div>
                  <div style={{ fontSize: 11, color: "var(--text2)" }}>All companies · PIN: {eng.pin||"—"}</div>
                </div>
                <button onClick={() => setEditEng({...eng})} style={{ color: "var(--accent)", fontSize: 12, fontWeight: 700, border: "1px solid var(--border)", padding: "6px 12px", borderRadius: 6, cursor: "pointer", background: "none" }}>Edit</button>
              </div>
            ))}
          </div>
        )}

        {tab === "backup" && (
          <BackupTab jobs={jobs} engineers={engineers} companies={companies} showToast={showToast} />
        )}

        {tab === "companies" && (
          <div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 16, color: "var(--blue)" }}>🏢 COMPANIES</div>
            {companies.map(co => (
              editCo?.id === co.id
                ? <CompanyEditCard key={co.id} co={editCo} onSave={c => { onUpdateCompany(c); setEditCo(null); showToast("Company updated!"); }} onCancel={() => setEditCo(null)} />
                : (
                  <div key={co.id} style={{ background: "var(--surface)", border: `1.5px solid ${co.color}44`, borderRadius: 12, padding: 16, marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 10, background: `${co.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: co.color, fontFamily: "'Barlow Condensed', sans-serif" }}>{co.initials}</div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 16 }}>{co.name}</div>
                          <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>Gas Safe: {co.gasSafeNo}</div>
                        </div>
                      </div>
                      <button onClick={() => setEditCo({...co})} style={{ color: "var(--blue)", fontSize: 12, fontWeight: 700, border: "1px solid var(--border)", padding: "6px 12px", borderRadius: 6, cursor: "pointer", background: "none" }}>Edit</button>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text2)", display: "flex", flexDirection: "column", gap: 3 }}>
                      <span>📍 {co.address}</span>
                      <span>📞 {co.phone} · ✉️ {co.email}</span>
                      <span>👷 {engineers.filter(e=>e.companyId===co.id).length} engineers · 📂 {jobs.filter(j=>j.companyId===co.id).length} jobs</span>
                    </div>
                  </div>
                )
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [companies, setCompaniesRaw] = useState(INITIAL_COMPANIES);
  const [engineers, setEngineersRaw] = useState(INITIAL_ENGINEERS);
  const [jobs, setJobsRaw] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [tab, setTab] = useState("dashboard");
  const [formType, setFormType] = useState(null);
  const [viewingJob, setViewingJob] = useState(null);
  const [toast, setToast] = useState(null);
  const [storageReady, setStorageReady] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  // Persist helpers
  const persist = async (key, value) => {
    try {
      await window.storage.set(key, JSON.stringify(value));
      setLastSaved(new Date().toLocaleTimeString("en-GB"));
    } catch(e) { console.warn("Storage save failed:", e); }
  };

  const setCompanies = (val) => {
    const next = typeof val === "function" ? val(companies) : val;
    setCompaniesRaw(next);
    persist("gep_companies", next);
  };
  const setEngineers = (val) => {
    const next = typeof val === "function" ? val(engineers) : val;
    setEngineersRaw(next);
    persist("gep_engineers", next);
  };
  const setJobs = (val) => {
    const next = typeof val === "function" ? val(jobs) : val;
    setJobsRaw(next);
    persist("gep_jobs", next);
  };

  const [properties, setPropertiesRaw] = useState(INITIAL_PROPERTIES);
  const setProperties = (val) => {
    const next = typeof val === "function" ? val(properties) : val;
    setPropertiesRaw(next);
    persist("gep_properties", next);
  };
  const addProperty = (prop) => setProperties(p => [...p, prop]);
  const updateProperty = (prop) => setProperties(p => p.map(x => x.id === prop.id ? prop : x));
  const deleteProperty = (id) => setProperties(p => p.filter(x => x.id !== id));

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Load all persisted data on mount ──
  useEffect(() => {
    if (window.__gepLoaded) return;
    window.__gepLoaded = true;
    (async () => {
      try {
        const [c, e, j, pr] = await Promise.all([
          window.storage.get("gep_companies"),
          window.storage.get("gep_engineers"),
          window.storage.get("gep_jobs"),
          window.storage.get("gep_properties"),
        ]);
        if (c?.value) setCompaniesRaw(JSON.parse(c.value));
        if (e?.value) setEngineersRaw(JSON.parse(e.value));
        if (j?.value) setJobsRaw(JSON.parse(j.value));
        if (pr?.value) setPropertiesRaw(JSON.parse(pr.value));
        setStorageReady(true);
        setLastSaved("Loaded from storage");
      } catch(err) {
        console.warn("Storage load failed:", err);
        setStorageReady(true);
      }
    })();
  }, []);

  const currentEngineer = currentUser
    ? { ...currentUser, company: companies.find(c => c.id === currentUser.companyId) }
    : null;

  const saveJob = (job) => {
    setJobs(p => [...p, {
      ...job,
      engineerId: currentUser?.id,
      companyId: currentUser?.companyId === "all" ? companies[0]?.id : currentUser?.companyId,
    }]);
    setFormType(null);
    setTab("history");
    showToast("Job record saved!");
  };

  const deleteJob = (id) => {
    setJobs(p => p.filter(j => j.id !== id));
    showToast("Record deleted", "error");
  };

  const navItems = [
    { id: "dashboard", label: "Home", icon: "🏠" },
    { id: "new", label: "New Job", icon: "➕" },
    { id: "history", label: "History", icon: "📂" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  // ── Route: not logged in ──
  if (!currentUser) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <LoginScreen engineers={engineers} companies={companies} onLogin={user => { setCurrentUser(user); setTab("dashboard"); }} />
          {toast && <div style={{ position: "fixed", bottom: 40, left: "50%", transform: "translateX(-50%)", background: "var(--green)", color: "white", padding: "12px 24px", borderRadius: 10, fontWeight: 600, fontSize: 14, zIndex: 999 }}>{toast.msg}</div>}
        </div>
      </>
    );
  }

  // ── Route: office/admin ──
  if (currentUser.role === "admin") {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <OfficePortal
            jobs={jobs}
            engineers={engineers}
            companies={companies}
            properties={properties}
            showToast={showToast}
            onLogout={() => setCurrentUser(null)}
            onDeleteJob={deleteJob}
            onUpdateEngineer={eng => setEngineers(p => p.map(e => e.id === eng.id ? eng : e))}
            onAddEngineer={eng => setEngineers(p => [...p, eng])}
            onUpdateCompany={co => setCompanies(p => p.map(c => c.id === co.id ? co : c))}
            onAddProperty={addProperty}
            onUpdateProperty={updateProperty}
            onDeleteProperty={deleteProperty}
          />
          {toast && <div style={{ position: "fixed", bottom: 40, left: "50%", transform: "translateX(-50%)", background: toast.type === "error" ? "var(--red)" : "var(--green)", color: "white", padding: "12px 24px", borderRadius: 10, fontWeight: 600, fontSize: 14, zIndex: 999 }}>{toast.msg}</div>}
        </div>
      </>
    );
  }

  // ── Route: engineer (field app) ──
  const co = companies.find(c => c.id === currentUser?.companyId);

  const renderMain = () => {
    if (viewingJob) return <CP12Print job={viewingJob} engineer={currentEngineer} onBack={() => setViewingJob(null)} />;
    if (formType === "boiler") return <BoilerRenewalForm onSave={saveJob} onBack={() => setFormType(null)} engineer={currentEngineer} properties={properties} />;
    if (formType === "central-heating") return <CentralHeatingForm onSave={saveJob} onBack={() => setFormType(null)} properties={properties} />;
    if (formType === "radiators") return <RadiatorWorksForm onSave={saveJob} onBack={() => setFormType(null)} properties={properties} />;
    if (formType === "cp12") return <CP12Form onSave={saveJob} onBack={() => setFormType(null)} engineer={currentEngineer} properties={properties} />;

    if (tab === "dashboard") return <Dashboard jobs={jobs.filter(j => j.engineerId === currentUser.id)} engineer={currentEngineer} onNew={t => setFormType(t)} />;
    if (tab === "history") return <JobHistory jobs={jobs.filter(j => j.engineerId === currentUser.id)} onView={j => setViewingJob(j)} onDelete={deleteJob} />;
    if (tab === "settings") return <Settings engineer={currentEngineer} onSave={e => { showToast("Settings saved!"); }} />;

    if (tab === "new") return (
      <div style={{ padding: 16 }}>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 20, letterSpacing: "0.05em", marginBottom: 20, padding: "16px 4px 0" }}>SELECT JOB TYPE</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            { type: "boiler", label: "Boiler Renewal", desc: "Replace or install a new boiler", icon: "🔥", color: "#f97316" },
            { type: "central-heating", label: "Full Central Heating", desc: "Complete CH system installation", icon: "🏠", color: "#3b82f6" },
            { type: "radiators", label: "Radiator Works", desc: "Radiator replacement or new installation", icon: "♨️", color: "#eab308" },
            { type: "cp12", label: "Gas Safety Certificate", desc: "CP12 Landlord Gas Safety Record", icon: "📋", color: "#22c55e" },
          ].map(item => (
            <button key={item.type} onClick={() => setFormType(item.type)} style={{
              background: "var(--surface)", border: `1.5px solid ${item.color}44`, borderRadius: 12,
              padding: "20px 16px", textAlign: "left", cursor: "pointer", transition: "all 0.15s",
            }}
              onMouseOver={e => { e.currentTarget.style.borderColor = item.color; e.currentTarget.style.background = "var(--surface2)"; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = `${item.color}44`; e.currentTarget.style.background = "var(--surface)"; }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 10, background: `${item.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>{item.icon}</div>
                <div>
                  <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 18, color: item.color, letterSpacing: "0.03em" }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 3 }}>{item.desc}</div>
                </div>
                <div style={{ marginLeft: "auto", color: "var(--text2)", fontSize: 20 }}>→</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const inForm = formType !== null || viewingJob !== null;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
      <div style={{ maxWidth: 600, margin: "0 auto", minHeight: "100vh", position: "relative", background: "var(--bg)" }}>
        {/* Engineer header banner */}
        {!inForm && (
          <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", padding: "10px 16px", display: "flex", alignItems: "center", gap: 10 }} className="no-print">
            <div style={{ width: 32, height: 32, borderRadius: 8, background: co ? `${co.color}22` : "var(--surface2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: co?.color || "var(--accent)", fontFamily: "'Barlow Condensed', sans-serif" }}>
              {currentUser.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{currentUser.name}</div>
              <div style={{ fontSize: 10, color: "var(--text2)" }}>{co?.name} · Gas Safe {currentUser.gasSafeNo}</div>
              {lastSaved && <div style={{ fontSize: 9, color: "#22c55e88", marginTop: 1 }}>💾 Saved {lastSaved}</div>}
            </div>
            <button onClick={() => setCurrentUser(null)} style={{ fontSize: 11, color: "var(--text2)", border: "1px solid var(--border)", padding: "4px 10px", borderRadius: 5, cursor: "pointer" }}>Sign Out</button>
          </div>
        )}

        <div style={{ minHeight: "calc(100vh - 110px)", overflowY: "auto" }}>
          {renderMain()}
        </div>

        {!inForm && (
          <div style={{
            position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
            width: "100%", maxWidth: 600, background: "var(--surface)",
            borderTop: "1px solid var(--border)", display: "flex", padding: "8px 0 env(safe-area-inset-bottom, 8px)",
            zIndex: 100,
          }} className="no-print">
            {navItems.map(item => (
              <button key={item.id} onClick={() => { setTab(item.id); setFormType(null); }} style={{
                flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                padding: "8px 4px", background: "none", border: "none", cursor: "pointer",
              }}>
                <span style={{ fontSize: 22 }}>{item.icon}</span>
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: tab === item.id ? "var(--accent)" : "var(--text2)" }}>{item.label}</span>
                {tab === item.id && <div style={{ width: 20, height: 2, borderRadius: 1, background: "var(--accent)" }} />}
              </button>
            ))}
          </div>
        )}

        {toast && (
          <div style={{
            position: "fixed", bottom: 80, left: "50%", transform: "translateX(-50%)",
            background: toast.type === "error" ? "var(--red)" : "var(--green)",
            color: "white", padding: "12px 24px", borderRadius: 10, fontWeight: 600,
            fontSize: 14, zIndex: 999, boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
          }}>{toast.msg}</div>
        )}
      </div>
    </>
  );
}
