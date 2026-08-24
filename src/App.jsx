import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Menu, X, ShoppingBag, ChevronLeft, Search, Plus, Minus,
  Check, Lock, TrendingUp, Trash2, MessageCircle, Home as HomeIcon,
  ClipboardList, ShieldCheck, Circle, CheckCircle2, Truck, PackageCheck,
  BadgeCheck, ImageOff, Send, CreditCard
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  DESIGN TOKENS — Regal Editorial, dark (from latest Stitch export)  */
/*  bg #2D1B36 · deep panels #1F1225 · buttons/tags plum #5E4363       */
/*  inverted light CTA #FBF0FE · muted text #EADFEC                    */
/* ------------------------------------------------------------------ */
const C = {
  bg: "#2D1B36",        // primary-container — main app background
  deep: "#1F1225",      // royal-ink — header, nav, deep panels
  panel: "#3A2647",     // elevated card / form panel on top of bg
  imgBase: "#2A1C39",   // tertiary-container — image placeholder base
  bright: "#FBF0FE",    // inverted light surface (hero CTA, high-emphasis text)
  text: "#FFF7FE",      // surface-bright — primary text on dark
  onBright: "#2D1B36",  // text color when sitting on the bright surface
  muted: "#EADFEC",     // surface-variant — secondary text
  accent: "#5E4363",    // plum-accent — primary buttons, tags, active states
  accentLight: "#E9E2EF", // lavender-haze — hover / badge-on-light text
  outline: "rgba(234,223,236,0.18)",
};

const FONTS_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');
.ank-root{font-family:'Montserrat',sans-serif;background:${C.bg};color:${C.text};}
.ank-display{font-family:'Playfair Display',serif;}
.ank-label{font-family:'Montserrat',sans-serif;letter-spacing:.14em;text-transform:uppercase;font-weight:600;}
.ank-scrollbar-none::-webkit-scrollbar{display:none;}
.ank-scrollbar-none{-ms-overflow-style:none;scrollbar-width:none;}
.ank-fade{animation:ankFade .35s ease both;}
@keyframes ankFade{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
`;

/* ------------------------------------------------------------------ */
/*  SAMPLE CATALOGUE                                                   */
/* ------------------------------------------------------------------ */
const CATEGORIES = ["Dresses", "Two-Piece Sets", "Gowns", "Native Wear", "Ready-to-Wear", "Custom Orders"];

function ProductVisual({ image, id, className }) {
  const productImage = image || PRODUCT_IMAGES[id];
  if (productImage) return <img src={productImage} alt="" className={`${className} object-cover`} />;
  return null;
}

function seedProducts() {
  const items = [
    ["Adire Bloom Maxi Dress", "Dresses", 45000, "A vibrant handcrafted Ankara maxi dress designed for weddings, celebrations and elevated everyday wear."],
    ["Ilé-Ọba Wrap Dress", "Dresses", 38500, "A fitted wrap dress with a flattering silhouette, cut from double-sided Ankara cotton."],
    ["Sunburst Midi Dress", "Dresses", 32000, "Knee-length midi dress with statement puff sleeves, perfect for garden parties."],
    ["Kente Trim Two-Piece", "Two-Piece Sets", 52000, "Cropped top and matching wide-leg trousers finished with a hand-sewn Kente trim."],
    ["Adaeze Ankara Co-ord", "Two-Piece Sets", 47500, "Off-shoulder top and pencil skirt set for the confident, contemporary woman."],
    ["Corset Set Deluxe", "Two-Piece Sets", 55000, "Structured corset top with a flowing matching skirt — bold and editorial."],
    ["Oríkì Ball Gown", "Gowns", 95000, "Full-skirted ball gown with boning and a dramatic train, built for the aisle or the red carpet."],
    ["Empress Ankara Gown", "Gowns", 78000, "A regal floor-length gown with an empire waist and gold-thread embroidery."],
    ["Golden Hour Evening Gown", "Gowns", 82500, "Mermaid-cut evening gown with a sweetheart neckline and hand-beaded bodice."],
    ["Agbada Grand Set", "Native Wear", 68000, "Traditional flowing agbada with matching cap, tailored for grand occasions."],
    ["Danshiki Classic", "Native Wear", 29500, "Classic embroidered danshiki with drawstring trousers, breathable cotton."],
    ["Iro & Buba Heritage Set", "Native Wear", 61000, "Complete iro and buba set with gele, woven from premium Ankara wax print."],
    ["Everyday Ankara Shirt", "Ready-to-Wear", 21000, "Relaxed-fit short-sleeve shirt for effortless everyday styling."],
    ["Weekend Wrap Skirt", "Ready-to-Wear", 18500, "High-waisted wrap skirt that pairs with almost anything in your closet."],
    ["Ankara Headwrap Duo", "Ready-to-Wear", 9500, "Set of two pre-styled headwraps in coordinating prints."],
    ["Bespoke Wedding Ensemble", "Custom Orders", 120000, "Fully custom bridal or aso-ebi ensemble — fabric, cut and embellishment to your spec."],
  ];
  return items.map(([name, category, price, description], i) => ({
    id: `AK-${(i + 1).toString().padStart(3, "0")}`,
    name, category, price, description,
    sizes: category === "Native Wear" && name.includes("Agbada") ? ["M", "L", "XL", "XXL"] : ["S", "M", "L", "XL"],
    colors: ["As Pictured", "Custom Colourway"],
    image: PRODUCT_IMAGES[`AK-${(i + 1).toString().padStart(3, "0")}`] || null,
    inStock: i !== 13,
    featured: [5, 8, 9, 10, 11].includes(i),
    newArrival: [1, 4].includes(i),
    createdAt: Date.now() - i * 86400000,
  }));
}
const PRODUCT_IMAGES = {
  "AK-006": "/products/AK-006.jpg", // Corset Set Deluxe
  "AK-007": "/products/7.png", // Oriki Ball Gown
  "AK-009": "/products/9.png", // Golden Hour Evening Gown
  "AK-010": "/products/10.png", // Agbada Grand Set
  "AK-011": "/products/8.png", // Danshiki Classic
  "AK-012": "/products/AK-012.jpg", // Iro & Buba Heritage Set
};

const money = (n) => `₦${Number(n).toLocaleString("en-NG")}`;
const genOrderCode = () => "ORD-" + Math.random().toString(36).slice(2, 6).toUpperCase() + Date.now().toString().slice(-4);
const genId = () => Math.random().toString(36).slice(2, 10);
const STATUSES = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered"];
const STATUS_ICON = { Pending: Circle, Confirmed: CheckCircle2, Packed: PackageCheck, Shipped: Truck, Delivered: BadgeCheck };
const DELIVERY_FEE = 3500;

const VENDOR_WHATSAPP = "2348000000000"; // demo number — vendor updates this in Admin
const ADMIN_PASSCODE = "aurora2026";

/* ------------------------------------------------------------------ */
/*  STORAGE HELPERS                                                     */
/*  Demo persistence via localStorage (per-browser, no backend).       */
/*  Swap these two functions for real fetch() calls to Express +       */
/*  Supabase (and the chat for websockets/Socket.io) once wired up —   */
/*  everything else in this file stays the same.                       */
/* ------------------------------------------------------------------ */
async function loadShared(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
async function saveShared(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function getCustomerId() {
  let id = localStorage.getItem("aurora:customerId");
  if (!id) { id = genId(); localStorage.setItem("aurora:customerId", id); }
  return id;
}

/* ------------------------------------------------------------------ */
/*  SMALL UI PRIMITIVES                                                */
/* ------------------------------------------------------------------ */
function Btn({ children, onClick, variant = "solid", className = "", type = "button", disabled }) {
  const base = "ank-label text-[11px] px-6 py-3.5 inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
  const styles = {
    solid: { background: C.accent, color: "#FFFFFF" },
    invert: { background: C.bright, color: C.onBright },
    outline: { background: "transparent", color: C.text, border: `1px solid ${C.text}66` },
    ghost: { background: C.panel, color: C.text },
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${className}`} style={styles[variant]}>
      {children}
    </button>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="block mb-4">
      <span className="ank-label text-[10px] block mb-2" style={{ color: `${C.muted}CC` }}>{label}</span>
      <input
        {...props}
        className="w-full bg-transparent border-0 border-b py-2 outline-none text-[15px]"
        style={{ borderColor: C.outline, color: C.text }}
      />
    </label>
  );
}

