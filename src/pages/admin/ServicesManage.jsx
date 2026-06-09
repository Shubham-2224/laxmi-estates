import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Save, X } from "lucide-react";
import { useServices } from "../../context/ServicesContext";
import ImageUpload from "../../components/admin/ImageUpload";

const inputClass =
  "w-full px-4 py-2.5 border border-gray-200 rounded-sm text-sm focus:border-gold transition-colors";

const emptyService = { title: "", description: "", icon: "" };

export default function ServicesManage() {
  const { section, services, updateSection, addService, updateService, deleteService } =
    useServices();
  const [sectionForm, setSectionForm] = useState(section);

  useEffect(() => {
    setSectionForm(section);
  }, [section]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyService);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const showMessage = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 2500);
  };

  const saveSection = async () => {
    setSaving(true);
    try {
      await updateSection(sectionForm);
      showMessage("Section heading saved!");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openAdd = () => {
    setEditing("new");
    setForm(emptyService);
  };

  const openEdit = (service) => {
    setEditing(service.id);
    setForm({ title: service.title, description: service.description, icon: service.icon || "" });
  };

  const handleSaveService = async () => {
    if (!form.title.trim()) {
      alert("Please enter a service title.");
      return;
    }
    setSaving(true);
    try {
      if (editing === "new") {
        await addService(form);
        showMessage("Service added!");
      } else {
        await updateService(editing, form);
        showMessage("Service updated!");
      }
      setEditing(null);
      setForm(emptyService);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await deleteService(id);
      showMessage("Service deleted.");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-navy">Manage Services</h1>
        <p className="text-gray-500 text-sm mt-1">
          Edit the services section shown on your website
        </p>
      </div>

      {message && (
        <p className="mb-4 text-green-600 text-sm bg-green-50 px-4 py-2 rounded-sm">{message}</p>
      )}

      {/* Section headings */}
      <div className="bg-white border border-gray-100 rounded-sm p-6 mb-8 space-y-4">
        <h2 className="font-semibold text-navy border-b border-gray-100 pb-3">
          Section Heading
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Subtitle
            </label>
            <input
              value={sectionForm.subtitle}
              onChange={(e) => setSectionForm({ ...sectionForm, subtitle: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Title
            </label>
            <input
              value={sectionForm.title}
              onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Description
            </label>
            <input
              value={sectionForm.description}
              onChange={(e) => setSectionForm({ ...sectionForm, description: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
        <button
          onClick={saveSection}
          disabled={saving}
          className="btn-primary flex items-center gap-2 !py-2.5"
        >
          <Save className="w-4 h-4" />
          Save Heading
        </button>
      </div>

      {/* Add / Edit form */}
      {editing && (
        <div className="bg-white border-2 border-gold/30 rounded-sm p-6 mb-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-navy">
              {editing === "new" ? "Add New Service" : "Edit Service"}
            </h2>
            <button onClick={() => setEditing(null)} className="text-gray-400 hover:text-navy">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Service Title
            </label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputClass}
              placeholder="e.g. Property Buying"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className={`${inputClass} resize-none`}
              placeholder="Describe this service..."
            />
          </div>

          <ImageUpload
            label="Service Icon Image"
            hint="Upload a JPG or PNG icon (optional). Shown in the card."
            value={form.icon}
            onChange={(url) => setForm({ ...form, icon: url })}
          />

          <button
            onClick={handleSaveService}
            disabled={saving}
            className="btn-navy flex items-center gap-2 !py-2.5"
          >
            <Save className="w-4 h-4" />
            {editing === "new" ? "Add Service" : "Save Changes"}
          </button>
        </div>
      )}

      {/* Services list */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-navy">Service Cards ({services.length})</h2>
        {!editing && (
          <button onClick={openAdd} className="btn-primary flex items-center gap-2 !py-2.5">
            <Plus className="w-4 h-4" />
            Add Service
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((service) => (
          <div
            key={service.id}
            className="bg-white border border-gray-100 rounded-sm p-6 hover:border-gold/30 transition-colors"
          >
            <div className="w-12 h-12 rounded-sm bg-navy flex items-center justify-center mb-4 overflow-hidden">
              {service.icon ? (
                <img src={service.icon} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-5 h-5 bg-gold/30 rounded-sm" />
              )}
            </div>
            <h3 className="font-semibold text-navy mb-2">{service.title}</h3>
            <p className="text-gray-500 text-sm line-clamp-3 mb-4">{service.description}</p>
            <div className="flex gap-2">
              <button
                onClick={() => openEdit(service)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold uppercase bg-navy text-white rounded-sm hover:bg-navy-light transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                onClick={() => handleDelete(service.id, service.title)}
                className="p-2 border border-gray-200 rounded-sm text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
