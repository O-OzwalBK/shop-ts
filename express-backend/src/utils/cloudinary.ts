import { createHash } from "node:crypto";
import "dotenv/config";
import type { UploadSignature } from "@catalog/shared"

export function createUploadSignature(): UploadSignature {
  const {
    CLOUDINARY_CLOUD_NAME: cloudName,
    CLOUDINARY_API_KEY: apiKey,
    CLOUDINARY_API_SECRET: apiSecret,
  } = process.env;

  if (!cloudName || !apiKey || !apiSecret)
    throw new Error("Cloudinary env vars missing");

  const paramsToSign = {
    asset_folder: "products",
    timestamp: String(Math.floor(Date.now() / 1000)),
    transformation: "c_limit,w_1600,h_1600,q_auto:good",
  };

  let nameValuePairs: string[] = [];
  for (const [key, value] of Object.entries(paramsToSign)) {
    nameValuePairs.push(`${key}=${value}`);
  }

  const stringToSign = nameValuePairs.sort().join("&");

  const signature = createHash("sha1")
    .update(stringToSign + apiSecret)
    .digest("hex");
  console.log(signature);

  return { cloudName, apiKey, signature, paramsToSign };
}

// only for image migration
export async function uploadToCloudinary(image: string) {
  const { cloudName, apiKey, signature, paramsToSign } =
    createUploadSignature();

  const form = new FormData();
  for (const [key, value] of Object.entries({
    ...paramsToSign,
    image,
    api_key: apiKey,
    signature,
  })) {
    form.append(key, value);
  }

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: form,
    },
  );

  if (!response.ok)
    throw new Error(`Cloudinary: ${response.status} ${await response.text()}`);
  return ((await response.json()) as { secure_url: string }).secure_url;
}
