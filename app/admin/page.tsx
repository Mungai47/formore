"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, LogOut, PackagePlus, Pencil, RefreshCw, ShieldCheck } from "lucide-react";
import { categories, type Product } from "../storefront-data";

type AdminProduct = Product & { stock: number; active: boolean };
type ProductDraft = {
  name: string;
  brand: string;
  category: string;
  price: string;
  oldPrice: string;
  rating: string;
  reviewCount: string;
  stock: string;
  badge: string;
  image: string;
  imagePosition: string;
  description: string;
  specs: string;
  featured: boolean;
};

const emptyDraft: ProductDraft = {
  name: "",
  brand: "",
  category: "Laptops",
  price: "",
  oldPrice: "",
  rating: "0",
  reviewCount: "0",
  stock: "0",
  badge: "",
  image: "",
  imagePosition: "",
  description: "",
  specs: "",
  featured: false,
};

function draftFromProduct(product: AdminProduct): ProductDraft {
  return {
    name: product.name,
    brand: product.brand,
    category: product.category,
    price: String(product.price),
    oldPrice: product.oldPrice == null ? "" : String(product.oldPrice),
    rating: String(product.rating),
    reviewCount: String(product.reviewCount),
    stock: String(product.stock),
    badge: product.badge ?? "",
    image: product.image,
    imagePosition: product.imagePosition ?? "",
    description: product.description,
    specs: product.specs.join("\n"),
    featured: Boolean(product.featured),
  };
}

async function fetchProducts() {
  const response = await fetch("/api/admin/products", { cache: "no-store" });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Could not load products.");
  return result as AdminProduct[];
}

