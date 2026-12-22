import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ArtworkCard from "./components/ArtworkCard";
import ArtworkForm from "./components/ArtworkForm";
import { INITIAL_ARTWORKS } from "./data/artworks";
import {
  DEPARTMENTS,
  PAGE_SIZE,
  STATUSES,
  loadStoredArtworks,
  logAnalytics,
  sanitizeInput,
  saveStoredArtworks
} from "./utils/catalog";

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export default function App({ syncDelayMs = 220 }) {
  const [artworks, setArtworks] = useState([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [simulateSlow3g, setSimulateSlow3g] = useState(false);
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [connectionWarning, setConnectionWarning] = useState(false);

  const sentinelRef = useRef(null);

  const effectiveDelay = useMemo(
    () => (simulateSlow3g ? Math.max(syncDelayMs, 1200) : syncDelayMs),
    [simulateSlow3g, syncDelayMs]
  );

  const checkOffline = useCallback(() => {
    const navigatorOffline = typeof navigator !== "undefined" && navigator.onLine === false;
    return simulateOffline || navigatorOffline;
  }, [simulateOffline]);

  useEffect(() => {
    let active = true;

    async function hydrateCatalog() {
      setIsInitialLoading(true);
      if (effectiveDelay > 0) {
        await wait(effectiveDelay);
      }
      if (!active) return;

      const stored = loadStoredArtworks();
      setArtworks(stored);
      setIsInitialLoading(false);
      setConnectionWarning(checkOffline());
      logAnalytics("Loaded artwork catalog");
    }

    hydrateCatalog();

    return () => {
      active = false;
    };
  }, [effectiveDelay, checkOffline]);

  useEffect(() => {
    function handleOffline() {
      setConnectionWarning(true);
    }

    function handleOnline() {
      if (!simulateOffline) {
        setConnectionWarning(false);
      }
    }

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, [simulateOffline]);

  const summaryStats = useMemo(() => {
    return artworks.reduce(
      (acc, item) => {
        acc.total += 1;
        if (item.status === "On Display") acc.onDisplay += 1;
        if (item.status === "In Conservation") acc.conservation += 1;
        if (item.status === "Vault Storage" || item.status === "On Loan") acc.offFloor += 1;
        return acc;
      },
      { total: 0, onDisplay: 0, conservation: 0, offFloor: 0 }
    );
  }, [artworks]);

  const filteredArtworks = useMemo(() => {
    const query = sanitizeInput(searchTerm).toLowerCase();
    return artworks.filter((item) => {
      const matchesDept = departmentFilter === "All" || item.department === departmentFilter;
      const matchesStatus = statusFilter === "All" || item.status === statusFilter;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.artist.toLowerCase().includes(query) ||
        item.accessionId.toLowerCase().includes(query) ||
        item.gallery.toLowerCase().includes(query) ||
        (item.notes && item.notes.toLowerCase().includes(query));
      return matchesDept && matchesStatus && matchesQuery;
    });
  }, [artworks, searchTerm, departmentFilter, statusFilter]);

  const visibleArtworks = useMemo(
    () => filteredArtworks.slice(0, visibleCount),
    [filteredArtworks, visibleCount]
  );

  const hasMore = visibleCount < filteredArtworks.length;

  const loadMoreArtworks = useCallback(async () => {
    if (isLoadingMore || isInitialLoading || !hasMore) {
      return;
    }

    setIsLoadingMore(true);
    if (effectiveDelay > 0) {
      await wait(effectiveDelay);
    }

    if (checkOffline()) {
      setConnectionWarning(true);
      setIsLoadingMore(false);
      logAnalytics("Attempted infinite scroll while offline");
      return;
    }

    setConnectionWarning(false);
    setVisibleCount((prev) => prev + PAGE_SIZE);
    setIsLoadingMore(false);
    logAnalytics("Loaded next infinite scroll batch");
  }, [isLoadingMore, isInitialLoading, hasMore, effectiveDelay, checkOffline]);

  useEffect(() => {
    const target = sentinelRef.current;
    if (!target || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreArtworks();
        }
      },
      { rootMargin: "120px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [loadMoreArtworks]);

  const handleAddArtwork = useCallback(
    async (newArtwork) => {
      setIsSaving(true);
      if (effectiveDelay > 0) {
        await wait(effectiveDelay);
      }

      setArtworks((prev) => {
        const updated = [newArtwork, ...prev];
        saveStoredArtworks(updated);
        return updated;
      });

      setConnectionWarning(checkOffline());
      setIsSaving(false);
      logAnalytics(`Added artwork "${newArtwork.title}"`);
    },
    [effectiveDelay, checkOffline]
  );

  const handleStatusChange = useCallback(
    (id, nextStatus) => {
      setArtworks((prev) => {
        const updated = prev.map((item) =>
          item.id === id ? { ...item, status: nextStatus } : item
        );
        saveStoredArtworks(updated);
        return updated;
      });
      setConnectionWarning(checkOffline());
      logAnalytics(`Updated status to ${nextStatus}`);
    },
    [checkOffline]
  );

  const handleDeleteArtwork = useCallback(
    (id) => {
      setArtworks((prev) => {
        const updated = prev.filter((item) => item.id !== id);
        saveStoredArtworks(updated);
        return updated;
      });
      setConnectionWarning(checkOffline());
      logAnalytics("Removed artwork from catalog");
    },
    [checkOffline]
  );

  const handleSearchChange = useCallback((event) => {
    setSearchTerm(event.target.value);
    setVisibleCount(PAGE_SIZE);
    logAnalytics("Searched artwork catalog");
  }, []);

  const handleDepartmentChange = useCallback((event) => {
    setDepartmentFilter(event.target.value);
    setVisibleCount(PAGE_SIZE);
    logAnalytics(`Filtered department: ${event.target.value}`);
  }, []);

  const handleStatusFilterChange = useCallback((event) => {
    setStatusFilter(event.target.value);
    setVisibleCount(PAGE_SIZE);
    logAnalytics(`Filtered status: ${event.target.value}`);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchTerm("");
    setDepartmentFilter("All");
    setStatusFilter("All");
    setVisibleCount(PAGE_SIZE);
    logAnalytics("Cleared catalog filters");
  }, []);

  const handleResetDefaults = useCallback(() => {
    const defaults = INITIAL_ARTWORKS.map((item) => ({ ...item }));
    setArtworks(defaults);
    saveStoredArtworks(defaults);
    setVisibleCount(PAGE_SIZE);
    logAnalytics("Reset catalog to default museum inventory");
  }, []);

  const handleRetryConnection = useCallback(() => {
    setSimulateOffline(false);
    setConnectionWarning(false);
    logAnalytics("Retried catalog sync");
  }, []);

  const isBusy = isInitialLoading || isLoadingMore || isSaving;

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <div>
            <p className="header-kicker">Art Museum Floor Operations</p>
            <h1>Infinite Scroll Artwork Catalog</h1>
          </div>

          <div className="connectivity-controls">
            <label className="toggle-label" htmlFor="simulate-slow-3g">
              <input
                id="simulate-slow-3g"
                type="checkbox"
                checked={simulateSlow3g}
                onChange={(event) => setSimulateSlow3g(event.target.checked)}
              />
              <span>Simulate Slow 3G</span>
            </label>

            <label className="toggle-label" htmlFor="simulate-offline">
              <input
                id="simulate-offline"
                type="checkbox"
                checked={simulateOffline}
                onChange={(event) => {
                  const nextOffline = event.target.checked;
                  setSimulateOffline(nextOffline);
                  setConnectionWarning(nextOffline);
                }}
              />
              <span>Simulate Offline</span>
            </label>
          </div>
        </div>
      </header>

      <main id="main-content" className="container main-layout">
        {isBusy && (
          <div className="status-banner" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>
              {isInitialLoading
                ? "Loading artwork catalog..."
                : isSaving
                ? "Saving catalog update..."
                : "Loading more artworks..."}
            </span>
          </div>
        )}

        {connectionWarning && (
          <div className="notice-banner" aria-live="polite">
            <span>
              Offline or spotty connection detected. Existing catalog data and local edits are
              preserved safely.
            </span>
            <button type="button" className="btn btn-secondary" onClick={handleRetryConnection}>
              Retry Connection
            </button>
          </div>
        )}

        <section className="summary-strip" aria-label="Catalog summary">
          <div className="metric-card">
            <span className="metric-label">Total Cataloged</span>
            <strong className="metric-value">{summaryStats.total}</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">On Display</span>
            <strong className="metric-value">{summaryStats.onDisplay}</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">In Conservation</span>
            <strong className="metric-value">{summaryStats.conservation}</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">Vault / On Loan</span>
            <strong className="metric-value">{summaryStats.offFloor}</strong>
          </div>
        </section>

        <div className="workspace-grid">
          <ArtworkForm onSubmitArtwork={handleAddArtwork} isBusy={isBusy} />

          <section className="panel" aria-labelledby="catalog-heading">
            <div className="panel-header-row">
              <div>
                <h2 id="catalog-heading">Museum Collection Feed</h2>
                <p className="panel-subtitle">
                  Showing {visibleArtworks.length} of {filteredArtworks.length} artworks
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResetDefaults}
              >
                Reset Catalog
              </button>
            </div>

            <div className="filter-bar" role="search" aria-label="Filter artwork catalog">
              <div className="field-group">
                <label htmlFor="search-catalog">Search Catalog</label>
                <input
                  id="search-catalog"
                  type="search"
                  placeholder="Title, artist, accession ID, or wing..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
              </div>

              <div className="field-group">
                <label htmlFor="filter-department">Department</label>
                <select
                  id="filter-department"
                  value={departmentFilter}
                  onChange={handleDepartmentChange}
                >
                  <option value="All">All Departments</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="filter-status">Display Status</label>
                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={handleStatusFilterChange}
                >
                  <option value="All">All Statuses</option>
                  {STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!isInitialLoading && filteredArtworks.length === 0 ? (
              <div className="empty-state" aria-live="polite">
                <h3>No data found</h3>
                <p>No artworks match your current search or filter settings.</p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleClearFilters}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="artwork-grid" aria-live="polite">
                  {visibleArtworks.map((artwork) => (
                    <ArtworkCard
                      key={artwork.id}
                      artwork={artwork}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDeleteArtwork}
                    />
                  ))}
                </div>

                <div ref={sentinelRef} className="pagination-footer">
                  {hasMore ? (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={loadMoreArtworks}
                      disabled={isLoadingMore}
                    >
                      {isLoadingMore ? "Loading..." : "Load More Artworks"}
                    </button>
                  ) : (
                    !isInitialLoading && (
                      <p className="end-marker">End of catalog ({filteredArtworks.length} items)</p>
                    )
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>Art Museum Collections System &middot; Ticket ENG-84523</p>
        </div>
      </footer>
    </div>
  );
}
