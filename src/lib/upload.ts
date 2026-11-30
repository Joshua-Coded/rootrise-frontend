// lib/upload.ts - signed browser upload of a supporting document to Cloudinary

export class UploadUnavailableError extends Error {}

export async function uploadDocument(file: File): Promise<string> {
  const signResponse = await fetch('/api/cloudinary/signature');
  if (signResponse.status === 503) {
    throw new UploadUnavailableError('Document upload is not configured. Paste a link to the document instead.');
  }
  if (!signResponse.ok) {
    throw new Error('Could not prepare the upload');
  }
  const { signature, timestamp, folder, apiKey, cloudName } = await signResponse.json();

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: 'POST',
    body: form,
  });
  const result = await uploadResponse.json();
  if (!uploadResponse.ok || !result.secure_url) {
    throw new Error(result.error?.message ?? 'Upload failed');
  }
  return result.secure_url as string;
}
