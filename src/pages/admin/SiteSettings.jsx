import { useState } from "react";
import { Save, RotateCcw } from "lucide-react";
import { useSite } from "../../context/SiteContext";
import ImageUpload from "../../components/admin/ImageUpload";

const TABS = [
  { id: "company", label: "Company" },
  { id: "hero", label: "Hero Section" },
  { id: "contact", label: "Contact" },
  { id: "about", label: "About" },
  { id: "stats", label: "Statistics" },
];

const inputClass =
  "w-full px-4 py-2.5 border border-gray-200 rounded-sm text-sm focus:border-gold transition-colors";

function Field({ label, children, hint }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
        {label}
      </label>
      {children}
      {hint && <p className="text-gray-400 text-xs mt-1">{hint}</p>}
    </div>
  );
}

export default function SiteSettings() {
  const { settings, updateSettings, updateStats, resetSiteSettings } = useSite();
  const [tab, setTab] = useState("company");
  const [saved, setSaved] = useState(false);

  const save = async (section, data) => {
    try {
      await updateSettings(section, data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      alert(err.message || "Failed to save. Make sure the server is running.");
    }
  };

  const handleReset = async () => {
    if (window.confirm("Reset all website content to defaults?")) {
      try {
        await resetSiteSettings();
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } catch (err) {
        alert(err.message);
      }
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Customize Website</h1>
          <p className="text-gray-500 text-sm mt-1">
            Edit homepage content, contact details, and more
          </p>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 text-xs font-semibold uppercase rounded-sm hover:border-red-300 hover:text-red-600 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium rounded-sm transition-colors ${
              tab === t.id
                ? "bg-navy text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:border-gold"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {saved && (
        <p className="mb-4 text-green-600 text-sm bg-green-50 px-4 py-2 rounded-sm">
          Changes saved! Refresh the website to see updates.
        </p>
      )}

      {tab === "company" && (
        <CompanyForm data={settings.company} onSave={(d) => save("company", d)} />
      )}
      {tab === "hero" && (
        <HeroForm data={settings.hero} onSave={(d) => save("hero", d)} />
      )}
      {tab === "contact" && (
        <ContactForm data={settings.contact} onSave={(d) => save("contact", d)} />
      )}
      {tab === "about" && (
        <AboutForm data={settings.about} onSave={(d) => save("about", d)} />
      )}
      {tab === "stats" && (
        <StatsForm
          data={settings.stats}
          onSave={async (stats) => {
            try {
              await updateStats(stats);
              setSaved(true);
              setTimeout(() => setSaved(false), 2000);
            } catch (err) {
              alert(err.message);
            }
          }}
        />
      )}
    </div>
  );
}

function SaveButton({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="btn-primary flex items-center gap-2 !py-2.5 mt-4">
      <Save className="w-4 h-4" />
      Save Changes
    </button>
  );
}

function CompanyForm({ data, onSave }) {
  const [form, setForm] = useState(data);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="bg-white border border-gray-100 rounded-sm p-6 space-y-5 max-w-xl">
      <Field label="Company Name">
        <input value={form.name} onChange={set("name")} className={inputClass} />
      </Field>
      <Field label="Tagline">
        <input value={form.tagline} onChange={set("tagline")} className={inputClass} />
      </Field>
      <SaveButton onClick={() => onSave(form)} />
    </div>
  );
}

function HeroForm({ data, onSave }) {
  const [form, setForm] = useState(data);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="bg-white border border-gray-100 rounded-sm p-6 space-y-5 max-w-2xl">
      <Field label="Top Tagline">
        <input value={form.tagline} onChange={set("tagline")} className={inputClass} />
      </Field>
      <Field label="Main Heading">
        <input value={form.title} onChange={set("title")} className={inputClass} />
      </Field>
      <Field label="Highlighted Text (gold)">
        <input value={form.titleHighlight} onChange={set("titleHighlight")} className={inputClass} />
      </Field>
      <Field label="Subheading">
        <textarea value={form.subtitle} onChange={set("subtitle")} rows={2} className={`${inputClass} resize-none`} />
      </Field>
      <ImageUpload
        label="Background Image"
        hint="Upload a JPG or PNG for the homepage hero background."
        value={form.image}
        onChange={(url) => setForm({ ...form, image: url })}
      />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Button 1 Text">
          <input value={form.cta1} onChange={set("cta1")} className={inputClass} />
        </Field>
        <Field label="Button 2 Text">
          <input value={form.cta2} onChange={set("cta2")} className={inputClass} />
        </Field>
      </div>
      <SaveButton onClick={() => onSave(form)} />
    </div>
  );
}

function ContactForm({ data, onSave }) {
  const [form, setForm] = useState(data);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="bg-white border border-gray-100 rounded-sm p-6 space-y-5 max-w-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Phone 1">
          <input value={form.phonePrimary} onChange={set("phonePrimary")} className={inputClass} placeholder="7219429987" />
        </Field>
        <Field label="Phone 2">
          <input value={form.phoneSecondary} onChange={set("phoneSecondary")} className={inputClass} placeholder="9011787494" />
        </Field>
      </div>
      <Field label="Email">
        <input type="email" value={form.email} onChange={set("email")} className={inputClass} />
      </Field>
      <Field label="Address Line 1">
        <input value={form.addressLine1} onChange={set("addressLine1")} className={inputClass} />
      </Field>
      <Field label="Address Line 2">
        <input value={form.addressLine2} onChange={set("addressLine2")} className={inputClass} />
      </Field>
      <Field label="City / Pincode">
        <input value={form.city} onChange={set("city")} className={inputClass} />
      </Field>
      <Field label="Country">
        <input value={form.country} onChange={set("country")} className={inputClass} />
      </Field>
      <Field label="Google Maps Embed URL" hint="Changes the map on the contact page">
        <input value={form.mapEmbedUrl} onChange={set("mapEmbedUrl")} className={inputClass} />
      </Field>
      <SaveButton onClick={() => onSave(form)} />
    </div>
  );
}

