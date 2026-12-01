import { useState, useEffect, useCallback } from "react";
import { MapPin, Plus, Pencil, Trash2, Star } from "lucide-react";
import { useLang } from "../../context/LanguageContext";
import AddressAutocomplete from "../ui/AddressAutocomplete";
import {
  fetchAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress,
} from "../../services/addresses";

const T = {
  en: {
    heading: "My Addresses", addBtn: "Add Address", editTitle: "Edit Address", newTitle: "New Address",
    cancel: "Cancel", save: "Save Address", saving: "Saving…", label: "Label",
    firstName: "First Name", lastName: "Last Name", phone: "Phone", street: "Street Address",
    apt: "Apartment / Floor", area: "Area / District", city: "City", country: "Country",
    note: "Delivery Note (optional)", setDefault: "Set as default address",
    edit: "Edit", setDefaultBtn: "Set Default", delete: "Delete",
    empty: "No saved addresses yet.", addFirst: "Add your first address",
    confirmDelete: "Delete this address?", failDelete: "Failed to delete.", failDefault: "Failed to set default.",
    failSave: "Failed to save address.",
    labels: ["Home", "Work", "Other"],
  },
  ar: {
    heading: "عناويني", addBtn: "إضافة عنوان", editTitle: "تعديل العنوان", newTitle: "عنوان جديد",
    cancel: "إلغاء", save: "حفظ العنوان", saving: "جارٍ الحفظ…", label: "التصنيف",
    firstName: "الاسم الأول", lastName: "اسم العائلة", phone: "الهاتف", street: "عنوان الشارع",
    apt: "الشقة / الطابق", area: "المنطقة / الحي", city: "المدينة", country: "الدولة",
    note: "ملاحظة التوصيل (اختياري)", setDefault: "تعيين كعنوان افتراضي",
    edit: "تعديل", setDefaultBtn: "تعيين افتراضي", delete: "حذف",
    empty: "لا توجد عناوين محفوظة.", addFirst: "أضف عنوانك الأول",
    confirmDelete: "حذف هذا العنوان؟", failDelete: "فشل الحذف.", failDefault: "فشل التعيين كافتراضي.",
    failSave: "فشل حفظ العنوان.",
    labels: ["المنزل", "العمل", "أخرى"],
  },
};

/* ── Form shape matches the API exactly ─────────────────────────────────── */
const EMPTY = {
  first_name      : "",
  last_name       : "",
  phone           : "",
  street_address  : "",
  apartment_floor : "",
  area            : "",
  city            : "",
  country         : "",
  label           : "Home",
  delivery_note   : "",
  is_default      : false,
  latitude        : null,
  longitude       : null,
};

/* ── Small reusable field ────────────────────────────────────────────────── */
function Field({ label, name, value, onChange, required = false, placeholder = "", as = "input", rows = 2 }) {
  const cls = "w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C08666]/40 bg-white";
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">
        {label}{required && <span className="text-red-400 ms-0.5">*</span>}
      </label>
      {as === "textarea" ? (
        <textarea name={name} value={value} onChange={onChange} rows={rows}
          placeholder={placeholder} className={cls + " resize-none"} />
      ) : (
        <input name={name} value={value} onChange={onChange} required={required}
          placeholder={placeholder} className={cls} />
      )}
    </div>
  );
}

