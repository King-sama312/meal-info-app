import "./App.css";
import { useState, useEffect, useMemo } from 'react';

const API_URL = 'https://api.freeapi.app/api/v1/public/meals';

/* ---------- Icons ---------- */
const SearchIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);
const HeartIcon = ({ filled }) => (
  <svg className={`w-5 h-5 ${filled ? 'text-red-500 fill-red-500' : 'text-gray-400'} transition-colors`} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
  </svg>
);
const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);
const PlayIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
);
const ClockIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const ChefIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);
const ExternalIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
  </svg>
);

/* ---------- Helpers ---------- */
const getIngredients = (meal) => {
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const meas = meal[`strMeasure${i}`];
    if (ing && ing.trim()) {
      list.push({ ingredient: ing.trim(), measure: (meas || '').trim() });
    }
  }
  return list;
};

const formatInstructions = (text) =>
  text
    ?.replace(/\r\n/g, '\n')
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 0) || [];

export default function App() {
  const [meals, setMeals] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedArea, setSelectedArea] = useState('All');
  const [favorites, setFavorites] = useState(new Set());
  const [detailMeal, setDetailMeal] = useState(null);

  // Fetch
  useEffect(() => {
    const fetchMeals = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_URL}?page=${page}&limit=${limit}`);
        const json = await res.json();
        if (json.success) {
          setMeals(json.data.data);
          setTotalPages(json.data.totalPages);
        } else {
          setError('Failed to load meals');
        }
      } catch {
        setError('Something went wrong');
      } finally {
        setLoading(false);
      }
    };
    fetchMeals();
  }, [page, limit]);

  // Derive filter options from loaded data
  const categories = useMemo(() => ['All', ...new Set(meals.map((m) => m.strCategory).filter(Boolean))], [meals]);
  const areas = useMemo(() => ['All', ...new Set(meals.map((m) => m.strArea).filter(Boolean))], [meals]);

  // Filter
  const filtered = useMemo(() => {
    let data = [...meals];
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter((m) => m.strMeal.toLowerCase().includes(q));
    }
    if (selectedCategory !== 'All') data = data.filter((m) => m.strCategory === selectedCategory);
    if (selectedArea !== 'All') data = data.filter((m) => m.strArea === selectedArea);
    return data;
  }, [meals, search, selectedCategory, selectedArea]);

  // Favorites
  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Pagination window
  const pageWindow = useMemo(() => {
    const max = 5;
    if (totalPages <= max) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 3) return [1, 2, 3, 4, 5];
    if (page >= totalPages - 2) return Array.from({ length: 5 }, (_, i) => totalPages - 4 + i);
    return [page - 2, page - 1, page, page + 1, page + 2];
  }, [page, totalPages]);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 font-sans">
      {/* ===== Header ===== */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center shadow-sm">
              <ChefIcon />
              <span className="sr-only">Logo</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-stone-950">TastyFinds</h1>
          </div>

          <div className="flex-1 max-w-md relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
              <SearchIcon />
            </div>
            <input
              type="text"
              placeholder="Search recipes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-stone-100 border-transparent rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-orange-200 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-2 text-sm font-medium text-stone-600">
            <span className="hidden sm:inline">{favorites.size} saved</span>
            <button
              onClick={() => { setSelectedCategory('All'); setSelectedArea('All'); setSearch(''); setPage(1); }}
              className="px-3 py-2 hover:bg-stone-100 rounded-lg transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* ===== Filters ===== */}
        <div className="space-y-4 mb-8">
          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 shrink-0 mr-1">Category</span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setSelectedCategory(cat); setPage(1); }}
                className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Areas */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 shrink-0 mr-1">Cuisine</span>
            {areas.map((area) => (
              <button
                key={area}
                onClick={() => { setSelectedArea(area); setPage(1); }}
                className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  selectedArea === area
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300'
                }`}
              >
                {area}
              </button>
            ))}
          </div>
        </div>

        {/* ===== Results Count ===== */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-stone-500">
            Showing <span className="font-medium text-stone-900">{filtered.length}</span> recipes
          </p>
          <select
            value={limit}
            onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
            className="bg-white border border-stone-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-200 outline-none"
          >
            <option value={8}>8 per page</option>
            <option value={12}>12 per page</option>
            <option value={24}>24 per page</option>
          </select>
        </div>

        {/* ===== Loading ===== */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(limit)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-stone-100 overflow-hidden animate-pulse">
                <div className="aspect-4/3 bg-stone-200" />
                <div className="p-4 space-y-3">
                  <div className="h-3 bg-stone-200 rounded w-1/4" />
                  <div className="h-5 bg-stone-200 rounded w-3/4" />
                  <div className="h-3 bg-stone-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===== Error ===== */}
        {!loading && error && (
          <div className="text-center py-20">
            <p className="text-red-500 font-medium">{error}</p>
            <button onClick={() => window.location.reload()} className="mt-4 px-5 py-2.5 bg-stone-900 text-white rounded-xl text-sm font-medium hover:bg-stone-800">
              Retry
            </button>
          </div>
        )}

        {/* ===== Empty ===== */}
        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-stone-400 text-lg">No recipes found.</p>
            <button
              onClick={() => { setSearch(''); setSelectedCategory('All'); setSelectedArea('All'); setPage(1); }}
              className="mt-4 text-sm text-stone-900 underline underline-offset-4"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* ===== Grid ===== */}
        {!loading && !error && filtered.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((meal) => {
                const isFav = favorites.has(meal.idMeal);
                const tags = meal.strTags?.split(',').filter(Boolean) || [];

                return (
                  <div
                    key={meal.idMeal}
                    className="group bg-white rounded-2xl border border-stone-100 overflow-hidden hover:shadow-lg hover:border-stone-200 transition-all duration-300 flex flex-col"
                  >
                    {/* Image */}
                    <div
                      className="relative aspect-4/3 bg-stone-100 overflow-hidden cursor-pointer"
                      onClick={() => setDetailMeal(meal)}
                    >
                      <img
                        src={meal.strMealThumb}
                        alt={meal.strMeal}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />

                      {/* Favorite */}
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleFavorite(meal.idMeal); }}
                        className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full shadow-sm hover:scale-110 transition-transform"
                      >
                        <HeartIcon filled={isFav} />
                      </button>

                      {/* Category badge */}
                      <span className="absolute bottom-3 left-3 bg-white/90 backdrop-blur text-stone-800 text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-sm">
                        {meal.strCategory}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-4 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                          {meal.strArea}
                        </span>
                      </div>

                      <h3
                        className="font-semibold text-stone-900 mb-2 line-clamp-1 cursor-pointer hover:text-orange-600 transition-colors"
                        onClick={() => setDetailMeal(meal)}
                      >
                        {meal.strMeal}
                      </h3>

                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="text-[10px] font-medium text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto pt-3 border-t border-stone-50 flex items-center justify-between">
                        <span className="text-xs text-stone-400 flex items-center gap-1">
                          <ClockIcon />
                          {getIngredients(meal).length} ingredients
                        </span>
                        <button
                          onClick={() => setDetailMeal(meal)}
                          className="text-xs font-semibold text-stone-900 hover:text-orange-600 transition-colors"
                        >
                          View Recipe →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-center gap-2 mt-12">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-xl text-sm font-medium border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <div className="flex items-center gap-1">
                {pageWindow.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${
                      page === p ? 'bg-stone-900 text-white' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-xl text-sm font-medium border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
            <p className="text-center text-xs text-stone-400 mt-3">Page {page} of {totalPages}</p>
          </>
        )}
      </main>

      {/* ===== Recipe Detail Modal ===== */}
      {detailMeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDetailMeal(null)} />
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setDetailMeal(null)}
              className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur rounded-full hover:bg-stone-100 z-10 shadow-sm"
            >
              <CloseIcon />
            </button>

            {/* Hero Image */}
            <div className="relative h-64 sm:h-80">
              <img src={detailMeal.strMealThumb} alt={detailMeal.strMeal} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6 sm:p-8 text-white">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg">{detailMeal.strCategory}</span>
                  <span className="bg-white/20 backdrop-blur text-white text-xs font-bold px-2.5 py-1 rounded-lg">{detailMeal.strArea}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold">{detailMeal.strMeal}</h2>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-8">
              {/* Tags & Links */}
              <div className="flex flex-wrap items-center gap-3">
                {(detailMeal.strTags?.split(',').filter(Boolean) || []).map((tag) => (
                  <span key={tag} className="text-xs font-medium text-stone-600 bg-stone-100 px-3 py-1 rounded-full">
                    #{tag.trim()}
                  </span>
                ))}
                {detailMeal.strYoutube && (
                  <a
                    href={detailMeal.strYoutube}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 px-3 py-1.5 rounded-full hover:bg-red-100 transition-colors"
                  >
                    <PlayIcon /> Watch Video
                  </a>
                )}
                {detailMeal.strSource && (
                  <a
                    href={detailMeal.strSource}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 bg-stone-100 px-3 py-1.5 rounded-full hover:bg-stone-200 transition-colors"
                  >
                    <ExternalIcon /> Source
                  </a>
                )}
              </div>

              {/* Ingredients */}
              <div>
                <h3 className="text-lg font-bold text-stone-900 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center text-sm">🥘</span>
                  Ingredients
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {getIngredients(detailMeal).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-100">
                      <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-xs font-bold text-stone-400 shadow-sm shrink-0">
                        {idx + 1}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-stone-900 truncate">{item.ingredient}</p>
                        <p className="text-xs text-stone-500">{item.measure || '—'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <div>
                <h3 className="text-lg font-bold text-stone-900 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center text-sm">📖</span>
                  Instructions
                </h3>
                <div className="space-y-4">
                  {formatInstructions(detailMeal.strInstructions).map((step, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="shrink-0 w-7 h-7 bg-stone-900 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                        {idx + 1}
                      </div>
                      <p className="text-sm text-stone-700 leading-relaxed pt-0.5">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}