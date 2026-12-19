"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowLeftRight, Plus, Trash2, UploadCloud, X } from "lucide-react";
import { catalog, categorySlugs, type CategorySlug } from "@/lib/catalog";
import type { Product, SizeStock } from "@/lib/types";

const field = "mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-gold";
const label = "text-xs uppercase tracking-widest text-muted";

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState<CategorySlug>(product?.category ?? "upperwear");
  const [subcategory, setSub] = useState(product?.subcategory ?? catalog[product?.category ?? "upperwear"].subs[0]);
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [mrp, setMrp] = useState(product?.mrp?.toString() ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [details, setDetails] = useState((product?.details ?? []).join("\n"));
  const [tags, setTags] = useState((product?.tags ?? []).join(", "));
  const [sizes, setSizes] = useState<SizeStock[]>(product?.sizes ?? catalog.upperwear.sizes.map((l) => ({ label: l, stock: 0 })));
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [status, setStatus] = useState<"live" | "draft">(product?.status ?? "draft");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  function changeCategory(c: CategorySlug) {
    setCategory(c);
    setSub(catalog[c].subs[0]);
    if (!product) setSizes(catalog[c].sizes.map((l) => ({ label: l, stock: 0 })));
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true); setErrors([]);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json().catch(() => ({}));
    if (res.ok) setImages((i) => [...i, ...json.urls].slice(0, 10));
    else setErrors([json.error || "Upload failed"]);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setErrors([]);
    const body = {
      name, category, subcategory,
      price: Number(price), mrp: mrp ? Number(mrp) : null,
      description,
      details: details.split("\n").map((s) => s.trim()).filter(Boolean),
      tags: tags.split(",").map((s) => s.trim()).filter(Boolean),
      sizes, images, status,
    };
    const res = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
      method: product ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    if (res.ok) { router.push("/admin"); router.refresh(); return; }
    const json = await res.json().catch(() => ({}));
    const msgs: string[] = [];
    const flat = json.issues;
    if (flat) { msgs.push(...(flat.formErrors ?? [])); Object.entries(flat.fieldErrors ?? {}).forEach(([k, v]) => msgs.push(`${k}: ${(v as string[]).join(", ")}`)); }
    setErrors(msgs.length ? msgs : [json.error || "Could not save"]);
    setSaving(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <form onSubmit={save} className="container-x max-w-4xl py-8">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted hover:text-gold"><ArrowLeft size={15} />All products</Link>
      <h1 className="font-display mt-3 text-4xl">{product ? "Edit product" : "Add product"}</h1>

      {errors.length > 0 && (
        <div role="alert" className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-500">
          {errors.map((m) => <p key={m}>{m}</p>)}
        </div>
      )}

      <section className="mt-8 rounded-2xl border border-line bg-card p-6">
        <h2 className="font-display text-2xl">Basics</h2>
        <div className="mt-5 space-y-5">
          <div><label className={label}>Name</label><input required value={name} onChange={(e) => setName(e.target.value)} className={field} placeholder="Heavyweight Boxy Tee" /></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label className={label}>Category</label>
              <select value={category} onChange={(e) => changeCategory(e.target.value as CategorySlug)} className={field}>
                {categorySlugs.map((c) => <option key={c} value={c}>{catalog[c].label}</option>)}
              </select></div>
            <div><label className={label}>Subcategory</label>
              <select value={subcategory} onChange={(e) => setSub(e.target.value)} className={field}>
                {catalog[category].subs.map((s) => <option key={s}>{s}</option>)}
              </select></div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label className={label}>Price (₹)</label><input required inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} className={field} placeholder="1499" /></div>
            <div><label className={label}>MRP (₹, optional)</label><input inputMode="numeric" value={mrp} onChange={(e) => setMrp(e.target.value.replace(/\D/g, ""))} className={field} placeholder="1999 — shown crossed out" /></div>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-line bg-card p-6">
        <h2 className="font-display text-2xl">Photos</h2>
        <p className="mt-1 text-sm text-muted">First photo is the cover. Portrait (4:5) looks best. JPG, PNG or WebP, up to 8 MB each.</p>
        <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {images.map((src, n) => (
            <div key={src} className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-bg-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
              {n === 0 && <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-medium text-gold-fg">COVER</span>}
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 p-1.5 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                <button type="button" aria-label="Make cover" disabled={n === 0} onClick={() => setImages((a) => { const b = [...a]; b.unshift(b.splice(n, 1)[0]); return b; })} className="grid h-7 w-7 place-items-center rounded-full text-white hover:bg-white/20 disabled:opacity-30"><ArrowLeftRight size={14} /></button>
                <button type="button" aria-label="Remove photo" onClick={() => setImages((a) => a.filter((_, i) => i !== n))} className="grid h-7 w-7 place-items-center rounded-full text-white hover:bg-red-500"><X size={14} /></button>
              </div>
            </div>
          ))}
          {images.length < 10 && (
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="grid aspect-[4/5] place-items-center rounded-xl border border-dashed border-line text-sm text-muted transition hover:border-gold hover:text-gold">
              <span className="flex flex-col items-center gap-2"><UploadCloud size={22} />{uploading ? "Uploading…" : "Add photos"}</span>
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden onChange={(e) => upload(e.target.files)} />
      </section>

      <section className="mt-5 rounded-2xl border border-line bg-card p-6">
        <h2 className="font-display text-2xl">Sizes and stock</h2>
        <p className="mt-1 text-sm text-muted">Stock is counted per size. The shop shows “only 3 left” automatically.</p>
        <div className="mt-5 space-y-3">
          {sizes.map((s, n) => (
            <div key={n} className="flex items-center gap-3">
              <input value={s.label} onChange={(e) => setSizes((a) => a.map((x, i) => (i === n ? { ...x, label: e.target.value } : x)))} className="w-28 rounded-xl border border-line bg-bg px-4 py-2.5 text-sm outline-none focus:border-gold" aria-label="Size" />
              <input type="number" min={0} value={s.stock} onChange={(e) => setSizes((a) => a.map((x, i) => (i === n ? { ...x, stock: Math.max(0, Math.floor(Number(e.target.value) || 0)) } : x)))} className="w-28 rounded-xl border border-line bg-bg px-4 py-2.5 text-sm outline-none focus:border-gold" aria-label="Stock" />
              <span className="text-sm text-muted">in stock</span>
              <button type="button" aria-label="Remove size" onClick={() => setSizes((a) => a.filter((_, i) => i !== n))} className="ml-auto grid h-9 w-9 place-items-center rounded-full text-red-500 hover:bg-red-500/10"><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setSizes((a) => [...a, { label: "", stock: 0 }])} className="mt-4 inline-flex items-center gap-2 text-sm text-gold"><Plus size={15} />Add size</button>
      </section>

      <section className="mt-5 rounded-2xl border border-line bg-card p-6">
        <h2 className="font-display text-2xl">Details</h2>
        <div className="mt-5 space-y-5">
          <div><label className={label}>Description</label><textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className={field} placeholder="What makes this piece special…" /></div>
          <div><label className={label}>Highlights (one per line)</label><textarea rows={4} value={details} onChange={(e) => setDetails(e.target.value)} className={field} placeholder={"240 GSM cotton\nRelaxed boxy fit\nMachine wash cold"} /></div>
          <div><label className={label}>Search tags (comma separated)</label><input value={tags} onChange={(e) => setTags(e.target.value)} className={field} placeholder="tee, tshirt, boxy, summer" /></div>
        </div>
      </section>

      <div className="sticky bottom-0 -mx-5 mt-8 flex items-center justify-between gap-4 border-t border-line bg-bg-soft/90 px-5 py-4 backdrop-blur md:mx-0 md:rounded-2xl md:border">
        <div className="flex rounded-full border border-line p-1 text-sm">
          {(["draft", "live"] as const).map((s) => (
            <button type="button" key={s} onClick={() => setStatus(s)} className={`rounded-full px-5 py-2 capitalize transition ${status === s ? (s === "live" ? "bg-emerald-500 text-white" : "bg-fg text-bg") : "text-muted"}`}>{s}</button>
          ))}
        </div>
        <button disabled={saving || uploading} className="rounded-full bg-gold px-8 py-3 text-sm font-medium text-gold-fg hover:brightness-110 disabled:opacity-50">{saving ? "Saving…" : product ? "Save changes" : "Create product"}</button>
      </div>
    </form>
  );
}
