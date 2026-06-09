import { useRef, useState } from "react";
import { Upload, X, ImageIcon } from "lucide-react";
import { validateImageFile } from "../../utils/imageUpload";
import { uploadImage } from "../../api/client";

export default function ImageUpload({
  label,
  hint,
  value,
  onChange,
  required = false,
}) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFiles = async (fileList) => {
    const file = fileList?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err.message || "Upload failed. Is the server running?");
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = () => {
    onChange("");
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      {label && (
        <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {value ? (
        <div className="relative group rounded-sm overflow-hidden border border-gray-200">
          <img src={value} alt="Preview" className="w-full max-h-52 object-cover" />
          <div className="absolute inset-0 bg-navy/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-4 py-2 bg-white text-navy text-xs font-semibold rounded-sm hover:bg-gold transition-colors"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="p-2 bg-red-500 text-white rounded-sm hover:bg-red-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="w-full border-2 border-dashed border-gray-200 rounded-sm p-8 flex flex-col items-center justify-center gap-3 hover:border-gold hover:bg-gold/5 transition-colors disabled:opacity-50"
        >
          {loading ? (
            <p className="text-sm text-gray-500">Uploading to server...</p>
          ) : (
            <>
              <div className="w-12 h-12 bg-navy/5 rounded-sm flex items-center justify-center">
                <Upload className="w-5 h-5 text-gold" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-navy">Click to upload image</p>
                <p className="text-xs text-gray-400 mt-1">JPG or PNG only · Max 5MB</p>
              </div>
            </>
          )}
        </button>
      )}

      {!value && (
        <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
          <ImageIcon className="w-3.5 h-3.5" />
          Accepted formats: .jpg, .jpeg, .png
        </div>
      )}

      {error && <p className="text-red-600 text-xs mt-2">{error}</p>}
      {hint && !error && <p className="text-gray-400 text-xs mt-2">{hint}</p>}
    </div>
  );
}