function TopBar({ onMenu, cartCount, onCart }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-5 py-4 border-b"
      style={{ background: `${C.bg}F2`, borderColor: C.outline, backdropFilter: "blur(8px)" }}>
      <button onClick={onMenu} aria-label="Menu" style={{ color: C.text }}><Menu size={20} /></button>
      <div className="ank-display text-lg tracking-[0.2em]" style={{ color: C.text }}>AURORA</div>
      <button onClick={onCart} className="relative" aria-label="Cart" style={{ color: C.text }}>
        <ShoppingBag size={20} />
        {cartCount > 0 && (
          <span className="absolute -top-2 -right-2 text-[10px] w-4 h-4 flex items-center justify-center"
            style={{ background: C.accent, color: "#FFF" }}>{cartCount}</span>
        )}
      </button>
    </header>
  );
}

function Drawer({ open, onClose, go }) {
  if (!open) return null;
  const links = [
    ["home", "The Showroom"],
    ["shop", "Shop Collection"],
    ["chat", "Chat with Us"],
    ["track", "Track Order"],
    ["admin", "Vendor Admin"],
  ];
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="absolute left-0 top-0 h-full w-4/5 max-w-xs p-6 flex flex-col gap-8" style={{ background: C.deep }}>
        <div className="flex items-center justify-between">
          <span className="ank-display text-xl" style={{ color: C.text }}>AURORA</span>
          <button onClick={onClose} style={{ color: C.text }}><X size={20} /></button>
        </div>
        <nav className="flex flex-col gap-6 mt-4">
          {links.map(([key, label]) => (
            <button key={key} onClick={() => { go(key); onClose(); }}
              className="text-left ank-display text-xl border-b pb-2" style={{ borderColor: C.outline, color: C.text }}>
              {label}
            </button>
          ))}
        </nav>
        <p className="text-xs mt-auto" style={{ color: `${C.muted}99` }}>
          Ankara storefront demo — link-in-bio commerce for Nigerian fashion vendors.
        </p>
      </div>
    </div>
  );
}

function BottomNav({ view, go, cartCount, unreadChat }) {
  const items = [
    ["home", HomeIcon, "Home"],
    ["shop", Search, "Shop"],
    ["cart", ShoppingBag, "Cart"],
    ["chat", MessageCircle, "Chat"],
    ["track", ClipboardList, "Track"],
  ];
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-around items-center py-3 border-t md:hidden"
      style={{ background: `${C.deep}F2`, borderColor: C.outline, backdropFilter: "blur(8px)" }}>
      {items.map(([key, Icon, label]) => {
        const active = view === key;
        return (
          <button key={key} onClick={() => go(key)} className="flex flex-col items-center gap-1 relative px-2.5"
            style={{ color: active ? C.text : `${C.muted}80` }}>
            <Icon size={19} strokeWidth={active ? 2.4 : 1.8} />
            <span className="ank-label text-[8.5px]">{label}</span>
            {key === "cart" && cartCount > 0 && (
              <span className="absolute -top-0.5 right-0 text-[9px] w-3.5 h-3.5 flex items-center justify-center"
                style={{ background: C.accent, color: "#FFF" }}>{cartCount}</span>
            )}
            {key === "chat" && unreadChat && (
              <span className="absolute top-0 right-0.5 w-2 h-2" style={{ background: C.accent }} />
            )}
          </button>
        );
      })}
    </nav>
  );
}

