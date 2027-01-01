"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";

const initialForm = {
  name: "",
  description: "",
  category: "",
  location: "",
  image: "",
  rentalType: "Daily",
  price: "",
  quantity: "1",
};

export default function AddEquipmentPage() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState(false);

  function updateField(
    field: keyof typeof initialForm,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (field === "image") {
      setImageError(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    const name = form.name.trim();
    const description = form.description.trim();
    const location = form.location.trim();
    const price = Number(form.price);
    const quantity = Number(form.quantity);

    if (name.length < 3) {
      toast.error("Equipment name must contain at least 3 characters.");
      return;
    }

    if (description.length < 10) {
      toast.error("Description must contain at least 10 characters.");
      return;
    }

    if (!form.category || !location || !form.image.trim()) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Enter a valid rental price.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      toast.error("Quantity must be a whole number greater than zero.");
      return;
    }

    if (imageError) {
      toast.error("Please provide a valid equipment image URL.");
      return;
    }

    try {
      setSaving(true);

      await api("/api/equipment", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          name,
          description,
          location,
          image: form.image.trim(),
          price,
          quantity,
        }),
      });

      toast.success("Equipment submitted for admin approval!");

      setForm(initialForm);
      router.push("/dashboard/my-equipment");
    } catch (error) {
      console.error("Add equipment error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Could not add equipment. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-orange-400 disabled:opacity-60";

  const inputStyle = {
    background: "var(--bg)",
    borderColor: "var(--line)",
    color: "var(--text)",
  };

  return (
    <DashboardShell
      title="Add Equipment"
      description="Create a new equipment listing for admin approval."
    >
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-4xl space-y-6"
      >
        <div
          className="rounded-2xl border p-6 sm:p-8"
          style={{
            background: "var(--surface)",
            borderColor: "var(--line)",
          }}
        >
          <div className="mb-6">
            <h2
              className="text-xl font-bold"
              style={{ color: "var(--text)" }}
            >
              Equipment Information
            </h2>

            <p
              className="mt-1 text-sm"
              style={{ color: "var(--muted)" }}
            >
              Provide accurate information about your equipment.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="equipment-name"
                className="mb-2 block text-sm font-semibold"
                style={{ color: "var(--text)" }}
              >
                Equipment Name *
              </label>

              <input
                id="equipment-name"
                required
                minLength={3}
                maxLength={120}
                value={form.name}
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
                placeholder="e.g. Canon EOS 200D Camera"
                className={inputClass}
                style={inputStyle}
                disabled={saving}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="equipment-description"
                className="mb-2 block text-sm font-semibold"
                style={{ color: "var(--text)" }}
              >
                Description *
              </label>

              <textarea
                id="equipment-description"
                required
                minLength={10}
                rows={4}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe your equipment..."
                className={inputClass}
                style={inputStyle}
                disabled={saving}
              />
            </div>

            <div>
              <label
                htmlFor="equipment-category"
                className="mb-2 block text-sm font-semibold"
                style={{ color: "var(--text)" }}
              >
                Category *
              </label>

              <select
                id="equipment-category"
                required
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                className={inputClass}
                style={inputStyle}
                disabled={saving}
              >
                <option value="">Select category</option>
                <option value="Electronics">Electronics</option>
                <option value="Camera">Camera</option>
                <option value="Tools">Tools</option>
                <option value="Vehicles">Vehicles</option>
                <option value="Sports">Sports</option>
                <option value="Furniture">Furniture</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="equipment-location"
                className="mb-2 block text-sm font-semibold"
                style={{ color: "var(--text)" }}
              >
                Location *
              </label>

              <input
                id="equipment-location"
                required
                value={form.location}
                onChange={(event) =>
                  updateField("location", event.target.value)
                }
                placeholder="e.g. Dhaka, Bangladesh"
                className={inputClass}
                style={inputStyle}
                disabled={saving}
              />
            </div>

            <div>
              <label
                htmlFor="rental-type"
                className="mb-2 block text-sm font-semibold"
                style={{ color: "var(--text)" }}
              >
                Rental Type *
              </label>

              <select
                id="rental-type"
                value={form.rentalType}
                onChange={(event) =>
                  updateField("rentalType", event.target.value)
                }
                className={inputClass}
                style={inputStyle}
                disabled={saving}
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="equipment-price"
                className="mb-2 block text-sm font-semibold"
                style={{ color: "var(--text)" }}
              >
                Rental Price *
              </label>

              <input
                id="equipment-price"
                required
                type="number"
                min="1"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  updateField("price", event.target.value)
                }
                placeholder="e.g. 500"
                className={inputClass}
                style={inputStyle}
                disabled={saving}
              />
            </div>

            <div>
              <label
                htmlFor="equipment-quantity"
                className="mb-2 block text-sm font-semibold"
                style={{ color: "var(--text)" }}
              >
                Available Quantity *
              </label>

              <input
                id="equipment-quantity"
                required
                type="number"
                min="1"
                step="1"
                value={form.quantity}
                onChange={(event) =>
                  updateField("quantity", event.target.value)
                }
                className={inputClass}
                style={inputStyle}
                disabled={saving}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="equipment-image"
                className="mb-2 block text-sm font-semibold"
                style={{ color: "var(--text)" }}
              >
                Image URL *
              </label>

              <input
                id="equipment-image"
                required
                type="url"
                value={form.image}
                onChange={(event) =>
                  updateField("image", event.target.value)
                }
                placeholder="https://example.com/image.jpg"
                className={inputClass}
                style={inputStyle}
                disabled={saving}
              />
            </div>
          </div>

          {form.image && (
            <div className="mt-5">
              <p
                className="mb-2 text-sm font-semibold"
                style={{ color: "var(--text)" }}
              >
                Image Preview
              </p>

              {!imageError ? (
                <img
                  src={form.image}
                  alt="Equipment preview"
                  onError={() => setImageError(true)}
                  className="h-48 w-full rounded-xl border object-cover sm:w-72"
                  style={{ borderColor: "var(--line)" }}
                />
              ) : (
                <p className="text-sm text-red-500">
                  Unable to load this image. Check the URL.
                </p>
              )}
            </div>
          )}
        </div>

        <div
          className="flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center"
          style={{
            background: "var(--surface)",
            borderColor: "var(--line)",
          }}
        >
          <div>
            <p
              className="font-semibold"
              style={{ color: "var(--text)" }}
            >
              Admin Approval Required
            </p>

            <p
              className="mt-1 text-sm"
              style={{ color: "var(--muted)" }}
            >
              Your listing will remain pending until approved.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl px-7 py-3 font-bold text-white transition hover:opacity-90 disabled:opacity-50"
            style={{ background: "var(--accent)" }}
          >
            {saving ? "Submitting..." : "Submit Equipment →"}
          </button>
        </div>
      </form>
    </DashboardShell>
  );
}