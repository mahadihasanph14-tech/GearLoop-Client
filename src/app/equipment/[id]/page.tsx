"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

type Equipment = {
  _id: string;
  name: string;
  category: string;
  location: string;
  rentalType: string;
  price: number;
  description: string;
  image: string;
  ownerName?: string;
  terms?: string;
  quantity: number;
};

export default function Details() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [item, setItem] = useState<Equipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [qty, setQty] = useState(1);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [busy, setBusy] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!id) return;

    let active = true;

    setLoading(true);
    setError("");

    api<{ item: Equipment }>(`/api/equipment/${id}`)
      .then((data) => {
        if (active) {
          if (!data.item) {
            setError("Equipment not found.");
          } else {
            setItem(data.item);
          }
        }
      })
      .catch((error: Error) => {
        if (active) {
          setError(error.message || "Unable to load equipment details.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!id || !session?.user) return;

    let active = true;

    api<{ items: Equipment[] }>("/api/favorites")
      .then((data) => {
        if (active) {
          const found = data.items?.some(
            (favorite) => String(favorite._id) === String(id),
          );

          setIsFavorite(Boolean(found));
        }
      })
      .catch(() => {
        // Favorite status remains unchanged if loading fails.
      });

    return () => {
      active = false;
    };
  }, [id, session?.user]);

  async function toggleFavorite() {
    if (!session?.user) {
      router.push(`/login?callbackUrl=/equipment/${id}`);
      return;
    }

    setFavoriteBusy(true);

    try {
      if (isFavorite) {
        await api(`/api/favorites/${id}`, {
          method: "DELETE",
        });

        setIsFavorite(false);
        toast.success("Removed from favorites");
      } else {
        await api(`/api/favorites/${id}`, {
          method: "POST",
        });

        setIsFavorite(true);
        toast.success("Added to favorites");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Favorite update failed",
      );
    } finally {
      setFavoriteBusy(false);
    }
  }

  async function book() {
    if (!session?.user) {
      router.push(`/login?callbackUrl=/equipment/${id}`);
      return;
    }

    if (!start || !end) {
      toast.error("Please select rental start and end dates.");
      return;
    }

    if (new Date(end) <= new Date(start)) {
      toast.error("End date must be after start date.");
      return;
    }

    if (!Number.isInteger(qty) || qty < 1) {
      toast.error("Please enter a valid quantity.");
      return;
    }

    if (qty > item!.quantity) {
      toast.error("Requested quantity is not available.");
      return;
    }

    if (!phone.trim() || !address.trim()) {
      toast.error("Please enter your contact number and delivery address.");
      return;
    }

    setBusy(true);

    try {
      const response = await api<{ url: string }>(
        "/api/bookings/checkout",
        {
          method: "POST",
          body: JSON.stringify({
            equipmentId: id,
            startDate: start,
            endDate: end,
            quantity: qty,
            phone: phone.trim(),
            address: address.trim(),
            notes: notes.trim(),
          }),
        },
      );

      if (!response.url) {
        throw new Error("Checkout URL was not returned.");
      }

      window.location.href = response.url;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Checkout failed",
      );
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="container empty">
        Loading equipment details...
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="container empty">
        <h2>Equipment unavailable</h2>
        <p>{error || "This equipment could not be found."}</p>
        <button
          className="button"
          type="button"
          onClick={() => router.push("/equipment")}
        >
          Browse Equipment
        </button>
      </div>
    );
  }

  return (
    <div className="container detail-grid">
      {item.image && !imageError ? (
        <img
          src={item.image}
          alt={item.name}
          onError={() => setImageError(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            borderRadius: 12,
          }}
        />
      ) : (
        <div
          className="empty"
          style={{
            minHeight: 300,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Equipment image unavailable
        </div>
      )}

      <section>
        <span className="eyebrow">{item.category}</span>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <h1>{item.name}</h1>

          <button
            type="button"
            onClick={toggleFavorite}
            disabled={favoriteBusy}
            aria-label={
              isFavorite ? "Remove from favorites" : "Add to favorites"
            }
            title={
              isFavorite ? "Remove from favorites" : "Add to favorites"
            }
            style={{
              border: "1px solid var(--line)",
              borderRadius: 12,
              background: "var(--surface)",
              color: "var(--accent)",
              fontSize: 26,
              cursor: favoriteBusy ? "wait" : "pointer",
              padding: "6px 14px",
            }}
          >
            {favoriteBusy ? "..." : isFavorite ? "♥" : "♡"}
          </button>
        </div>

        <p className="muted">
          {item.location} · {item.rentalType} rental
        </p>

        <h2 style={{ color: "var(--accent)" }}>
          ${item.price}{" "}
          <small className="muted">/ {item.rentalType}</small>
        </h2>

        <p>{item.description}</p>

        <div className="panel">
          <b>Owner</b>
          <p className="muted">{item.ownerName || "GearLoop owner"}</p>

          <b>Rental terms</b>
          <p className="muted">
            {item.terms ||
              "Handle equipment responsibly and return it on the agreed date."}
          </p>

          Available quantity: {item.quantity}
        </div>

        <h2>Book this equipment</h2>

        <div className="form-row">
          <label htmlFor="start-date">Start date</label>
          <input
            id="start-date"
            className="field"
            type="date"
            min={new Date().toISOString().split("T")[0]}
            value={start}
            disabled={busy}
            onChange={(event) => setStart(event.target.value)}
          />
        </div>

        <div className="form-row">
          <label htmlFor="end-date">End date</label>
          <input
            id="end-date"
            className="field"
            type="date"
            value={end}
            min={start || undefined}
            disabled={busy}
            onChange={(event) => setEnd(event.target.value)}
          />
        </div>

        <div className="form-row">
          <label htmlFor="quantity">Quantity</label>
          <input
            id="quantity"
            className="field"
            type="number"
            min="1"
            max={item.quantity}
            value={qty}
            disabled={busy}
            onChange={(event) =>
              setQty(Math.max(1, Number(event.target.value)))
            }
          />
        </div>

        <div className="form-row">
          <label htmlFor="phone">Contact number</label>
          <input
            id="phone"
            className="field"
            type="tel"
            value={phone}
            disabled={busy}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>

        <div className="form-row">
          <label htmlFor="address">Delivery address</label>
          <input
            id="address"
            className="field"
            type="text"
            value={address}
            disabled={busy}
            onChange={(event) => setAddress(event.target.value)}
          />
        </div>

        <div className="form-row">
          <label htmlFor="notes">Additional notes</label>
          <textarea
            id="notes"
            className="field"
            value={notes}
            disabled={busy}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>

        <button
          className="button"
          type="button"
          disabled={busy || item.quantity < 1}
          onClick={book}
        >
          {busy ? "Preparing checkout..." : "Book & Pay with Stripe"}
        </button>
      </section>
    </div>
  );
}