function AboutForm({ data, onSave }) {
  const [form, setForm] = useState(data);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="bg-white border border-gray-100 rounded-sm p-6 space-y-5 max-w-2xl">
      <Field label="Section Title">
        <input value={form.title} onChange={set("title")} className={inputClass} hint="Use line breaks in display via \n" />
      </Field>
      <Field label="Paragraph 1">
        <textarea value={form.paragraph1} onChange={set("paragraph1")} rows={3} className={`${inputClass} resize-none`} />
      </Field>
      <Field label="Paragraph 2">
        <textarea value={form.paragraph2} onChange={set("paragraph2")} rows={3} className={`${inputClass} resize-none`} />
      </Field>
      <Field label="Mission">
        <textarea value={form.mission} onChange={set("mission")} rows={2} className={`${inputClass} resize-none`} />
      </Field>
      <Field label="Vision">
        <textarea value={form.vision} onChange={set("vision")} rows={2} className={`${inputClass} resize-none`} />
      </Field>
      <Field label="Team Description">
        <textarea value={form.team} onChange={set("team")} rows={2} className={`${inputClass} resize-none`} />
      </Field>
      <Field label="Years of Experience (badge)">
        <input type="number" value={form.yearsExperience} onChange={set("yearsExperience")} className={inputClass} />
      </Field>
      <ImageUpload
        label="About Section Image"
        hint="Upload a JPG or PNG for the about section."
        value={form.image}
        onChange={(url) => setForm({ ...form, image: url })}
      />
      <SaveButton onClick={() => onSave(form)} />
    </div>
  );
}

function StatsForm({ data, onSave }) {
  const [stats, setStats] = useState(data);

  const update = (i, field, value) => {
    setStats((prev) =>
      prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s))
    );
  };

  return (
    <div className="bg-white border border-gray-100 rounded-sm p-6 space-y-5 max-w-2xl">
      {stats.map((stat, i) => (
        <div key={i} className="grid grid-cols-3 gap-4 pb-4 border-b border-gray-50 last:border-0">
          <Field label="Label">
            <input
              value={stat.label}
              onChange={(e) => update(i, "label", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Value">
            <input
              type="number"
              value={stat.value}
              onChange={(e) => update(i, "value", Number(e.target.value))}
              className={inputClass}
            />
          </Field>
          <Field label="Suffix">
            <input
              value={stat.suffix}
              onChange={(e) => update(i, "suffix", e.target.value)}
              className={inputClass}
              placeholder="+"
            />
          </Field>
        </div>
      ))}
      <SaveButton onClick={() => onSave(stats)} />
    </div>
  );
}
