import type { Attachment } from "@/types";
import { uid } from "./format";

const MAX_FILE_BYTES = 8 * 1024 * 1024;

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Unable to read file"));
    reader.readAsDataURL(file);
  });
}

/** Downscale an image to keep localStorage usage reasonable. */
export async function resizeImage(file: File, maxSize = 1280, quality = 0.82): Promise<string> {
  const dataUrl = await readAsDataUrl(file);
  if (file.type === "image/svg+xml" || file.type === "image/gif") return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/** Square avatar crop, small enough for storage. */
export async function fileToAvatar(file: File, size = 256): Promise<string> {
  const dataUrl = await readAsDataUrl(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("That file isn't a valid image"));
    img.src = dataUrl;
  });
}

export interface AttachmentResult {
  attachments: Attachment[];
  errors: string[];
}

export async function filesToAttachments(files: File[]): Promise<AttachmentResult> {
  const attachments: Attachment[] = [];
  const errors: string[] = [];
  for (const file of files) {
    if (file.size > MAX_FILE_BYTES) {
      errors.push(`${file.name} is larger than 8 MB`);
      continue;
    }
    try {
      const isImage = file.type.startsWith("image/");
      const dataUrl = isImage ? await resizeImage(file) : await readAsDataUrl(file);
      attachments.push({
        id: uid("att"),
        kind: isImage ? "image" : "file",
        name: file.name,
        size: file.size,
        mime: file.type || "application/octet-stream",
        dataUrl,
      });
    } catch {
      errors.push(`Couldn't read ${file.name}`);
    }
  }
  return { attachments, errors };
}

export function downloadAttachment(att: { name: string; dataUrl?: string; src?: string }) {
  const href = att.dataUrl ?? att.src;
  if (!href) return;
  const a = document.createElement("a");
  a.href = href;
  a.download = att.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
