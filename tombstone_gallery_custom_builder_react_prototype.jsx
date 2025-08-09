import React, { useMemo, useState } from "react";

// ------------------------------------------------------------
// Tombstone Gallery + Custom Builder (Single-file React demo)
// - TailwindCSS for styling (no external UI libs required)
// - SVG-based live preview (lightweight, printable)
// - Simple price estimator
// - Ready to hand to a dev for production hardening
// ------------------------------------------------------------

// --- Domain Models ---------------------------------------------------------
const MATERIALS = [
  { id: "granite-grey", name: "Granite (Grey)", base: 1200 },
  { id: "granite-black", name: "Granite (Black)", base: 1400 },
  { id: "marble-white", name: "Marble (White)", base: 1600 },
  { id: "sandstone", name: "Sandstone", base: 1100 },
];

const SHAPES = [
  { id: "rect", name: "Rectangular" },
  { id: "rounded", name: "Rounded Top" },
  { id: "cross", name: "Cross" },
  { id: "heart", name: "Heart" },
];

const SIZES = [
  { id: "s", name: "Small (60×45cm)", multiplier: 0.8 },
  { id: "m", name: "Medium (75×55cm)", multiplier: 1.0 },
  { id: "l", name: "Large (90×65cm)", multiplier: 1.25 },
];

const EXTRAS = [
  { id: "vase", name: "Flower Vase", price: 150 },
  { id: "photo", name: "Photo Ceramic", price: 220 },
  { id: "qr", name: "QR Memorial Page", price: 99 },
  { id: "gilding", name: "Gold Leaf Lettering", price: 180 },
];

const SAMPLES = [
  {
    id: "tm01",
    title: "Classic Granite (Rounded)",
    material: "granite-grey",
    shape: "rounded",
    size: "m",
    inscriptionTop: "IN LOVING MEMORY",
    inscriptionName: "ALEXANDER LI",
    inscriptionDates: "1952 – 2024",
  },
  {
    id: "tm02",
    title: "Black Granite Cross",
    material: "granite-black",
    shape: "cross",
    size: "l",
    inscriptionTop: "FOREVER IN OUR HEARTS",
    inscriptionName: "MARIA VASQUEZ",
    inscriptionDates: "1938 – 2023",
  },
  {
    id: "tm03",
    title: "Marble Heart (Pet)",
    material: "marble-white",
    shape: "heart",
    size: "s",
    inscriptionTop: "BELOVED COMPANION",
    inscriptionName: "COCO",
    inscriptionDates: "2012 – 2024",
  },
  {
    id: "tm04",
    title: "Sandstone Rectangle",
    material: "sandstone",
    shape: "rect",
    size: "m",
    inscriptionTop: "CHERISHED ALWAYS",
    inscriptionName: "HENRY O’NEIL",
    inscriptionDates: "1969 – 2022",
  },
];

// --- Helpers ---------------------------------------------------------------
function currency(n) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "AUD" }).format(n);
}

function getMaterialById(id) {
  return MATERIALS.find(m => m.id === id) || MATERIALS[0];
}

function getShapeById(id) {
  return SHAPES.find(s => s.id === id) || SHAPES[0];
}

function getSizeById(id) {
  return SIZES.find(s => s.id === id) || SIZES[1]; // default Medium
}

function estimatePrice({ material, size, gilding, extras }) {
  const mat = getMaterialById(material);
  const sz = getSizeById(size);
  const extrasTotal = extras.reduce((sum, id) => {
    const e = EXTRAS.find(x => x.id === id);
    return sum + (e ? e.price : 0);
  }, 0);
  const base = mat.base * sz.multiplier;
  const gildingFee = gilding ? 180 : 0;
  return Math.round(base + extrasTotal + gildingFee);
}

