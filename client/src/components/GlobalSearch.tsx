import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { searchApi } from "../services/api";

export default function GlobalSearch() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (val: string) => {
    setQ(val);
    if (val.length < 2) { setResults(null); return; }
    const res = await searchApi.global(val);
    setResults(res);
    setOpen(true);
  };

  const sections = results ? [
    { key: "doctors", label: "Doctors", path: "/doctors" },
    { key: "departments", label: "Departments", path: "/departments" },
    { key: "medicines", label: "Medicines", path: "/pharmacy" },
    { key: "faqs", label: "FAQs", path: "/faqs" },
    { key: "labTests", label: "Lab Tests", path: "/laboratory" },
  ] : [];

  return (
    <div className="relative hidden lg:block">
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-black/10 bg-transparent">
        <Search size={14} className="opacity-50" />
        <input
          value={q}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => results && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          placeholder="Search..."
          className="bg-transparent text-sm w-40 outline-none"
        />
      </div>
      {open && results && (
        <div className="absolute top-full mt-2 right-0 w-80 glass-card p-3 z-50 max-h-96 overflow-y-auto text-sm">
          {sections.map(({ key, label, path }) =>
            results[key]?.length > 0 ? (
              <div key={key} className="mb-3">
                <p className="font-semibold text-xs opacity-60 mb-1">{label}</p>
                {results[key].slice(0, 3).map((item: any) => (
                  <button
                    key={item._id}
                    onClick={() => { navigate(path); setOpen(false); }}
                    className="block w-full text-left px-2 py-1 rounded hover:bg-black/5"
                  >
                    {item.name || item.question || item.provider}
                  </button>
                ))}
              </div>
            ) : null
          )}
          {!sections.some((s) => results[s.key]?.length > 0) && (
            <p className="opacity-60 text-center py-4">No results found</p>
          )}
        </div>
      )}
    </div>
  );
}
