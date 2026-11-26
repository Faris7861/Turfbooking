import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../../../components/user/navbar/Navbar";
import Footer from "../../../components/common/footer/Footer";
import useFetch from "../../../hooks/useFetch";
import SearchField from "../../../components/user/searchField/SearchField";
import SearchItem from "../../../components/user/searchItem/SearchItem";
import "./search.css";

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("search") || "";
  const [query, setQuery] = useState(initialQuery);
  const [appliedQuery, setAppliedQuery] = useState(initialQuery);
  const [selectedCity, setSelectedCity] = useState("all");
  const [sortBy, setSortBy] = useState("rating");

  const { data, loading, error } = useFetch("/api/turfs");
  const allTurfs = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const cities = useMemo(() => {
    const set = new Set(
      allTurfs
        .map((t) => t.city?.trim())
        .filter(Boolean)
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allTurfs]);

  const filteredTurfs = useMemo(() => {
    const q = appliedQuery.trim().toLowerCase();
    const list = allTurfs.filter((t) => {
      const matchesQuery =
        !q ||
        t.name?.toLowerCase().includes(q) ||
        t.city?.toLowerCase().includes(q) ||
        t.address?.toLowerCase().includes(q);
      const matchesCity =
        selectedCity === "all" ||
        t.city?.toLowerCase() === selectedCity.toLowerCase();
      return matchesQuery && matchesCity;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") {
        return Number(a.hourly_rate || 0) - Number(b.hourly_rate || 0);
      }
      if (sortBy === "price_desc") {
        return Number(b.hourly_rate || 0) - Number(a.hourly_rate || 0);
      }
      return Number(b.rating || 0) - Number(a.rating || 0);
    });
  }, [allTurfs, appliedQuery, selectedCity, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedQuery(query);
    if (query.trim()) {
      setSearchParams({ search: query.trim() });
    } else {
      setSearchParams({});
    }
  };

  const handleReset = () => {
    setQuery("");
    setAppliedQuery("");
    setSelectedCity("all");
    setSortBy("rating");
    setSearchParams({});
  };

  return (
    <div className="page-shell">
      <Navbar />

      <main className="page-main">
        <div className="search-header">
          <div>
            <h1 className="search-title">Explore Football Turfs</h1>
            <p className="search-subtitle">
              Search venues by name or location and pick your preferred hourly slot.
            </p>
          </div>
          <span className="search-count">
            {filteredTurfs.length} {filteredTurfs.length === 1 ? "venue" : "venues"} found
          </span>
        </div>

        <div className="search-toolbar card">
          <SearchField
            query={query}
            setQuery={(val) => {
              setQuery(val);
              setAppliedQuery(val);
            }}
            onSubmit={handleSearchSubmit}
          />

          <div className="search-filters">
            <select
              className="filter-select"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              aria-label="Filter by city"
            >
              <option value="all">All Cities</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort turfs"
            >
              <option value="rating">Top Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            {(appliedQuery || selectedCity !== "all") && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleReset}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {loading && <p className="muted-msg">Loading turfs...</p>}
        {error && <div className="alert alert-error">Error loading turfs: {error}</div>}

        {!loading && !error && filteredTurfs.length === 0 && (
          <div className="empty-state">
            <h3>No matching turfs found</h3>
            <p>Try adjusting your search keywords or clearing the city filter.</p>
            <button type="button" className="btn btn-primary" onClick={handleReset}>
              Show All Turfs
            </button>
          </div>
        )}

        <div className="search-results">
          {!loading &&
            filteredTurfs.map((item) => <SearchItem item={item} key={item.id} />)}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Search;