// --- SVG Renderer ----------------------------------------------------------
function TombstoneSVG({ shape, material, size, inscriptionTop, inscriptionName, inscriptionDates, isPet }) {
  const sz = getSizeById(size);
  const width = 320 * sz.multiplier;
  const height = 420 * sz.multiplier;

  // Material fill styles
  const materialFill = {
    "granite-grey": "url(#graniteGrey)",
    "granite-black": "url(#graniteBlack)",
    "marble-white": "url(#marbleWhite)",
    "sandstone": "url(#sandstone)"
  }[material] || "#777";

  // Paths for shapes
  const body = (() => {
    switch (shape) {
      case "rounded":
        return <path d={`M 20 ${height} L 20 ${height * 0.35} Q ${width/2} ${height * 0.05} ${width-20} ${height * 0.35} L ${width-20} ${height} Z`} />;
      case "cross":
        const w = width, h = height;
        const arm = w * 0.25;
        const stem = w * 0.35;
        const top = h * 0.20;
        return <path d={`M ${w/2 - arm} ${top + h*0.15} L ${w/2 - arm} ${top} L ${w/2 + arm} ${top} L ${w/2 + arm} ${top + h*0.15} L ${w/2 + stem/2} ${top + h*0.15} L ${w/2 + stem/2} ${h} L ${w/2 - stem/2} ${h} L ${w/2 - stem/2} ${top + h*0.15} Z`} />;
      case "heart":
        return <path d={`M ${width/2} ${height*0.35} 
          C ${width*0.9} ${height*0.05}, ${width} ${height*0.35}, ${width/2} ${height*0.6}
          C 0 ${height*0.35}, ${width*0.1} ${height*0.05}, ${width/2} ${height*0.35} Z`} />;
      default: // rect
        return <rect x={20} y={height*0.15} width={width-40} height={height*0.85} rx={8} />;
    }
  })();

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto drop-shadow-md">
      <defs>
        {/* Simple procedural textures */}
        <pattern id="graniteGrey" patternUnits="userSpaceOnUse" width="8" height="8">
          <rect width="8" height="8" fill="#a7a7a7"/>
          <circle cx="2" cy="2" r="0.6" fill="#8e8e8e"/>
          <circle cx="6" cy="5" r="0.8" fill="#8b8b8b"/>
        </pattern>
        <pattern id="graniteBlack" patternUnits="userSpaceOnUse" width="8" height="8">
          <rect width="8" height="8" fill="#333"/>
          <circle cx="3" cy="3" r="0.7" fill="#222"/>
          <circle cx="6" cy="6" r="0.7" fill="#111"/>
        </pattern>
        <pattern id="marbleWhite" patternUnits="userSpaceOnUse" width="10" height="10">
          <rect width="10" height="10" fill="#f5f5f5"/>
          <path d="M0 5 Q5 3 10 5" stroke="#e2e2e2" strokeWidth="0.5" fill="none"/>
        </pattern>
        <pattern id="sandstone" patternUnits="userSpaceOnUse" width="12" height="12">
          <rect width="12" height="12" fill="#d6c3a5"/>
          <path d="M0 6 Q6 7 12 6" stroke="#c4b291" strokeWidth="0.6" fill="none"/>
        </pattern>
      </defs>

      <g fill={materialFill} stroke="#333" strokeWidth="2">
        {body}
        {/* Base plinth */}
        <rect x={width*0.1} y={height*0.92} width={width*0.8} height={height*0.06} fill="#555" opacity="0.9"/>
      </g>

      {/* Inscription */}
      <g textAnchor="middle" fill="#f7f7f7">
        <text x={width/2} y={height*0.38} style={{fontSize: Math.max(12, 18*sz.multiplier), letterSpacing: 1}} className="tracking-wide">
          {inscriptionTop || (isPet ? "BELOVED COMPANION" : "IN LOVING MEMORY")}
        </text>
        <text x={width/2} y={height*0.48} style={{fontSize: Math.max(18, 26*sz.multiplier), fontWeight: 700}}>
          {inscriptionName || (isPet ? "Coco" : "Full Name")}
        </text>
        <text x={width/2} y={height*0.56} style={{fontSize: Math.max(12, 16*sz.multiplier)}}>
          {inscriptionDates || (isPet ? "2012 – 2024" : "YYYY – YYYY")}
        </text>
      </g>
    </svg>
  );
}

// --- Components ------------------------------------------------------------
function SampleCard({ sample, onUse }) {
  return (
    <div className="group bg-white border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition">
      <div className="p-4 bg-gradient-to-br from-slate-50 to-white">
        <TombstoneSVG
          shape={sample.shape}
          material={sample.material}
          size={sample.size}
          inscriptionTop={sample.inscriptionTop}
          inscriptionName={sample.inscriptionName}
          inscriptionDates={sample.inscriptionDates}
          isPet={sample.shape === "heart"}
        />
      </div>
      <div className="p-4">
        <div className="font-medium text-slate-800 mb-2">{sample.title}</div>
        <button
          onClick={() => onUse(sample)}
          className="w-full rounded-xl bg-slate-900 text-white py-2.5 text-sm hover:bg-slate-800"
        >
          Use this design
        </button>
      </div>
    </div>
  );
}

function Gallery({ onUse }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl sm:text-2xl font-semibold text-slate-800">Traditional Tombstone Samples</h2>
      <p className="text-slate-600">Choose a starting point. You can fully edit any sample in the builder.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SAMPLES.map(s => (
          <SampleCard key={s.id} sample={s} onUse={onUse} />
        ))}
      </div>
    </section>
  );
}