function Badge({ children, tone = "accent" }) {
  const bg = tone === "accent" ? C.accent : tone === "light" ? C.bright : `${C.deep}CC`;
  const fg = tone === "light" ? C.onBright : "#FFFFFF";
  const border = tone === "outline" ? `1px solid ${C.accent}` : "none";
  return (
    <span className="ank-label text-[9px] px-2.5 py-1 inline-block" style={{ background: bg, color: fg, border }}>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  PRODUCT CARD                                                        */
/*  Mirrors the "Fabric Gallery" card: full-bleed swatch, bottom        */
/*  gradient overlay, eyebrow + name overlaid, tag top-left.            */
/* ------------------------------------------------------------------ */
function ProductCard({ p, onOpen }) {
  return (
    <button onClick={() => onOpen(p)} className="text-left ank-fade group block w-full">
      <div className="aspect-[4/5] overflow-hidden relative" style={{ background: C.imgBase }}>
        <ProductVisual image={p.image} id={p.id} className="w-full h-full transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.75) 0%, rgba(0,0,0,0) 45%)" }} />
        {!p.inStock && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: `${C.deep}AA` }}>
            <span className="ank-label text-[10px] text-white">Out of Stock</span>
          </div>
        )}
        {p.newArrival && p.inStock && (
          <div className="absolute top-2 left-2"><Badge tone="outline">New</Badge></div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <p className="ank-label text-[8.5px] mb-1" style={{ color: `${C.muted}CC` }}>{p.category}</p>
          <h3 className="ank-display text-[14px] leading-tight text-white">{p.name}</h3>
          <p className="ank-label text-[10.5px] mt-1" style={{ color: C.accentLight }}>{money(p.price)}</p>
        </div>
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN APP                                                            */
/* ------------------------------------------------------------------ */
export default function App() {
  const [ready, setReady] = useState(false);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [chats, setChats] = useState({});
  const [view, setView] = useState("home");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [lastOrder, setLastOrder] = useState(null);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [passInput, setPassInput] = useState("");
  const [adminTab, setAdminTab] = useState("orders");
  const [toast, setToast] = useState(null);
  const customerId = useRef(null);

  useEffect(() => {
    customerId.current = getCustomerId();
    (async () => {
      const p = await loadShared("aurora:products", null);
      const o = await loadShared("aurora:orders", []);
      const c = await loadShared("aurora:chats", {});
      if (p && p.length) {
        // Preserve any vendor-provided image URL, while restoring bundled product
        // photos for catalogue data saved before those paths were added.
        setProducts(p.map((product) => ({
          ...product,
          image: product.image || PRODUCT_IMAGES[product.id] || null,
        })));
      }
      else { const seeded = seedProducts(); setProducts(seeded); saveShared("aurora:products", seeded); }
      setOrders(o);
      setChats(c);
      setReady(true);
    })();
  }, []);

  useEffect(() => { if (ready) saveShared("aurora:products", products); }, [products, ready]);
  useEffect(() => { if (ready) saveShared("aurora:orders", orders); }, [orders, ready]);
  useEffect(() => { if (ready) saveShared("aurora:chats", chats); }, [chats, ready]);

  const flashToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }, []);

  const go = (v) => { setView(v); window.scrollTo({ top: 0, behavior: "instant" }); };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.qty * i.price, 0);

  const addToCart = (product, size, color, qty) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id && i.size === size && i.color === color);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, image: product.image, size, color, qty }];
    });
    flashToast(`Added ${product.name} to cart`);
  };

  const updateQty = (idx, delta) => {
    setCart((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], qty: Math.max(1, next[idx].qty + delta) };
      return next;
    });
  };
  const removeFromCart = (idx) => setCart((prev) => prev.filter((_, i) => i !== idx));

  const placeOrder = (customer) => {
    const code = genOrderCode();
    const order = { code, ...customer, items: cart, total: cartTotal + DELIVERY_FEE, status: "Pending", createdAt: Date.now() };
    setOrders((prev) => [order, ...prev]);
    setLastOrder(order);
    setCart([]);
    go("confirmation");
  };

  const sendChatMessage = (text, name) => {
    const id = customerId.current;
    setChats((prev) => {
      const existing = prev[id] || { name: name || "Guest", messages: [] };
      return {
        ...prev,
        [id]: { ...existing, name: name || existing.name, messages: [...existing.messages, { id: genId(), from: "customer", text, ts: Date.now() }] },
      };
    });
  };
  const sendVendorReply = (custId, text) => {
    setChats((prev) => {
      const existing = prev[custId] || { name: "Guest", messages: [] };
      return { ...prev, [custId]: { ...existing, messages: [...existing.messages, { id: genId(), from: "vendor", text, ts: Date.now() }] } };
    });
  };

  const myChat = chats[customerId.current];
  const unreadChat = myChat && myChat.messages.length && myChat.messages[myChat.messages.length - 1].from === "vendor" && !myChat.readByCustomer;

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: C.bg }}>
        <style>{FONTS_CSS}</style>
        <span className="ank-display text-2xl tracking-widest" style={{ color: C.text }}>AURORA</span>
      </div>
    );
  }

  return (
    <div className="ank-root min-h-screen relative" style={{ background: C.bg }}>
      <style>{FONTS_CSS}</style>
      {view !== "admin" && <TopBar onMenu={() => setDrawerOpen(true)} cartCount={cartCount} onCart={() => go("cart")} />}
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} go={go} />

      <main className={view !== "admin" ? "pt-16 pb-24" : ""}>
        {view === "home" && <HomeView products={products} go={go} setCategoryFilter={setCategoryFilter} openProduct={(p) => { setActiveProduct(p); go("product"); }} />}
        {view === "shop" && (
          <ShopView products={products} categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter}
            openProduct={(p) => { setActiveProduct(p); go("product"); }} />
        )}
        {view === "product" && activeProduct && (
          <ProductView product={products.find((p) => p.id === activeProduct.id) || activeProduct} onBack={() => go("shop")}
            onAdd={addToCart} vendorWhatsapp={VENDOR_WHATSAPP} />
        )}
        {view === "cart" && (
          <CartView cart={cart} total={cartTotal} updateQty={updateQty} removeFromCart={removeFromCart}
            onCheckout={() => go("checkout")} onShop={() => go("shop")} />
        )}
        {view === "checkout" && <CheckoutView cart={cart} total={cartTotal} onPlace={placeOrder} onBack={() => go("cart")} />}
        {view === "confirmation" && lastOrder && (
          <ConfirmationView order={lastOrder} onTrack={() => go("track")} onHome={() => go("home")} whatsapp={VENDOR_WHATSAPP} />
        )}
        {view === "track" && <TrackView orders={orders} />}
        {view === "chat" && (
          <ChatView chat={myChat} onSend={sendChatMessage} onOpen={() => setChats((prev) => (prev[customerId.current] ? { ...prev, [customerId.current]: { ...prev[customerId.current], readByCustomer: true } } : prev))} />
        )}
        {view === "admin" && (
          <AdminView
            authed={adminAuthed} passInput={passInput} setPassInput={setPassInput}
            onLogin={() => { if (passInput === ADMIN_PASSCODE) { setAdminAuthed(true); flashToast("Welcome back"); } else flashToast("Incorrect passcode"); }}
            onExit={() => go("home")}
            products={products} setProducts={setProducts}
            orders={orders} setOrders={setOrders}
            chats={chats} onVendorReply={sendVendorReply}
            tab={adminTab} setTab={setAdminTab}
            flashToast={flashToast}
          />
        )}
      </main>

      {view !== "admin" && <BottomNav view={view} go={go} cartCount={cartCount} unreadChat={unreadChat} />}

      {toast && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-50 ank-label text-[11px] px-5 py-3 ank-fade"
          style={{ background: C.accent, color: "#FFFFFF" }}>
          {toast}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  HOME VIEW                                                           */
/* ------------------------------------------------------------------ */
function HomeView({ products, go, setCategoryFilter, openProduct }) {
  const featured = products.filter((p) => p.featured);
  const newArrivals = products.filter((p) => p.newArrival);
  return (
    <div>
      <section className="relative h-[70vh] flex flex-col justify-end p-6 overflow-hidden" style={{ background: C.imgBase }}>
        <img src="/products/AK-012.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-90" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${C.bg}F2, ${C.bg}66 55%, transparent)` }} />
        <div className="relative z-10 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 border mb-5" style={{ borderColor: `${C.text}33`, background: "#FFFFFF14" }}>
            <span className="w-1.5 h-1.5" style={{ background: C.accentLight }} />
            <span className="ank-label text-[10px]" style={{ color: C.text }}>New Drop: Harmattan Collection</span>
          </div>
          <h1 className="ank-display text-4xl leading-[1.05] mb-4" style={{ color: C.text }}>WEAR YOUR<br />STORY.</h1>
          <p className="text-sm mb-7 max-w-xs" style={{ color: `${C.muted}E6` }}>Contemporary Ankara fashion, cut and stitched for every entrance worth making.</p>
          <div className="flex flex-col gap-3 max-w-[220px]">
            <Btn variant="invert" onClick={() => go("shop")}>Shop Collection</Btn>
            <Btn variant="outline" onClick={() => { setCategoryFilter("Custom Orders"); go("shop"); }}>Custom Design</Btn>
          </div>
        </div>
      </section>

      <Section title="Categories" eyebrow="Browse">
        <div className="flex gap-3 overflow-x-auto ank-scrollbar-none px-6 pb-1">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => { setCategoryFilter(c); go("shop"); }}
              className="shrink-0 px-5 py-3 ank-label text-[10px]" style={{ background: C.panel, color: C.text }}>
              {c}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Featured Pieces" eyebrow="Curated"><ProductGrid products={featured} onOpen={openProduct} /></Section>
      <Section title="New Arrivals" eyebrow="Just In"><ProductGrid products={newArrivals} onOpen={openProduct} /></Section>

      <div className="text-center pb-10">
        <Btn variant="outline" onClick={() => go("shop")}>View Full Collection</Btn>
      </div>
    </div>
  );
}

function Section({ title, eyebrow, children }) {
  return (
    <section className="py-10">
      <div className="text-center mb-6 px-6">
        <span className="ank-label text-[10px]" style={{ color: C.accentLight }}>{eyebrow}</span>
        <h2 className="ank-display text-2xl mt-1" style={{ color: C.text }}>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ProductGrid({ products, onOpen }) {
  const productsWithImages = products.filter((p) => p.image || PRODUCT_IMAGES[p.id]);
  if (!productsWithImages.length) return <p className="text-center text-sm px-6" style={{ color: C.muted }}>No product photos in this collection yet.</p>;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 px-6">
      {productsWithImages.map((p) => <ProductCard key={p.id} p={p} onOpen={onOpen} />)}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SHOP VIEW                                                           */
/* ------------------------------------------------------------------ */
function ShopView({ products, categoryFilter, setCategoryFilter, openProduct }) {
  const filtered = categoryFilter === "All" ? products : products.filter((p) => p.category === categoryFilter);
  return (
    <div className="pt-6">
      <div className="px-6 mb-6">
        <span className="ank-label text-[10px]" style={{ color: C.accentLight }}>Fall / Winter 26</span>
        <h1 className="ank-display text-3xl mt-1" style={{ color: C.text }}>The Collection</h1>
        <p className="text-sm mt-2" style={{ color: C.muted }}>Hand-selected Ankara pieces, woven from heritage and modern minimalism.</p>
      </div>
      <div className="flex gap-2 overflow-x-auto ank-scrollbar-none px-6 pb-5">
        {["All", ...CATEGORIES].map((c) => (
          <button key={c} onClick={() => setCategoryFilter(c)}
            className="shrink-0 px-4 py-2 ank-label text-[10px]"
            style={{ background: categoryFilter === c ? C.accent : C.panel, color: categoryFilter === c ? "#FFF" : C.text }}>
            {c}
          </button>
        ))}
      </div>
      <ProductGrid products={filtered} onOpen={openProduct} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PRODUCT DETAIL VIEW                                                 */
/* ------------------------------------------------------------------ */
function ProductView({ product, onBack, onAdd, vendorWhatsapp }) {
  const [size, setSize] = useState(product.sizes[1] || product.sizes[0]);
  const [color, setColor] = useState(product.colors[0]);
  const [qty, setQty] = useState(1);

  useEffect(() => { setSize(product.sizes[1] || product.sizes[0]); setColor(product.colors[0]); setQty(1); }, [product.id]);

  const waMessage = encodeURIComponent(
    `Hi Aurora! I'd like to order:\n${product.name} (${money(product.price)})\nSize: ${size} | Colour: ${color} | Qty: ${qty}`
  );

  return (
    <div>
      <button onClick={onBack} className="fixed top-4 left-4 z-50 w-9 h-9 flex items-center justify-center"
        style={{ background: `${C.deep}E6`, color: C.text }}>
        <ChevronLeft size={18} />
      </button>
      <div className="aspect-square relative" style={{ background: C.imgBase }}>
        <ProductVisual image={product.image} id={product.id} className="w-full h-full" />
      </div>
      <div className="p-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="ank-label text-[10px]" style={{ color: C.accentLight }}>{product.category}</span>
          {product.newArrival && <Badge>New</Badge>}
        </div>
        <h1 className="ank-display text-2xl mb-1" style={{ color: C.text }}>{product.name}</h1>
        <p className="ank-label text-sm mb-5" style={{ color: C.text }}>{money(product.price)}</p>
        <p className="text-sm leading-relaxed mb-6" style={{ color: C.muted }}>{product.description}</p>

        {!product.inStock ? (
          <div className="py-3 px-4 mb-4 ank-label text-[11px]" style={{ background: C.panel, color: C.muted }}>
            Currently out of stock — check back soon.
          </div>
        ) : (
          <>
            <div className="mb-5">
              <span className="ank-label text-[10px] block mb-2" style={{ color: C.muted }}>Size</span>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((s) => (
                  <button key={s} onClick={() => setSize(s)} className="w-11 h-11 ank-label text-[11px]"
                    style={{ border: `1px solid ${C.text}55`, background: size === s ? C.accent : "transparent", color: size === s ? "#FFF" : C.text }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-6">
              <span className="ank-label text-[10px] block mb-2" style={{ color: C.muted }}>Colourway</span>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((cOpt) => (
                  <button key={cOpt} onClick={() => setColor(cOpt)} className="px-4 py-2 ank-label text-[10px]"
                    style={{ border: `1px solid ${C.text}55`, background: color === cOpt ? C.accent : "transparent", color: color === cOpt ? "#FFF" : C.text }}>
                    {cOpt}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-4 mb-7">
              <span className="ank-label text-[10px]" style={{ color: C.muted }}>Qty</span>
              <div className="flex items-center gap-4" style={{ color: C.text }}>
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus size={16} /></button>
                <span className="w-5 text-center">{qty}</span>
                <button onClick={() => setQty((q) => q + 1)}><Plus size={16} /></button>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Btn onClick={() => onAdd(product, size, color, qty)}><ShoppingBag size={14} /> Add to Cart</Btn>
              <a href={`https://wa.me/${vendorWhatsapp}?text=${waMessage}`} target="_blank" rel="noreferrer">
                <Btn variant="outline" className="w-full"><MessageCircle size={14} /> Order on WhatsApp</Btn>
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  CART VIEW                                                           */
/* ------------------------------------------------------------------ */
function CartView({ cart, total, updateQty, removeFromCart, onCheckout, onShop }) {
  if (!cart.length) {
    return (
      <div className="pt-16 px-6 text-center flex flex-col items-center gap-5">
        <ShoppingBag size={28} style={{ color: C.muted }} />
        <p className="text-sm" style={{ color: C.muted }}>Your bag is empty.</p>
        <Btn onClick={onShop}>Browse Collection</Btn>
      </div>
    );
  }
  return (
    <div className="pt-6 px-6">
      <h1 className="ank-display text-2xl mb-6" style={{ color: C.text }}>Your Bag</h1>
      <div className="flex flex-col gap-5 mb-8">
        {cart.map((item, idx) => (
          <div key={idx} className="flex gap-4 pb-5 border-b" style={{ borderColor: C.outline }}>
            <div className="w-20 h-24 shrink-0" style={{ background: C.imgBase }}><ProductVisual image={item.image} id={item.productId} className="w-full h-full" /></div>
            <div className="flex-1">
              <h3 className="ank-display text-[15px]" style={{ color: C.text }}>{item.name}</h3>
              <p className="text-xs mt-1" style={{ color: C.muted }}>Size {item.size} · {item.color}</p>
              <p className="ank-label text-[11px] mt-1" style={{ color: C.accentLight }}>{money(item.price)}</p>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-3" style={{ color: C.text }}>
                  <button onClick={() => updateQty(idx, -1)}><Minus size={14} /></button>
                  <span className="text-sm w-4 text-center">{item.qty}</span>
                  <button onClick={() => updateQty(idx, 1)}><Plus size={14} /></button>
                </div>
                <button onClick={() => removeFromCart(idx)} style={{ color: C.muted }}><Trash2 size={15} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mb-6">
        <span className="ank-label text-[11px]" style={{ color: C.text }}>Subtotal</span>
        <span className="ank-display text-xl" style={{ color: C.text }}>{money(total)}</span>
      </div>
      <Btn className="w-full" onClick={onCheckout}>Proceed to Checkout</Btn>
      <p className="text-xs text-center mt-3" style={{ color: C.muted }}>Delivery fees confirmed at checkout.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  CHECKOUT VIEW                                                       */
/*  Full-dark "Secure Checkout" layout mirrored from the uploaded      */
/*  reference: centred wordmark, hairline divider, Playfair headline,  */
/*  bottom-border labeled fields, plum-accent CTA with lock icon +     */
/*  total inline, Encrypted & Secure caption, Order Summary breakdown. */
/*  Card fields are a visual placeholder — see disclaimer below.        */
/* ------------------------------------------------------------------ */
function CheckoutView({ cart, total, onPlace, onBack }) {
  const [form, setForm] = useState({ name: "", phone: "", location: "", notes: "" });
  const [method, setMethod] = useState("card");
  const [card, setCard] = useState({ name: "", number: "", expiry: "", cvv: "" });

  const detailsValid = form.name.trim() && form.phone.trim() && form.location.trim();
  const cardValid = method !== "card" || (card.name.trim() && card.number.trim() && card.expiry.trim() && card.cvv.trim());
  const valid = detailsValid && cardValid;
  const grandTotal = total + DELIVERY_FEE;

  return (
    <div className="pb-10" style={{ background: C.deep, minHeight: "100vh" }}>
      <div className="text-center pt-6 pb-4 border-b" style={{ borderColor: C.outline }}>
        <span className="ank-display text-lg tracking-[0.2em]" style={{ color: C.text }}>AURORA</span>
      </div>

      <div className="px-6 pt-8">
        <button onClick={onBack} className="flex items-center gap-1 mb-5 ank-label text-[10px]" style={{ color: C.muted }}>
          <ChevronLeft size={14} /> Back to Bag
        </button>
        <h1 className="ank-display text-2xl mb-8" style={{ color: C.text }}>Secure Checkout</h1>

        <h2 className="ank-label text-[10px] mb-4" style={{ color: `${C.muted}CC` }}>Delivery Details</h2>
        <Field label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
        <Field label="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="080..." />
        <Field label="Delivery Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City / area" />
        <label className="block mb-8">
          <span className="ank-label text-[10px] block mb-2" style={{ color: `${C.muted}CC` }}>Order Notes (optional)</span>
          <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full bg-transparent border-0 border-b py-2 outline-none text-[15px] resize-none"
            style={{ borderColor: C.outline, color: C.text }} placeholder="Alterations, gift note, etc." />
        </label>

        <h2 className="ank-label text-[10px] mb-4" style={{ color: `${C.muted}CC` }}>Payment Method</h2>
        <div className="flex gap-2 mb-6">
          {[["card", "Pay by Card"], ["whatsapp", "Pay via WhatsApp"]].map(([key, label]) => (
            <button key={key} onClick={() => setMethod(key)} className="flex-1 py-3 ank-label text-[10px] flex items-center justify-center gap-1.5"
              style={{ background: method === key ? C.accent : C.panel, color: method === key ? "#FFF" : C.text }}>
              {key === "card" ? <CreditCard size={13} /> : <MessageCircle size={13} />} {label}
            </button>
          ))}
        </div>

        {method === "card" && (
          <div className="mb-2">
            <Field label="Cardholder Name" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} placeholder="Name on card" />
            <Field label="Card Number" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} placeholder="0000 0000 0000 0000" />
            <div className="flex gap-4">
              <div className="flex-1"><Field label="Expiry Date" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} placeholder="MM/YY" /></div>
              <div className="flex-1"><Field label="CVV" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} placeholder="123" /></div>
            </div>
            <p className="text-[11px] mt-1 leading-relaxed" style={{ color: `${C.muted}99` }}>
              Demo field — no charge is made. Production should route through a hosted gateway like Paystack rather than collecting card numbers directly.
            </p>
          </div>
        )}
        {method === "whatsapp" && (
          <div className="mb-2 p-5 flex items-start gap-3" style={{ background: C.panel }}>
            <MessageCircle size={16} className="mt-0.5 shrink-0" style={{ color: C.text }} />
            <p className="text-sm" style={{ color: C.muted }}>
              You'll place the order now, then be sent to WhatsApp to confirm payment and delivery directly with the vendor.
            </p>
          </div>
        )}

        <Btn className="w-full mt-8" disabled={!valid} onClick={() => onPlace({ ...form, paymentMethod: method })}>
          <Lock size={13} /> Complete Order — {money(grandTotal)}
        </Btn>
        <p className="flex items-center justify-center gap-1.5 text-[11px] mt-3" style={{ color: `${C.muted}CC` }}>
          <ShieldCheck size={13} /> Encrypted & Secure
        </p>

        <h2 className="ank-display text-xl mt-10 mb-4" style={{ color: C.text }}>Order Summary</h2>
        {cart.map((item, i) => (
          <div key={i} className="flex gap-4 items-start pb-4 mb-4 border-b" style={{ borderColor: C.outline }}>
            <div className="w-14 h-[72px] shrink-0" style={{ background: C.imgBase }}><ProductVisual image={item.image} id={item.productId} className="w-full h-full" /></div>
            <div className="flex-1">
              <p className="ank-display text-[15px] leading-tight" style={{ color: C.text }}>{item.name}</p>
              <p className="text-xs mt-1" style={{ color: C.muted }}>Size {item.size} · Qty {item.qty}</p>
              <p className="ank-label text-[11px] mt-1" style={{ color: C.accentLight }}>{money(item.price)}</p>
            </div>
          </div>
        ))}
        <div className="flex justify-between text-sm py-1.5" style={{ color: C.muted }}><span>Subtotal</span><span>{money(total)}</span></div>
        <div className="flex justify-between text-sm py-1.5 mb-3" style={{ color: C.muted }}><span>Delivery</span><span>{money(DELIVERY_FEE)}</span></div>
        <div className="flex justify-between ank-display text-lg pt-3 border-t" style={{ borderColor: C.outline, color: C.text }}>
          <span>Total</span><span>{money(grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  CONFIRMATION VIEW                                                    */
/* ------------------------------------------------------------------ */
function ConfirmationView({ order, onTrack, onHome, whatsapp }) {
  const waMessage = encodeURIComponent(`Hi Aurora! I just placed order ${order.code} (${money(order.total)}). Confirming here to arrange payment & delivery.`);
  return (
    <div className="pt-16 px-6 text-center flex flex-col items-center gap-5 pb-10">
      <div className="w-14 h-14 flex items-center justify-center" style={{ background: C.accent }}>
        <Check size={26} color="#FFF" />
      </div>
      <h1 className="ank-display text-2xl" style={{ color: C.text }}>Order Placed</h1>
      <p className="text-sm max-w-xs" style={{ color: C.muted }}>
        Your order <span style={{ color: C.text, fontWeight: 600 }}>{order.code}</span> has been received. Save this code to track your order any time.
      </p>
      <div className="flex flex-col gap-3 w-full max-w-xs mt-2">
        <a href={`https://wa.me/${whatsapp}?text=${waMessage}`} target="_blank" rel="noreferrer">
          <Btn className="w-full"><MessageCircle size={14} /> Continue on WhatsApp</Btn>
        </a>
        <Btn variant="outline" className="w-full" onClick={onTrack}>Track This Order</Btn>
        <Btn variant="ghost" className="w-full" onClick={onHome}>Back to Showroom</Btn>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  TRACK ORDER VIEW                                                     */
/* ------------------------------------------------------------------ */
function TrackView({ orders }) {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  const search = () => {
    const found = orders.find((o) => o.code.toLowerCase() === code.trim().toLowerCase() && o.phone.replace(/\s/g, "") === phone.trim().replace(/\s/g, ""));
    setResult(found || null);
    setSearched(true);
  };

  return (
    <div className="pt-6 px-6 pb-10">
      <h1 className="ank-display text-2xl mb-1" style={{ color: C.text }}>Track Order</h1>
      <p className="text-sm mb-6" style={{ color: C.muted }}>Enter your order code and phone number.</p>
      <Field label="Order Code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ORD-XXXX0000" />
      <Field label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="080..." />
      <Btn className="w-full mb-8" onClick={search}>Track</Btn>

      {searched && !result && <p className="text-sm text-center" style={{ color: C.muted }}>No matching order found. Double-check your code and phone number.</p>}
      {result && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <span className="ank-label text-[10px]" style={{ color: C.muted }}>Order {result.code}</span>
            <span className="ank-display text-lg" style={{ color: C.text }}>{money(result.total)}</span>
          </div>
          <div className="flex flex-col gap-0">
            {STATUSES.map((s, i) => {
              const Icon = STATUS_ICON[s];
              const currentIdx = STATUSES.indexOf(result.status);
              const done = i <= currentIdx;
              return (
                <div key={s} className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 flex items-center justify-center shrink-0"
                      style={{ background: done ? C.accent : C.panel, color: done ? "#FFF" : C.muted }}>
                      <Icon size={15} />
                    </div>
                    {i < STATUSES.length - 1 && <div className="w-px flex-1 min-h-[24px]" style={{ background: done ? C.accent : C.outline }} />}
                  </div>
                  <div className="pb-6">
                    <p className="text-sm" style={{ fontWeight: done ? 600 : 400, color: done ? C.text : C.muted }}>{s}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  CHAT VIEW (customer side)                                            */
/*  Direct in-app line to the vendor, alternative to WhatsApp for       */
/*  people who'd rather not leave the storefront. Persists per-browser  */
/*  customer id; admin replies from the Messages tab.                   */
/* ------------------------------------------------------------------ */
function ChatView({ chat, onSend, onOpen }) {
  const [name, setName] = useState(chat?.name && chat.name !== "Guest" ? chat.name : "");
  const [nameSaved, setNameSaved] = useState(!!(chat?.name && chat.name !== "Guest"));
  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => { onOpen(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ block: "end" }); }, [chat?.messages?.length]);

  const messages = chat?.messages || [];

  const handleSend = () => {
    if (!text.trim()) return;
    onSend(text.trim(), name || "Guest");
    setText("");
  };

  if (!nameSaved) {
    return (
      <div className="pt-16 px-6 text-center flex flex-col items-center gap-5">
        <MessageCircle size={26} style={{ color: C.accentLight }} />
        <h1 className="ank-display text-2xl" style={{ color: C.text }}>Chat with Aurora</h1>
        <p className="text-sm max-w-xs" style={{ color: C.muted }}>Questions about fabric, sizing, or a custom piece? Message us directly.</p>
        <div className="w-full max-w-xs">
          <Field label="Your Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="What should we call you?" />
          <Btn className="w-full" disabled={!name.trim()} onClick={() => setNameSaved(true)}>Start Chat</Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 145px)" }}>
      <div className="px-6 pt-6 pb-3">
        <h1 className="ank-display text-xl" style={{ color: C.text }}>Chat with Aurora</h1>
        <p className="text-xs" style={{ color: C.muted }}>We usually reply within a few hours.</p>
      </div>
      <div className="flex-1 overflow-y-auto px-6 flex flex-col gap-3">
        {!messages.length && (
          <p className="text-sm text-center mt-8" style={{ color: C.muted }}>Say hello — ask about sizing, fabric, or a custom order.</p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`max-w-[80%] px-4 py-2.5 ${m.from === "customer" ? "self-end" : "self-start"}`}
            style={{ background: m.from === "customer" ? C.accent : C.panel, color: m.from === "customer" ? "#FFF" : C.text }}>
            <p className="text-sm leading-relaxed">{m.text}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="flex items-center gap-2 p-4 border-t" style={{ borderColor: C.outline }}>
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type a message..." className="flex-1 bg-transparent border-0 border-b py-2 outline-none text-[15px]"
          style={{ borderColor: C.outline, color: C.text }} />
        <button onClick={handleSend} className="w-10 h-10 flex items-center justify-center shrink-0" style={{ background: C.accent, color: "#FFF" }}>
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  ADMIN VIEW                                                          */
/* ------------------------------------------------------------------ */
function AdminView({ authed, passInput, setPassInput, onLogin, onExit, products, setProducts, orders, setOrders, chats, onVendorReply, tab, setTab, flashToast }) {
  if (!authed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: C.deep }}>
        <Lock size={22} color={C.text} className="mb-4" />
        <h1 className="ank-display text-2xl mb-1" style={{ color: C.text }}>Vendor Admin</h1>
        <p className="text-sm mb-6 text-center" style={{ color: `${C.muted}CC` }}>Enter passcode to manage your storefront.</p>
        <input type="password" value={passInput} onChange={(e) => setPassInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onLogin()}
          className="w-full max-w-xs bg-transparent border-b py-2 mb-6 outline-none text-center tracking-widest"
          style={{ borderColor: `${C.text}44`, color: C.text }} placeholder="passcode" />
        <Btn onClick={onLogin}>Enter Dashboard</Btn>
        <button onClick={onExit} className="ank-label text-[10px] mt-8" style={{ color: `${C.muted}99` }}>← Back to storefront</button>
        <p className="text-[11px] mt-10 max-w-xs text-center" style={{ color: `${C.muted}77` }}>
          Demo passcode: <span style={{ color: C.accentLight }}>aurora2026</span>
        </p>
      </div>
    );
  }

  const unreadCount = Object.values(chats || {}).filter((c) => c.messages?.length && c.messages[c.messages.length - 1].from === "customer").length;

  return (
    <div className="pb-16" style={{ minHeight: "100vh", background: C.bg }}>
      <header className="flex items-center justify-between px-5 py-4 sticky top-0 z-30" style={{ background: C.deep }}>
        <span className="ank-display text-lg" style={{ color: C.text }}>Admin</span>
        <button onClick={onExit} className="ank-label text-[10px]" style={{ color: C.text }}>Exit</button>
      </header>
      <div className="flex border-b overflow-x-auto ank-scrollbar-none" style={{ borderColor: C.outline }}>
        {["orders", "products", "messages", "analytics"].map((t) => (
          <button key={t} onClick={() => setTab(t)} className="flex-1 py-3 ank-label text-[9.5px] relative shrink-0 px-3"
            style={{ color: tab === t ? C.text : C.muted, borderBottom: tab === t ? `2px solid ${C.accent}` : "2px solid transparent" }}>
            {t}
            {t === "messages" && unreadCount > 0 && (
              <span className="ml-1 inline-block w-1.5 h-1.5 align-middle" style={{ background: C.accent }} />
            )}
          </button>
        ))}
      </div>
      <div className="px-5 pt-6">
        {tab === "orders" && <AdminOrders orders={orders} setOrders={setOrders} flashToast={flashToast} />}
        {tab === "products" && <AdminProducts products={products} setProducts={setProducts} flashToast={flashToast} />}
        {tab === "messages" && <AdminMessages chats={chats} onReply={onVendorReply} />}
        {tab === "analytics" && <AdminAnalytics orders={orders} products={products} />}
      </div>
    </div>
  );
}

function AdminOrders({ orders, setOrders, flashToast }) {
  if (!orders.length) return <p className="text-sm" style={{ color: C.muted }}>No orders yet.</p>;
  const updateStatus = (code, status) => {
    setOrders((prev) => prev.map((o) => (o.code === code ? { ...o, status } : o)));
    flashToast(`${code} → ${status}`);
  };
  return (
    <div className="flex flex-col gap-4">
      {orders.map((o) => (
        <div key={o.code} className="p-4" style={{ background: C.panel }}>
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="ank-display text-[15px]" style={{ color: C.text }}>{o.code}</p>
              <p className="text-xs" style={{ color: C.muted }}>{o.name} · {o.phone}</p>
              <p className="text-xs" style={{ color: C.muted }}>{o.location}</p>
            </div>
            <p className="ank-label text-[11px]" style={{ color: C.accentLight }}>{money(o.total)}</p>
          </div>
          <div className="text-xs mb-3" style={{ color: C.muted }}>
            {o.items.map((it, i) => (<div key={i}>{it.name} × {it.qty} ({it.size})</div>))}
          </div>
          <select value={o.status} onChange={(e) => updateStatus(o.code, e.target.value)}
            className="w-full py-2 px-2 ank-label text-[10px]" style={{ background: C.deep, color: C.text, border: `1px solid ${C.outline}` }}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}

function AdminProducts({ products, setProducts, flashToast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", category: CATEGORIES[0], price: "", description: "", sizes: "S,M,L,XL", image: "" });

  const toggleStock = (id) => setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p)));
  const removeProduct = (id) => setProducts((prev) => prev.filter((p) => p.id !== id));

  const addProduct = () => {
    if (!form.name.trim() || !form.price) { flashToast("Name and price required"); return; }
    const id = "AK-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    setProducts((prev) => [{
      id, name: form.name, category: form.category, price: Number(form.price), description: form.description,
      sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
      colors: ["As Pictured", "Custom Colourway"], image: form.image.trim() || null, inStock: true, featured: false, newArrival: true, createdAt: Date.now(),
    }, ...prev]);
    setForm({ name: "", category: CATEGORIES[0], price: "", description: "", sizes: "S,M,L,XL", image: "" });
    setShowForm(false);
    flashToast("Product added");
  };

  return (
    <div>
      <Btn className="w-full mb-6" onClick={() => setShowForm((v) => !v)}><Plus size={14} /> {showForm ? "Cancel" : "Add New Outfit"}</Btn>
      {showForm && (
        <div className="p-4 mb-6" style={{ background: C.panel }}>
          <Field label="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <label className="block mb-4">
            <span className="ank-label text-[10px] block mb-2" style={{ color: C.muted }}>Category</span>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full py-2 px-2" style={{ background: C.deep, color: C.text, border: `1px solid ${C.outline}` }}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <Field label="Price (₦)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <Field label="Sizes (comma-separated)" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} />
          <Field label="Image URL (optional)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://... or /products/your-photo.jpg" />
          <label className="block mb-4">
            <span className="ank-label text-[10px] block mb-2" style={{ color: C.muted }}>Description</span>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-transparent border-0 border-b py-2 outline-none resize-none" style={{ borderColor: C.outline, color: C.text }} />
          </label>
          <div className="flex items-center gap-2 mb-4 text-xs" style={{ color: C.muted }}>
            <ImageOff size={14} /> Demo mode generates a fabric swatch automatically — production build uploads real photos to Supabase Storage.
          </div>
          <Btn className="w-full" onClick={addProduct}>Save Outfit</Btn>
        </div>
      )}
      <div className="flex flex-col gap-3">
        {products.map((p) => (
          <div key={p.id} className="flex items-center gap-3 p-3" style={{ background: C.panel }}>
            <div className="w-12 h-14 shrink-0"><ProductVisual image={p.image} id={p.id} className="w-full h-full" /></div>
            <div className="flex-1 min-w-0">
              <p className="text-sm truncate" style={{ color: C.text }}>{p.name}</p>
              <p className="text-xs" style={{ color: C.muted }}>{money(p.price)} · {p.category}</p>
            </div>
            <button onClick={() => toggleStock(p.id)} className="ank-label text-[9px] px-2 py-1"
              style={{ background: p.inStock ? C.accent : C.deep, color: "#FFF" }}>
              {p.inStock ? "In Stock" : "Out"}
            </button>
            <button onClick={() => removeProduct(p.id)} style={{ color: C.muted }}><Trash2 size={15} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminMessages({ chats, onReply }) {
  const entries = Object.entries(chats || {}).sort((a, b) => {
    const at = a[1].messages?.[a[1].messages.length - 1]?.ts || 0;
    const bt = b[1].messages?.[b[1].messages.length - 1]?.ts || 0;
    return bt - at;
  });
  const [openId, setOpenId] = useState(null);
  const [reply, setReply] = useState("");

  if (!entries.length) return <p className="text-sm" style={{ color: C.muted }}>No customer messages yet.</p>;

  const open = entries.find(([id]) => id === openId);

  if (open) {
    const [id, convo] = open;
    return (
      <div>
        <button onClick={() => setOpenId(null)} className="flex items-center gap-1 mb-4 ank-label text-[10px]" style={{ color: C.muted }}>
          <ChevronLeft size={14} /> All Conversations
        </button>
        <h2 className="ank-display text-lg mb-4" style={{ color: C.text }}>{convo.name}</h2>
        <div className="flex flex-col gap-3 mb-4 max-h-[50vh] overflow-y-auto">
          {convo.messages.map((m) => (
            <div key={m.id} className={`max-w-[85%] px-3 py-2 text-sm ${m.from === "vendor" ? "self-end ml-auto" : ""}`}
              style={{ background: m.from === "vendor" ? C.accent : C.deep, color: m.from === "vendor" ? "#FFF" : C.text }}>
              {m.text}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={reply} onChange={(e) => setReply(e.target.value)} onKeyDown={(e) => e.key === "Enter" && reply.trim() && (onReply(id, reply.trim()), setReply(""))}
            placeholder="Reply..." className="flex-1 bg-transparent border-0 border-b py-2 outline-none text-[15px]" style={{ borderColor: C.outline, color: C.text }} />
          <Btn onClick={() => { if (reply.trim()) { onReply(id, reply.trim()); setReply(""); } }}><Send size={14} /></Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {entries.map(([id, convo]) => {
        const last = convo.messages?.[convo.messages.length - 1];
        const unread = last?.from === "customer";
        return (
          <button key={id} onClick={() => setOpenId(id)} className="text-left p-3 flex items-center justify-between" style={{ background: C.panel }}>
            <div className="min-w-0">
              <p className="text-sm" style={{ color: C.text }}>{convo.name}</p>
              <p className="text-xs truncate max-w-[200px]" style={{ color: C.muted }}>{last?.text}</p>
            </div>
            {unread && <span className="w-2 h-2 shrink-0" style={{ background: C.accent }} />}
          </button>
        );
      })}
    </div>
  );
}

function AdminAnalytics({ orders, products }) {
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const pending = orders.filter((o) => o.status === "Pending").length;
  const outOfStock = products.filter((p) => !p.inStock).length;
  const stats = [["Total Orders", orders.length], ["Revenue", money(revenue)], ["Pending Orders", pending], ["Out of Stock", outOfStock], ["Live Products", products.length]];
  const byCategory = CATEGORIES.map((c) => ({ c, n: products.filter((p) => p.category === c).length }));
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 mb-8">
        {stats.map(([label, val]) => (
          <div key={label} className="p-4" style={{ background: C.panel }}>
            <p className="ank-label text-[9px] mb-1" style={{ color: C.muted }}>{label}</p>
            <p className="ank-display text-xl" style={{ color: C.text }}>{val}</p>
          </div>
        ))}
      </div>
      <h3 className="ank-label text-[10px] mb-3" style={{ color: C.muted }}><TrendingUp size={12} className="inline mr-1" />Products by Category</h3>
      <div className="flex flex-col gap-2">
        {byCategory.map(({ c, n }) => (
          <div key={c} className="flex items-center gap-3">
            <span className="text-xs w-28 shrink-0" style={{ color: C.text }}>{c}</span>
            <div className="flex-1 h-2" style={{ background: C.panel }}>
              <div className="h-2" style={{ width: `${Math.min(100, n * 20)}%`, background: C.accent }} />
            </div>
            <span className="text-xs w-4 text-right" style={{ color: C.text }}>{n}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