/* ── Address card ────────────────────────────────────────────────────────── */
function AddressCard({ addr, onEdit, onDelete, onSetDefault, tr }) {
  const [busy, setBusy] = useState(false);

  async function doDelete() {
    if (!window.confirm(tr.confirmDelete)) return;
    setBusy(true);
    await onDelete(addr.id);
    setBusy(false);
  }

  async function doDefault() {
    setBusy(true);
    await onSetDefault(addr.id);
    setBusy(false);
  }

  return (
    <div className={`relative rounded-2xl border p-5 transition ${
      addr.is_default
        ? "border-[#C08666]/40 bg-[#C08666]/5"
        : "border-gray-100 bg-white hover:border-gray-200"
    }`}>
      {/* Default badge */}
      {addr.is_default && (
        <span className="absolute top-4 end-4 flex items-center gap-1 text-[11px] font-semibold text-[#C08666] bg-[#C08666]/10 px-2.5 py-0.5 rounded-full">
          <Star size={10} className="fill-[#C08666]" /> Default
        </span>
      )}

      {/* Label */}
      {addr.label && (
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
          {addr.label}
        </p>
      )}

      {/* Name + phone */}
      <p className="font-medium text-gray-900 text-sm">
        {addr.first_name} {addr.last_name}
      </p>
      {addr.phone && (
        <p className="text-xs text-gray-400 mt-0.5">{addr.phone}</p>
      )}

      {/* Address lines */}
      <p className="text-sm text-gray-600 leading-relaxed mt-2">
        {addr.street_address}
        {addr.apartment_floor && <span>, {addr.apartment_floor}</span>}
        {addr.area && <span>, {addr.area}</span>}
        <br />
        {[addr.city, addr.country].filter(Boolean).join(", ")}
      </p>

      {/* Delivery note */}
      {addr.delivery_note && (
        <p className="text-xs text-gray-400 italic mt-1.5">📝 {addr.delivery_note}</p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-100">
        <button onClick={() => onEdit(addr)} className="flex items-center gap-1 text-xs text-[#C08666] font-medium hover:underline">
          <Pencil size={11} /> {tr.edit}
        </button>
        {!addr.is_default && (
          <button onClick={doDefault} disabled={busy} className="flex items-center gap-1 text-xs text-gray-500 font-medium hover:text-gray-800 disabled:opacity-50">
            <Star size={11} /> {tr.setDefaultBtn}
          </button>
        )}
        <button onClick={doDelete} disabled={busy} className="flex items-center gap-1 text-xs text-red-400 font-medium hover:text-red-600 ms-auto disabled:opacity-50">
          <Trash2 size={11} /> {tr.delete}
        </button>
      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function AddressTab() {
  const [addresses, setAddresses] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(EMPTY);
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState("");
  const { lang } = useLang();
  const tr = T[lang] ?? T.ar;

  /* ── Fetch ──────────────────────────────────────────────────────────── */
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAddresses();
      setAddresses(data);
    } catch {
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* ── Form helpers ───────────────────────────────────────────────────── */
  function openNew() {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setShowForm(true);
    setTimeout(() => document.getElementById("addr-form")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  function openEdit(addr) {
    setEditing(addr);
    setForm({
      first_name      : addr.first_name       ?? "",
      last_name       : addr.last_name        ?? "",
      phone           : addr.phone            ?? "",
      street_address  : addr.street_address   ?? "",
      apartment_floor : addr.apartment_floor  ?? "",
      area            : addr.area             ?? "",
      city            : addr.city             ?? "",
      country         : addr.country          ?? "",
      label           : addr.label            ?? "Home",
      delivery_note   : addr.delivery_note    ?? "",
      is_default      : addr.is_default       ?? false,
      latitude        : addr.latitude         ?? null,
      longitude       : addr.longitude        ?? null,
    });
    setError("");
    setShowForm(true);
    setTimeout(() => document.getElementById("addr-form")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  function handlePlaceSelect(place) {
    if (!place) return;
    setForm((prev) => ({
      ...prev,
      street_address: place.street_address || prev.street_address,
      area          : place.area           || prev.area,
      city          : place.city           || prev.city,
      country       : place.country        || prev.country,
      latitude      : place.latitude       ?? prev.latitude,
      longitude     : place.longitude      ?? prev.longitude,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await updateAddress(editing.id, form);
      } else {
        await createAddress(form);
      }
      setShowForm(false);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.apiBody?.message || err.message || tr.failSave);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try { await deleteAddress(id); await load(); }
    catch (err) { alert(err.message || tr.failDelete); }
  }

  async function handleSetDefault(id) {
    try { await setDefaultAddress(id); await load(); }
    catch (err) { alert(err.message || tr.failDefault); }
  }

  /* ── Loading ────────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-[#C08666]/30 border-t-[#C08666] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif text-2xl font-semibold text-gray-900">{tr.heading}</h2>
        {!showForm && (
          <button onClick={openNew} className="flex items-center gap-2 px-5 py-2.5 bg-[#C08666] hover:bg-[#9a6340] text-white rounded-xl text-sm font-medium transition">
            <Plus size={15} /> {tr.addBtn}
          </button>
        )}
      </div>

      {/* ── Form ─────────────────────────────────────────────────────── */}
      {showForm && (
        <div id="addr-form" className="bg-gray-50 rounded-2xl p-6 mb-6 border border-gray-100">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-gray-900">
              {editing ? tr.editTitle : tr.newTitle}
            </h3>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-xs">✕ {tr.cancel}</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Label */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{tr.label}</label>
              <div className="flex gap-2">
                {tr.labels.map((l, i) => {
                  const vals = ["Home", "Work", "Other"];
                  return (
                    <button key={l} type="button" onClick={() => setForm((p) => ({ ...p, label: vals[i] }))}
                      className={`px-4 py-1.5 rounded-xl text-xs font-medium border transition ${
                        form.label === vals[i] ? "bg-[#C08666] text-white border-[#C08666]" : "border-gray-200 text-gray-600 hover:border-[#C08666]/40"
                      }`}>
                      {l}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label={tr.firstName} name="first_name" value={form.first_name} onChange={handleChange} required />
              <Field label={tr.lastName}  name="last_name"  value={form.last_name}  onChange={handleChange} required />
            </div>

            {/* Phone */}
            <Field label={tr.phone} name="phone" value={form.phone} onChange={handleChange} placeholder="+20 100 000 0000" />

            {/* Street */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">{tr.street} *</label>
              <AddressAutocomplete
                value={form.street_address}
                onChange={handleChange}
                onSelect={handlePlaceSelect}
                name="street_address"
                required
                placeholder={lang === "ar" ? "ابحث عن عنوانك..." : "Search for your address..."}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C08666]/30 focus:border-[#C08666] transition"
              />
              {form.latitude && form.longitude && (
                <p className="mt-1 text-[11px] text-gray-400">
                  📍 {Number(form.latitude).toFixed(5)}, {Number(form.longitude).toFixed(5)}
                </p>
              )}
            </div>

            {/* Apt / Area row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label={tr.apt}  name="apartment_floor" value={form.apartment_floor} onChange={handleChange} placeholder="Apt 4, Floor 2" />
              <Field label={tr.area} name="area"            value={form.area}            onChange={handleChange} placeholder="Heliopolis" />
            </div>

            {/* City / Country row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label={tr.city}    name="city"    value={form.city}    onChange={handleChange} required placeholder="Cairo" />
              <Field label={tr.country} name="country" value={form.country} onChange={handleChange} required placeholder="Egypt" />
            </div>

            {/* Delivery note */}
            <Field label={tr.note} name="delivery_note" value={form.delivery_note}
              onChange={handleChange} as="textarea" rows={2}
              placeholder="e.g. Building entrance beside the pharmacy." />

            {/* Default checkbox */}
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input type="checkbox" name="is_default" checked={form.is_default} onChange={handleChange} className="w-4 h-4 accent-[#C08666] rounded" />
              <span className="text-sm text-gray-700">{tr.setDefault}</span>
            </label>

            {/* Error */}
            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-2.5">{error}</p>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-[#C08666] hover:bg-[#9a6340] text-white rounded-xl text-sm font-medium transition disabled:opacity-60"
              >
                {saving ? tr.saving : tr.save}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition">
                {tr.cancel}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── List ─────────────────────────────────────────────────────── */}
      {addresses.length === 0 && !showForm ? (
        <div className="text-center py-16 text-gray-400">
          <MapPin className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="text-sm mb-4">{tr.empty}</p>
          <button onClick={openNew} className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#C08666] hover:bg-[#9a6340] text-white rounded-xl text-sm font-medium transition">
            <Plus size={14} /> {tr.addFirst}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <AddressCard key={addr.id} addr={addr} onEdit={openEdit} onDelete={handleDelete} onSetDefault={handleSetDefault} tr={tr} />
          ))}
        </div>
      )}
    </div>
  );
}