function Toggle({ value, onChange, options }) {
  return (
    <div className="inline-flex rounded-xl border p-1 bg-white shadow-sm">
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-3 sm:px-4 py-1.5 text-sm rounded-lg transition ${
            value === opt.value ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function Builder() {
  const [mode, setMode] = useState("human");
  const [material, setMaterial] = useState("granite-grey");
  const [shape, setShape] = useState("rounded");
  const [size, setSize] = useState("m");
  const [inscriptionTop, setInscriptionTop] = useState("");
  const [inscriptionName, setInscriptionName] = useState("");
  const [inscriptionDates, setInscriptionDates] = useState("");
  const [selectedExtras, setSelectedExtras] = useState([]);
  const [gilding, setGilding] = useState(false);

  const price = useMemo(() => {
    return estimatePrice({ material, size, gilding, extras: selectedExtras });
  }, [material, size, gilding, selectedExtras]);

  function toggleExtra(id) {
    setSelectedExtras(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function loadSample(s) {
    setMaterial(s.material);
    setShape(s.shape);
    setSize(s.size);
    setInscriptionTop(s.inscriptionTop || "");
    setInscriptionName(s.inscriptionName || "");
    setInscriptionDates(s.inscriptionDates || "");
    setMode(s.shape === "heart" ? "pet" : "human");
  }

  return (
    <section className="mt-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-800">Create Your Own</h2>
        <Toggle
          value={mode}
          onChange={setMode}
          options={[{ value: "human", label: "Human" }, { value: "pet", label: "Pet" }]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
        {/* Left: Preview */}
        <div className="bg-white rounded-2xl border shadow-sm p-4">
          <div className="aspect-[4/5] w-full">
            <TombstoneSVG
              shape={shape}
              material={material}
              size={size}
              inscriptionTop={inscriptionTop}
              inscriptionName={inscriptionName}
              inscriptionDates={inscriptionDates}
              isPet={mode === "pet"}
            />
          </div>
          <div className="flex items-center justify-between mt-4">
            <div>
              <div className="text-slate-500 text-sm">Estimated price</div>
              <div className="text-2xl font-semibold">{currency(price)}</div>
            </div>
            <button className="rounded-xl bg-emerald-600 text-white px-4 py-2 hover:bg-emerald-500">
              Request a Quote
            </button>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="bg-white rounded-2xl border shadow-sm p-4 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Material</label>
            <div className="grid grid-cols-2 gap-2">
              {MATERIALS.map(m => (
                <button
                  key={m.id}
                  onClick={() => setMaterial(m.id)}
                  className={`rounded-xl border px-3 py-2 text-left ${material === m.id ? "border-slate-900" : "border-slate-200 hover:border-slate-300"}`}
                >
                  <div className="font-medium">{m.name}</div>
                  <div className="text-xs text-slate-500">Base {currency(m.base)}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Shape</label>
            <div className="flex flex-wrap gap-2">
              {SHAPES.map(s => (
                <button key={s.id} onClick={() => setShape(s.id)}
                  className={`rounded-xl px-3 py-2 border ${shape === s.id ? "border-slate-900" : "border-slate-200 hover:border-slate-300"}`}>{s.name}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Size</label>
            <div className="flex flex-wrap gap-2">
              {SIZES.map(s => (
                <button key={s.id} onClick={() => setSize(s.id)}
                  className={`rounded-xl px-3 py-2 border ${size === s.id ? "border-slate-900" : "border-slate-200 hover:border-slate-300"}`}>{s.name}</button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-3">
              <label className="block text-sm font-medium text-slate-700 mb-1">Top Line</label>
              <input value={inscriptionTop} onChange={e=>setInscriptionTop(e.target.value)} placeholder={mode === 'pet' ? 'BELOVED COMPANION' : 'IN LOVING MEMORY'} className="w-full rounded-xl border px-3 py-2"/>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
              <input value={inscriptionName} onChange={e=>setInscriptionName(e.target.value)} placeholder={mode === 'pet' ? 'Coco' : 'Full Name'} className="w-full rounded-xl border px-3 py-2"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Years</label>
              <input value={inscriptionDates} onChange={e=>setInscriptionDates(e.target.value)} placeholder={mode === 'pet' ? '2012 – 2024' : 'YYYY – YYYY'} className="w-full rounded-xl border px-3 py-2"/>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Extras</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EXTRAS.map(e => (
                <label key={e.id} className={`flex items-center gap-2 rounded-xl border px-3 py-2 cursor-pointer ${selectedExtras.includes(e.id) ? 'border-slate-900' : 'border-slate-200 hover:border-slate-300'}`}>
                  <input type="checkbox" checked={selectedExtras.includes(e.id)} onChange={()=>toggleExtra(e.id)} />
                  <span className="text-sm">{e.name}</span>
                  <span className="ml-auto text-xs text-slate-500">{currency(e.price)}</span>
                </label>
              ))}
            </div>
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={gilding} onChange={e=>setGilding(e.target.checked)} />
              Gold Leaf Lettering (adds {currency(180)})
            </label>
          </div>

          <div className="rounded-xl bg-slate-50 border p-3 text-sm text-slate-700">
            <p className="font-medium mb-1">What happens next?</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Submit your design for a no-obligation quote.</li>
              <li>We validate cemetery regulations and installation needs.</li>
              <li>Our stonemason prepares a final proof for approval.</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Inline gallery reference for quick-start */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Or start from a sample</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SAMPLES.map(s => (
            <div key={s.id} className="rounded-2xl border bg-white p-3">
              <div className="aspect-[4/5]">
                <TombstoneSVG {...s} isPet={s.shape === 'heart'} />
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="text-sm font-medium">{s.title}</div>
                <button onClick={()=>loadSample(s)} className="text-sm rounded-lg px-3 py-1.5 bg-slate-900 text-white">Use</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// --- Page Shell ------------------------------------------------------------
export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-white text-slate-900">
      <header className="sticky top-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-white/70 bg-white/90 border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white grid place-items-center font-bold">TM</div>
            <div>
              <div className="font-semibold">Tranquil Memorials</div>
              <div className="text-xs text-slate-500">Traditional Stones • Human & Pet</div>
            </div>
          </div>
          <nav className="hidden sm:flex items-center gap-6 text-sm">
            <a href="#gallery" className="hover:underline">Samples</a>
            <a href="#builder" className="hover:underline">Custom Builder</a>
            <a href="#process" className="hover:underline">Process</a>
          </nav>
          <button className="rounded-xl bg-slate-900 text-white px-4 py-2 text-sm">Contact</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold leading-tight">Honor a Life with a Timeless Stone</h1>
            <p className="mt-3 text-slate-600 max-w-prose">Browse traditional tombstone designs and create your own with our live preview builder. We serve both families and pet owners with care and craftsmanship.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#builder" className="rounded-xl bg-slate-900 text-white px-4 py-2">Start Your Design</a>
              <a href="#gallery" className="rounded-xl border px-4 py-2">View Samples</a>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-3 text-sm text-slate-700">
              <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Cemetery-compliant sizing</li>
              <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Premium granite & marble</li>
              <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Inscription proof provided</li>
              <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Human & pet memorials</li>
            </ul>
          </div>
          <div className="bg-white border rounded-2xl shadow-sm p-4">
            <TombstoneSVG shape="rounded" material="granite-black" size="m" inscriptionTop="IN LOVING MEMORY" inscriptionName="JANE DOE" inscriptionDates="1950 – 2024" />
          </div>
        </section>

        {/* Samples */}
        <div id="gallery" className="mt-10">
          <Gallery onUse={() => { /* on top, builder also has samples */ }} />
        </div>

        {/* Builder */}
        <div id="builder" className="mt-12">
          <Builder />
        </div>

        {/* Process / FAQ */}
        <section id="process" className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[{
            title: "1) Consultation",
            body: "Share your ideas or start from a sample. We advise on materials, lettering and cemetery rules.",
          },{
            title: "2) Proof & Approval",
            body: "We send a clear inscription proof and sign-off. Changes are welcome until it’s perfect.",
          },{
            title: "3) Craft & Install",
            body: "Our stonemasons craft your stone and install with care. We also offer upkeep services.",
          }].map((card, i) => (
            <div key={i} className="bg-white border rounded-2xl p-5 shadow-sm">
              <div className="text-lg font-semibold mb-1">{card.title}</div>
              <div className="text-slate-600 text-sm">{card.body}</div>
            </div>
          ))}
        </section>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t text-sm text-slate-600">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <div className="font-semibold text-slate-800">Tranquil Memorials</div>
              <p>Respectful, traditional monuments for families and pets.</p>
            </div>
            <div>
              <div className="font-semibold text-slate-800">Contact</div>
              <p>Perth, Western Australia</p>
              <p>Mon–Fri 9:00–17:00</p>
            </div>
            <div>
              <div className="font-semibold text-slate-800">Services</div>
              <ul className="list-disc list-inside">
                <li>Headstones & Bases</li>
                <li>Kerbing & Ledgers</li>
                <li>Photo & Gold Leaf</li>
                <li>Maintenance & Cleaning</li>
              </ul>
            </div>
          </div>
          <div className="mt-6">© {new Date().getFullYear()} Tranquil Memorials</div>
        </footer>
      </main>
    </div>
  );
}
