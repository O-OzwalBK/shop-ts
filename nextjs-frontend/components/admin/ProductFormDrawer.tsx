"use client";

import { createProduct, updateProduct } from "@/lib/api";
import { uploadProductImage } from "@/lib/upload";
import { CreateProductInput, Product } from "@catalog/shared";
import { Check, Loader2, UploadCloud, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRef, useState } from "react";

type ProductFormDrawerProps = {
  product: Product | null;
  onClose: () => void;
  onSave: () => void;
};

const INITIAL_FORM_STATE: CreateProductInput = {
  name: "",
  category: "Footwear",
  price: 0,
  stock: 0,
  shortDescription: "",
  longDescription: "",
  imageUrl: "",
  rating: 0.0,
};

function toFormData(product: Product | null): CreateProductInput {
  if (!product) return INITIAL_FORM_STATE;
  return {
    name: product.name,
    slug: product.slug,
    category: product.category,
    price: Number(product.price),
    stock: product.stock,
    shortDescription: product.shortDescription,
    longDescription: product.longDescription,
    imageUrl: product.imageUrl,
    rating: Number(product.rating),
  };
}

export default function ProductFormDrawer({
  product,
  onClose,
  onSave,
}: ProductFormDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<CreateProductInput>(() =>
    toFormData(product),
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: session } = useSession();

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const image = e.target.files?.[0];
    if (image) {
      if (image.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      setImageFile(image);
      setFormData((prev) => ({
        ...prev,
        imageUrl: URL.createObjectURL(image),
      }));
    }
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const token = (session as any)?.backendToken || "";

    if (!formData.name || !formData.imageUrl) {
      alert("Please fill in all required fields and upload an image.");
      return;
    }

    let { imageUrl } = formData;

    setIsSubmitting(true);
    try {
      if (imageFile) {
        imageUrl = await uploadProductImage(token, imageFile);
        setFormData((prev) => ({ ...prev, imageUrl }));
        setImageFile(null);
      }

      const payload = {
        ...formData,
        imageUrl,
        stock: Number(formData.stock),
        price: Number(formData.price),
      };

      if (product) {
        // 2. Strip system fields that shouldn't be patched
        const { productId, createdAt, slug, ...updatePayload } = payload as any;
        await updateProduct(token, product.productId, updatePayload);
      } else {
        const generatedSlug = formData.name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "");

        await createProduct(token, { ...payload, slug: generatedSlug });
      }

      onSave();
    } catch (err: any) {
      alert(err.message || "Failed to save product");
    } finally {
      setIsSubmitting(false);
    }
  };
  console.count("drawer was rerendered.");

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full">
      <div className="flex justify-between items-center p-6 border-b border-gray-100">
        <h2 className="text-lg font-bold text-gray-900">
          {product ? "Edit Product" : "Add New Product"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 overflow-y-auto flex-1 space-y-5">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Product Name
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Cloud Runner Low"
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900/10"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10"
          >
            <option value="Footwear">Footwear</option>
            <option value="Audio">Audio</option>
            <option value="Bags">Bags</option>
            <option value="Wearables">Wearables</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Price ($)
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.price || ""}
              onChange={(e) =>
                setFormData({ ...formData, price: Number(e.target.value) })
              }
              placeholder="0.00"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900/10"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Stock Qty
            </label>
            <input
              type="number"
              required
              value={formData.stock || ""}
              onChange={(e) =>
                setFormData({ ...formData, stock: Number(e.target.value) })
              }
              placeholder="0"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900/10"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Short Description
          </label>
          <textarea
            required
            value={formData.shortDescription}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                shortDescription: e.target.value,
              }))
            }
            placeholder="Short product description..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900/10 resize-none"
          />
        </div>

        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageFileChange}
          accept="image/*"
          className="hidden"
        />

        {/* Drag & Drop Upload Zone */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Product Image
          </label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer flex flex-col items-center justify-center gap-2 relative overflow-hidden"
          >
            {formData.imageUrl ? (
              <div className="relative group w-full flex flex-col items-center">
                <img
                  src={formData.imageUrl}
                  alt="Preview"
                  className="h-32 object-contain rounded-lg border border-gray-200"
                />
                <span className="text-xs text-gray-500 mt-2 underline">
                  Click to change image
                </span>
              </div>
            ) : (
              <>
                <UploadCloud className="w-6 h-6 text-gray-400" />
                <span className="text-xs text-gray-500">
                  Drag & drop or click to upload
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 border-t border-gray-100 bg-white">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gray-900 hover:bg-gray-800 text-white py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Check className="w-4 h-4" /> Save Product
            </>
          )}
        </button>
      </div>
    </form>
  );
}