function draftPayload(draft: ProductDraft) {
  return {
    ...draft,
    price: Number(draft.price),
    oldPrice: draft.oldPrice ? Number(draft.oldPrice) : null,
    rating: Number(draft.rating),
    reviewCount: Number(draft.reviewCount),
    stock: Number(draft.stock),
    specs: draft.specs.split("\n").map((spec) => spec.trim()).filter(Boolean),
  };
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    void fetch("/api/admin/session", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Could not verify admin login.");
        if (!active) return;
        setAuthenticated(Boolean(result.authenticated));
        if (result.authenticated) setProducts(await fetchProducts());
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Could not connect to admin services.");
        setAuthenticated(false);
      });
    return () => { active = false; };
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Login failed.");
      setAuthenticated(true);
      setPassword("");
      setProducts(await fetchProducts());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Login failed.");
      setAuthenticated(false);
    } finally {
      setBusy(false);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(editingId ? `/api/admin/products/${editingId}` : "/api/admin/products", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draftPayload(draft)),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save product.");
      setProducts(await fetchProducts());
      setDraft(emptyDraft);
      setEditingId(null);
      setNotice(editingId ? "Product updated." : "Product added to the catalog.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save product.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(product: AdminProduct) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !product.active }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not update product status.");
      setProducts(await fetchProducts());
      setNotice(product.active ? "Product removed from the storefront." : "Product is live in the storefront.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update product status.");
    }
  }

  async function logout() {
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not log out.");
      setAuthenticated(false);
      setProducts([]);
      setDraft(emptyDraft);
      setEditingId(null);
      setNotice("");
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not log out.");
    }
  }

  async function refreshProducts() {
    setError("");
    try {
      setProducts(await fetchProducts());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not refresh products.");
    }
  }

  const activeCount = products.filter((product) => product.active).length;
  const totalStock = products.reduce((sum, product) => sum + product.stock, 0);
  const lowStockCount = products.filter((product) => product.active && product.stock < 5).length;

  if (authenticated === null) {
    return <main className="admin-page"><div className="admin-loading"><RefreshCw size={19} /> Connecting to stock manager…</div></main>;
  }

  if (!authenticated) {
    return (
      <main className="admin-page admin-login-page">
        <section className="admin-login-card">
          <Link className="admin-back-link" href="/"><ArrowLeft size={16} /> Back to storefront</Link>
          <div className="admin-login-icon"><ShieldCheck size={26} /></div>
          <span className="admin-kicker">Foremore Tech · Staff access</span>
          <h1>Stock manager</h1>
          <p>Sign in to manage products and current inventory.</p>
          <form className="admin-form" onSubmit={handleLogin}>
            <label>Username<input className="admin-input" required autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} /></label>
            <label>Password<input className="admin-input" required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            {error && <p className="admin-message admin-error" role="alert">{error}</p>}
            <button className="admin-primary-button" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</button>
          </form>
          {process.env.NODE_ENV === "development" && <small className="admin-login-note">Development default: Admin / Admin. Configure secure credentials before production.</small>}
        </section>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div><span className="admin-kicker">Foremore Tech · Inventory</span><h1>Stock manager</h1><p>Manage your live product catalog and current stock levels.</p></div>
        <div className="admin-header-actions"><Link href="/" className="admin-secondary-button"><ArrowLeft size={16} /> View storefront</Link><button type="button" className="admin-secondary-button" onClick={logout}><LogOut size={16} /> Sign out</button></div>
      </header>

      <section className="admin-stats" aria-label="Inventory summary">
        <article><span>Active products</span><b>{activeCount}</b><small>Visible in the storefront</small></article>
        <article><span>Total units in stock</span><b>{totalStock.toLocaleString()}</b><small>Across active and paused products</small></article>
        <article><span>Low stock alerts</span><b>{lowStockCount}</b><small>Fewer than 5 units available</small></article>
      </section>

      <div className="admin-workspace">
        <section className="admin-panel admin-product-editor">
          <div className="admin-panel-heading"><div><span className="admin-kicker">{editingId ? "Update listing" : "Catalog tools"}</span><h2>{editingId ? "Edit product" : "Add a product"}</h2></div>{editingId && <button className="admin-text-button" type="button" onClick={() => { setEditingId(null); setDraft(emptyDraft); }}>Cancel edit</button>}</div>
          <form className="admin-form" onSubmit={handleSave}>
            <label className="admin-field-wide">Product name<input className="admin-input" required maxLength={140} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
            <label>Brand<input className="admin-input" required maxLength={80} value={draft.brand} onChange={(event) => setDraft({ ...draft, brand: event.target.value })} /></label>
            <label>Category<select className="admin-input" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>{categories.map((item) => <option key={item.slug} value={item.name}>{item.name}</option>)}</select></label>
            <label>Price (KSh)<input className="admin-input" required type="number" min="0" step="1" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} /></label>
            <label>Current stock<input className="admin-input" required type="number" min="0" step="1" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: event.target.value })} /></label>
            <label>Previous price (optional)<input className="admin-input" type="number" min="0" step="1" value={draft.oldPrice} onChange={(event) => setDraft({ ...draft, oldPrice: event.target.value })} /></label>
            <label>Rating (0–5)<input className="admin-input" required type="number" min="0" max="5" step="0.1" value={draft.rating} onChange={(event) => setDraft({ ...draft, rating: event.target.value })} /></label>
            <label className="admin-field-wide">Image ID or URL<input className="admin-input" placeholder="Unsplash photo ID or full image URL" value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} /></label>
            <label className="admin-field-wide">Description<textarea className="admin-input admin-textarea" rows={3} maxLength={2000} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
            <label className="admin-field-wide">Specifications <small>One item per line</small><textarea className="admin-input admin-textarea" rows={3} value={draft.specs} onChange={(event) => setDraft({ ...draft, specs: event.target.value })} /></label>
            <label className="admin-checkbox"><input type="checkbox" checked={draft.featured} onChange={(event) => setDraft({ ...draft, featured: event.target.checked })} /> Feature on storefront</label>
            {error && <p className="admin-message admin-error admin-field-wide" role="alert">{error}</p>}
            {notice && <p className="admin-message admin-success admin-field-wide" role="status">{notice}</p>}
            <button className="admin-primary-button admin-field-wide" disabled={busy}><PackagePlus size={17} /> {busy ? "Saving…" : editingId ? "Save product changes" : "Add product"}</button>
          </form>
        </section>

        <section className="admin-panel admin-inventory-panel">
          <div className="admin-panel-heading"><div><span className="admin-kicker">Catalog overview</span><h2>Inventory <span>{products.length}</span></h2></div><button className="admin-icon-button" type="button" onClick={refreshProducts} aria-label="Refresh products"><RefreshCw size={17} /></button></div>
          {products.length === 0 ? <div className="admin-empty">No products found. Check the database connection or add your first product.</div> : <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{products.map((product) => <tr key={product.id}>
                <td><div className="admin-product-name"><b>{product.name}</b><span>{product.brand} · {product.category}</span></div></td>
                <td>KSh {product.price.toLocaleString("en-KE")}</td>
                <td><span className={`admin-stock ${product.stock < 5 ? "is-low" : ""}`}>{product.stock}</span></td>
                <td><span className={`admin-status ${product.active ? "is-active" : "is-paused"}`}>{product.active ? "Live" : "Paused"}</span></td>
                <td><div className="admin-row-actions"><button type="button" className="admin-icon-button" onClick={() => { setEditingId(product.id); setDraft(draftFromProduct(product)); setError(""); setNotice(""); }} aria-label={`Edit ${product.name}`}><Pencil size={15} /></button><button type="button" className="admin-text-button" onClick={() => void toggleActive(product)}>{product.active ? "Take down" : "Publish"}</button></div></td>
              </tr>)}</tbody>
            </table>
          </div>}
        </section>
      </div>
    </main>
  );
}
