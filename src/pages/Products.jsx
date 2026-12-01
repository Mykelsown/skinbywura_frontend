import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { fetchProducts } from "../lib/api.js";
import "./Products.css";

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [sort, setSort] = useState("featured");
  // null means "no cap": the slider follows the most expensive product in the catalogue.
  const [maxPriceChoice, setMaxPriceChoice] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const query = searchParams.get("q") || "";

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setCategory(cat);
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const data = await fetchProducts();
        if (active) {
          setProducts(data);
          setLoadError("");
        }
      } catch (error) {
        console.error("Failed to load products", error);
        if (active) {
          setProducts([]);
          setLoadError(error.message || "Unable to load products");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const priceCeiling = useMemo(() => {
    const top = products.reduce((m, p) => Math.max(m, p.price), 0);
    return Math.max(1000, Math.ceil(top / 500) * 500);
  }, [products]);
  const maxPrice = maxPriceChoice === null ? priceCeiling : Math.min(maxPriceChoice, priceCeiling);

  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.price <= maxPrice);
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.includes(q))
      );
    }
    switch (sort) {
      case "price-low":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }
    return list;
  }, [products, category, sort, maxPrice, query]);

  function selectCategory(cat) {
    setCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === "All") next.delete("category");
    else next.set("category", cat);
    setSearchParams(next, { replace: true });
  }

  return (
    <div className="section products-page">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Full catalogue</span>
          <h2>{query ? `Results for "${query}"` : "Shop everything"}</h2>
          <p>Filter by category, skin concern or budget, and let your routine pick itself.</p>
        </div>

        <div className="products-toolbar">
          <button className="btn btn-sm btn-outline filter-toggle" onClick={() => setFilterOpen((s) => !s)}>
            Filters {filterOpen ? "▲" : "▼"}
          </button>
          <div className="sort-control">
            <label htmlFor="sort">Sort</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={filterOpen ? "products-layout filters-open" : "products-layout"}>
          <aside className="filters-panel">
            <h4>Category</h4>
            <ul className="filter-list">
              {categories.map((c) => (
                <li key={c}>
                  <button
                    className={c === category ? "filter-pill active" : "filter-pill"}
                    onClick={() => selectCategory(c)}
                  >
                    {c}
                  </button>
                </li>
              ))}
            </ul>

            <h4>Max price</h4>
            <input
              type="range"
              min="0"
              max={priceCeiling}
              step="500"
              value={maxPrice}
              onChange={(e) => setMaxPriceChoice(Number(e.target.value))}
            />
            <p className="filter-price-label">Up to ₦{maxPrice.toLocaleString()}</p>
          </aside>

          <div className="products-results">
            {loading ? (
              <div className="empty-state">
                <h3>Loading products...</h3>
              </div>
            ) : loadError ? (
              <div className="empty-state" role="alert">
                <h3>We couldn't load the shop</h3>
                <p>{loadError}</p>
                <p>Please refresh the page in a moment.</p>
              </div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <h3>New products are on the way</h3>
                <p>The shop is being stocked. Please check back soon.</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <h3>No products match yet</h3>
                <p>Try widening your price range or picking a different category.</p>
              </div>
            ) : (
              <div className="grid-products">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
