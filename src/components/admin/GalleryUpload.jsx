import { useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { validateImageFile } from "../../utils/imageUpload";
import { uploadImages } from "../../api/client";

export default function GalleryUpload({ label, hint, value = [], onChange }) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFiles = async (fileList) => {
    if (!fileList?.length) return;

    const files = Array.from(fileList);
    for (const file of files) {
      const validationError = validateImageFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setError("");
    setLoading(true);

    try {
      const urls = await uploadImages(files);
      onChange([...value, ...urls]);
    } catch (err) {
      setError(err.message || "Upload failed. Is the server running?");
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeImage = (index) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div>
      {label && (
        <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
          {label}
        </label>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          {value.map((src, i) => (
            <div key={i} className="relative group rounded-sm overflow-hidden border border-gray-200 aspect-[4/3]">
              <img src={src} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-sm opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={loading}
        className="w-full border-2 border-dashed border-gray-200 rounded-sm p-6 flex items-center justify-center gap-2 hover:border-gold hover:bg-gold/5 transition-colors disabled:opacity-50"
      >
        {loading ? (
          <span className="text-sm text-gray-500">Uploading to server...</span>
        ) : (
          <>
            <Plus className="w-4 h-4 text-gold" />
            <span className="text-sm font-medium text-navy">
              {value.length ? "Add More Images" : "Upload Gallery Images"}
            </span>
            <span className="text-xs text-gray-400">(JPG / PNG)</span>
          </>
        )}
      </button>

      {error && <p className="text-red-600 text-xs mt-2">{error}</p>}
      {hint && !error && <p className="text-gray-400 text-xs mt-2">{hint}</p>}
    </div>
  );
}
