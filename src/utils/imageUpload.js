const ALLOWED_TYPES = ["image/jpeg", "image/png"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png"];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

export function validateImageFile(file) {
  if (!file) return "No file selected.";

  const name = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));
  const hasValidType = ALLOWED_TYPES.includes(file.type);

  if (!hasValidExt && !hasValidType) {
    return "Only JPG and PNG files are allowed.";
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return "Image must be smaller than 5MB.";
  }

  return null;
}

export function processImageFile(file) {
  const error = validateImageFile(file);
  if (error) return Promise.reject(new Error(error));

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const maxWidth = 1400;
      let { width, height } = img;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      const isPng =
        file.type === "image/png" || file.name.toLowerCase().endsWith(".png");

      resolve(
        isPng
          ? canvas.toDataURL("image/png")
          : canvas.toDataURL("image/jpeg", 0.85)
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to read image. Please try another file."));
    };

    img.src = objectUrl;
  });
}

export async function processImageFiles(files) {
  const results = [];
  for (const file of files) {
    const dataUrl = await processImageFile(file);
    results.push(dataUrl);
  }
  return results;
}
