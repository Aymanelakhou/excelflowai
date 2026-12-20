import { useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost:3000/api/templates";
const PAGE_SIZE = 12;

// اختيار صورة عامة حسب نوع القالب
function getCategoryImage(template) {
  const text = `${template.category || ""} ${template.name || ""}`.toLowerCase();

  if (/budget|finance|money|expense|paycheck|saving|debt/.test(text)) {
    return "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80";
  }

  if (/project|task|work|management/.test(text)) {
    return "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80";
  }

  if (/invoice|bill|payment|account/.test(text)) {
    return "https://placehold.co/800x450/dbeafe/1e40af?text=Invoice+Template";
  }

  if (/calendar|schedule|planner/.test(text)) {
    return "https://placehold.co/800x450/dcfce7/166534?text=Calendar+Planner";
  }

  return "https://placehold.co/800x450/eef2ff/3730a3?text=Excel+Template";
}

function formatCategory(category) {
  return (category || "")
    .replace(/^\d+_/, "")
    .replaceAll("_", " ");
}

function formatTemplateName(name) {
  return (name || "")
    .replace(/\.xlsx$/i, "")
    .replaceAll("_", " ");
}

function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTemplates() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "تعذر تحميل القوالب");
        }

        setTemplates(data.templates || []);
      } catch (err) {
        setError(err.message || "وقع خطأ أثناء تحميل القوالب");
      } finally {
        setLoading(false);
      }
    }

    loadTemplates();
  }, []);

  const categories = useMemo(() => {
    return [...new Set(templates.map((template) => template.category).filter(Boolean))].sort();
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return templates.filter((template) => {
      const name = (template.name || "").toLowerCase();
      const category = (template.category || "").toLowerCase();

      const matchesSearch =
        name.includes(searchText) || category.includes(searchText);

      const matchesCategory =
        selectedCategory === "all" ||
        template.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [templates, search, selectedCategory]);

  const totalPages = Math.ceil(filteredTemplates.length / PAGE_SIZE);

  const paginatedTemplates = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredTemplates.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredTemplates, currentPage]);

  function handleSearchChange(event) {
    setSearch(event.target.value);
    setCurrentPage(1);
  }

  function handleCategoryChange(event) {
    setSelectedCategory(event.target.value);
    setCurrentPage(1);
  }

  function goToPage(page) {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Excel Templates</h1>
        <p className="mt-2 text-gray-500">
          Browse and download ready-to-use Excel templates.
        </p>
      </header>

      <section className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search templates..."
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
        />

        <select
          value={selectedCategory}
          onChange={handleCategoryChange}
          className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
        >
          <option value="all">All categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {formatCategory(category)}
            </option>
          ))}
        </select>
      </section>

      {loading && (
        <p className="py-6 text-gray-500">Loading templates...</p>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-700">
          <p>{error}</p>
          <p className="mt-2 text-sm">
            تأكد أن الـ backend خدام على المنفذ 3000.
          </p>
        </div>
      )}

      {!loading && !error && (
        <>
          <p className="mb-4 text-sm text-gray-500">
            Showing{" "}
            {filteredTemplates.length === 0
              ? 0
              : (currentPage - 1) * PAGE_SIZE + 1}
            {"–"}
            {Math.min(currentPage * PAGE_SIZE, filteredTemplates.length)} of{" "}
            {filteredTemplates.length} filtered templates ({templates.length} total)
          </p>

          {filteredTemplates.length === 0 ? (
            <p className="rounded-lg border bg-white p-6 text-gray-500">
              No templates found.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedTemplates.map((template) => (
                  <article
                    key={template.path}
                    className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <img
                      src={getCategoryImage(template)}
                      alt={`${formatCategory(template.category)} Excel template`}
                      className="h-48 w-full object-cover"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src =
                          "https://placehold.co/800x450/eef2ff/3730a3?text=Excel+Template";
                      }}
                    />

                    <div className="p-5">
                      <p className="mb-2 text-sm capitalize text-gray-500">
                        {formatCategory(template.category)}
                      </p>

                      <h2 className="mb-4 min-h-12 font-semibold text-gray-900">
                        {formatTemplateName(template.name)}
                      </h2>

                      <a
                        href={template.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
                      >
                        Download Excel
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  className="mt-8 flex flex-wrap items-center justify-center gap-2"
                  aria-label="Template pages"
                >
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="rounded-lg border bg-white px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => goToPage(page)}
                      aria-current={currentPage === page ? "page" : undefined}
                      className={`rounded-lg border px-3 py-2 ${
                        currentPage === page
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "bg-white hover:bg-gray-100"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border bg-white px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}

export default TemplatesPage;