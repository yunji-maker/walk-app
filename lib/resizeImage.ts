const MAX_EDGE = 1024;
const JPEG_QUALITY = 0.85;

export interface ResizedImage {
  blob: Blob;
  base64: string; // data: 접두사 없이
  mimeType: string;
  width: number;
  height: number;
}

/** 업로드 전 클라이언트에서 긴 변 1024px로 리사이즈한다 (PRD §④). */
export async function resizeImage(file: File): Promise<ResizedImage> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const targetW = Math.max(1, Math.round(bitmap.width * scale));
  const targetH = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D 캔버스를 생성하지 못했습니다.");
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("이미지 인코딩에 실패했습니다."))),
      "image/jpeg",
      JPEG_QUALITY,
    );
  });

  const base64 = await blobToBase64(blob);

  return { blob, base64, mimeType: "image/jpeg", width: targetW, height: targetH };
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = () => reject(reader.error ?? new Error("이미지를 읽지 못했습니다."));
    reader.readAsDataURL(blob);
  });
}
