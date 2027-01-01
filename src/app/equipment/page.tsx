"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { EquipmentCard } from "@/components/equipment-card";

const categories = [
  "Electronics",
  "Camera",
  "Tools",
  "Vehicles",
  "Sports",
  "Furniture",
  "Other",
];

const ITEMS_PER_PAGE = 15;

export default function EquipmentPage() {
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [availability, setAvailability] = useState("");
  const [sort, setSort] = useState("recent");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        search: q,
        category,
        rentalType: type,
        availability,
        sort,
        page: String(page),
        limit: String(ITEMS_PER_PAGE),
      });

      api<{
        items: any[];
        total: number;
        pages: number;
        page: number;
      }>(`/api/equipment?${params}`)
        .then((data) => {
          if (active) {
            setItems(data.items || []);
            setTotal(data.total || 0);
            setPages(data.pages || 0);
          }
        })
        .catch(() => {
          if (active) {
            setItems([]);
            setTotal(0);
            setPages(0);
            setError("Unable to load equipment. Please try again.");
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [q, category, type, availability, sort, page]);

  const resetFilters = () => {
    setQ("");
    setCategory("");
    setType("");
    setAvailability("");
    setSort("recent");
    setPage(1);
  };

  const changePage = (newPage: number) => {
    if (newPage < 1 || newPage > pages) return;
    setPage(newPage);
  };

  const getPageNumbers = () => {
    const visiblePages: number[] = [];

    const start = Math.max(1, Math.min(page - 1, pages - 3));
    const end = Math.min(pages, start + 3);

    for (let i = start; i <= end; i++) {
      visiblePages.push(i);
    }

    return visiblePages;
  };

  return (
    <main className="container">
      <div className="page-top">
        <span className="eyebrow">GEARLOOP MARKETPLACE</span>
        <h1>Find the perfect equipment</h1>
        <p className="muted">
          Rent cameras, laptops, cars, sound systems and more across Bangladesh.
        </p>
      </div>

      <section className="filters">
        <input
          type="search"
          placeholder="Search equipment or location..."
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          aria-label="Search equipment"
        />

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by rental period"
        >
          <option value="">Any rental period</option>
          <option value="Daily">Daily</option>
          <option value="Weekly">Weekly</option>
          <option value="Monthly">Monthly</option>
        </select>

        <select
          value={availability}
          onChange={(e) => {
            setAvailability(e.target.value);
            setPage(1);
          }}
          aria-label="Filter availability"
        >
          <option value="">Any availability</option>
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          aria-label="Sort equipment"
        >
          <option value="recent">Recently added</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Available equipment</h2>
            <p className="muted">
              {loading ? "Finding equipment..." : `${total} listings found`}
            </p>
          </div>

          <button className="button" type="button" onClick={resetFilters}>
            Reset filters
          </button>
        </div>

        {loading ? (
          <div className="empty">Loading equipment...</div>
        ) : error ? (
          <div className="empty">{error}</div>
        ) : items.length > 0 ? (
          <>
            <div className="equipment-grid">
              {items.map((item) => (
                <EquipmentCard key={item._id} item={item} />
              ))}
            </div>

            {pages > 1 && (
              <nav className="pagination" aria-label="Equipment pagination">
                <button
                  className="pagination-button"
                  onClick={() => changePage(page - 1)}
                  disabled={page === 1}
                >
                  Previous
                </button>

                {getPageNumbers().map((number) => (
                  <button
                    key={number}
                    className={`pagination-button ${
                      page === number ? "active" : ""
                    }`}
                    onClick={() => changePage(number)}
                    aria-current={page === number ? "page" : undefined}
                  >
                    {number}
                  </button>
                ))}

                {pages > 4 && page < pages - 2 && (
                  <>
                    <span className="pagination-dots">...</span>
                    <button
                      className="pagination-button"
                      onClick={() => changePage(pages)}
                    >
                      {pages}
                    </button>
                  </>
                )}

                <button
                  className="pagination-button"
                  onClick={() => changePage(page + 1)}
                  disabled={page === pages}
                >
                  Next
                </button>
              </nav>
            )}
          </>
        ) : (
          <div className="empty">
            No approved equipment found. Try changing your search or filters.
          </div>
        )}
      </section>
    </main>
  );
}
