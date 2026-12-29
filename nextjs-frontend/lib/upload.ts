import { getUploadSignature } from "./api";

export async function uploadProductImage(token: string, file: File) {
  const { cloudName, apiKey, signature, paramsToSign } =
    await getUploadSignature(token);

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", apiKey);
  form.append("signature", signature);
  for (const [key, value] of Object.entries(paramsToSign))
    form.append(key, value);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: form,
    },
  );
  if (!response.ok) throw new Error("Image upload failed");

  const body: { secure_url: string } = await response.json();
  return body.secure_url;
}
