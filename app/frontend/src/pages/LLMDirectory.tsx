import React, { useState, useMemo, useEffect } from "react"; // 1. Добавлен useEffect
import {
  Search,
  Database,
  SlidersHorizontal,
  X,
  ChevronDown,
  FilterX,
  ServerOff,
  ArrowUpDown,
  SortAsc,
  SortDesc,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useCompare } from "@/contexts/CompareContext";
import { GitCompare } from "lucide-react";
import LLMCard from "@/components/neural/LLMCard";
import MainLayout from "@/components/layout/MainLayout";

const YEARS = ["2025", "2026"];
const ARCHITECTURES = ["Плотная", "Разреженная"];
const LICENSES = ["Открытая", "Проприетарная"];
const ELO_RANGES = [
  "1000–1049",
  "1050–1099",
  "1100–1149",
  "1150–1199",
  "1200–1249",
  "1250–1299",
  "1300–1349",
  "1350–1399",
  "1400–1449",
  "1450–1499",
  "1500+",
];
const HARDWARE = [
  "Облачный API",
  "Локальная рабочая станция",
  "Локальный сервер",
  "Вычислительный кластер",
  "Edge-устройства",
];

const SORT_OPTIONS = [
  { label: "По умолчанию", key: "originalIndex" },
  { label: "По рейтингу (Elo)", key: "elo" },
  { label: "По названию", key: "name" },
  { label: "По дате выхода", key: "releaseDate" },
  { label: "По контексту", key: "context" },
  { label: "По параметрам", key: "size" },
];

const LLMDirectory = () => {
  const [models, setModels] = useState<any[]>([]); // Состояние для хранения списка из БД
  const [isLoading, setIsLoading] = useState(true); // Состояние загрузки
  const [error, setError] = useState<string | null>(null);

  // Состояния
  const { compareList } = useCompare();
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Состояния раскрытых секций в модальном окне
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  // Состояния самих фильтров
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedDevelopers, setSelectedDevelopers] = useState<string[]>([]);
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const [selectedArchs, setSelectedArchs] = useState<string[]>([]);
  const [selectedLicenses, setSelectedLicenses] = useState<string[]>([]);
  const [selectedElo, setSelectedElo] = useState<string[]>([]);
  const [selectedHardware, setSelectedHardware] = useState<string[]>([]);

  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: "asc" | "desc";
  }>({ key: "elo", direction: "desc" });

  useEffect(() => {
    const fetchModels = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(
          "http://127.0.0.1:8000/api/knowledge/models",
        );
        if (!response.ok) throw new Error("Ошибка сети");

        const data = await response.json();

        const indexedData = data.map((model: any, index: number) => ({
          ...model,
          originalIndex: index,
        }));

        setModels(indexedData);
      } catch (error) {
        console.error("Ошибка при получении данных из БД:", error);
        setError("Не удалось подключиться к серверу базы данных...");
      } finally {
        setIsLoading(false);
      }
    };
    fetchModels();
  }, []);

  const uniqueCountries = useMemo(
    () =>
      Array.from(new Set(models.map((m) => m.country)))
        .filter((c) => c && c !== "—")
        .sort(),
    [models],
  );
  const uniqueDevelopers = useMemo(
    () =>
      Array.from(new Set(models.map((m) => m.developer)))
        .filter((d) => d && d !== "—")
        .sort(),
    [models],
  );

  const toggleSection = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section],
    );
  };

  const toggleFilter = (
    value: string,
    currentList: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
  ) => {
    setList(
      currentList.includes(value)
        ? currentList.filter((item) => item !== value)
        : [...currentList, value],
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCountries([]);
    setSelectedDevelopers([]);
    setSelectedYears([]);
    setSelectedArchs([]);
    setSelectedLicenses([]);
    setSelectedElo([]);
    setSelectedHardware([]);
  };

  const checkEloRange = (modelEloStr: string, ranges: string[]) => {
    if (ranges.length === 0) return true;
    const elo = parseInt(modelEloStr);
    if (isNaN(elo)) return false;

    return ranges.some((range) => {
      if (range === "1500+") return elo >= 1500;
      const [min, max] = range.split(/[-–]/).map(Number);
      return elo >= min && elo <= max;
    });
  };

  const checkLicense = (modelLicense: string, selectedTypes: string[]) => {
    if (selectedTypes.length === 0) return true;
    const lic = modelLicense.toLowerCase();

    const isOpen =
      lic.includes("apache") ||
      lic.includes("mit") ||
      lic.includes("open") ||
      lic.includes("terms") ||
      lic.includes("license") ||
      lic.includes("cc-by-nc");
    const isProprietary = lic.includes("проприетарная");

    return (
      (selectedTypes.includes("Открытая") && isOpen) ||
      (selectedTypes.includes("Проприетарная") && isProprietary)
    );
  };

  const parseForSort = (value: string, key: string) => {
    if (value === undefined || value === null || value === "—") return -1;

    if (key === "originalIndex") return value;

    const str = String(value).toLowerCase().trim();
    if (key === "name") return str;

    if (key === "releaseDate") {
      const yearMatch = str.match(/\d{4}/);
      return yearMatch ? parseInt(yearMatch[0]) : 0;
    }

    const num = parseFloat(str.replace(/[^\d.]/g, ""));
    if (isNaN(num)) return -1;

    if (str.includes("t")) return num * 1000000;
    if (str.includes("m") || str.includes("b")) return num * 1000;
    if (str.includes("k")) return num;
    return num;
  };

  const handleSortKeyChange = (newKey: string) => {
    let newDirection: "asc" | "desc" = "desc";

    if (newKey === "name" || newKey === "originalIndex") {
      newDirection = "asc";
    }

    setSortConfig({ key: newKey, direction: newDirection });
  };

  const processedModels = useMemo(() => {
    let result = [...models];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((model) =>
        model.name.toLowerCase().includes(query),
      );
    }
    if (selectedCountries.length > 0)
      result = result.filter((m) => selectedCountries.includes(m.country));
    if (selectedDevelopers.length > 0)
      result = result.filter((m) => selectedDevelopers.includes(m.developer));
    if (selectedYears.length > 0) {
      result = result.filter((m) =>
        selectedYears.some((year) => m.releaseDate.includes(year)),
      );
    }
    if (selectedArchs.length > 0) {
      result = result.filter((m) =>
        selectedArchs.some((arch) =>
          m.architecture.toLowerCase().includes(arch.toLowerCase()),
        ),
      );
    }
    if (selectedLicenses.length > 0)
      result = result.filter((m) => checkLicense(m.license, selectedLicenses));
    if (selectedElo.length > 0)
      result = result.filter((m) => checkEloRange(m.elo, selectedElo));
    if (selectedHardware.length > 0) {
      result = result.filter((m) =>
        selectedHardware.some((hw) =>
          m.hardware.toLowerCase().includes(hw.toLowerCase()),
        ),
      );
    }

    // --- СОРТИРОВКА ---
    result.sort((a, b) => {
      const valA = parseForSort(
        a[sortConfig.key as keyof typeof a],
        sortConfig.key,
      );
      const valB = parseForSort(
        b[sortConfig.key as keyof typeof b],
        sortConfig.key,
      );

      if (valA === valB) return 0;

      const compareResult = valA < valB ? -1 : 1;
      return sortConfig.direction === "asc" ? compareResult : -compareResult;
    });

    return result;
  }, [
    models,
    searchQuery,
    selectedCountries,
    selectedDevelopers,
    selectedYears,
    selectedArchs,
    selectedLicenses,
    selectedElo,
    selectedHardware,
    sortConfig,
  ]);

  // Переключение направления
  const toggleSortDirection = () => {
    setSortConfig((prev) => ({
      ...prev,
      direction: prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  // Подсчет активных фильтров для бейджа на кнопке
  const activeFiltersCount =
    selectedCountries.length +
    selectedDevelopers.length +
    selectedYears.length +
    selectedArchs.length +
    selectedLicenses.length +
    selectedElo.length +
    selectedHardware.length;

  const renderFilterSection = (
    title: string,
    id: string,
    options: string[],
    selected: string[],
    setSelected: React.Dispatch<React.SetStateAction<string[]>>,
  ) => {
    const isOpen = expandedSections.includes(id);
    return (
      <div
        className="border border-border rounded-lg overflow-hidden bg-card"
        key={id}
      >
        <button
          className="w-full px-4 py-3 bg-muted/30 hover:bg-muted/60 flex justify-between items-center transition-colors text-sm font-medium"
          onClick={() => toggleSection(id)}
        >
          <span className="flex items-center gap-2">
            {title}
            {selected.length > 0 && (
              <span className="bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {selected.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isOpen && (
          <div className="p-4 border-t border-border bg-background space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
            {options.map((opt) => (
              <label
                key={opt}
                className="flex items-start gap-3 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-primary/50 text-primary focus:ring-primary/30 cursor-pointer"
                  checked={selected.includes(opt)}
                  onChange={() => toggleFilter(opt, selected, setSelected)}
                />
                <span className="text-sm group-hover:text-primary transition-colors">
                  {opt}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Database className="h-12 w-12 text-primary animate-bounce mb-4" />
          <p className="text-muted-foreground animate-pulse">
            Загрузка базы знаний из SQLite...
          </p>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
          <div className="bg-destructive/10 p-4 rounded-full mb-4">
            <ServerOff className="h-12 w-12 text-destructive" />
          </div>
          <h2 className="text-2xl font-bold mb-2">
            Связь с базой данных потеряна
          </h2>
          <p className="text-muted-foreground max-w-md mb-6">{error}</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Повторить попытку
          </Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-2">
            <Database className="h-8 w-8 text-primary" />
            База знаний LLM
          </h1>
          <p className="text-muted-foreground">
            Каталог актуальных языковых моделей, их архитектур и характеристик.
            Найдено: {processedModels.length}.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 items-center bg-card p-4 rounded-lg border shadow-sm">
          <div className="relative w-full flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Поиск по названию..."
              className="pl-10 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex w-full lg:w-auto gap-2">
            <div className="relative flex-1 lg:w-64">
              <select
                className="w-full h-10 pl-3 pr-10 text-sm bg-background border border-input rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                value={sortConfig.key}
                onChange={(e) => handleSortKeyChange(e.target.value)}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ArrowUpDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={toggleSortDirection}
              className="shrink-0"
            >
              {sortConfig.direction === "asc" ? (
                <SortAsc className="h-4 w-4" />
              ) : (
                <SortDesc className="h-4 w-4" />
              )}
            </Button>
          </div>

          <Button
            onClick={() => setIsFilterModalOpen(true)}
            variant="default"
            className="w-full lg:w-auto flex gap-2 relative shrink-0"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Поиск по критериям
            {activeFiltersCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processedModels.length > 0 ? (
            processedModels.map((model) => (
              <LLMCard key={model.id} model={model} />
            ))
          ) : (
            <div className="col-span-full py-24 flex flex-col items-center justify-center text-center border-2 border-dashed rounded-xl bg-muted/10">
              <Database className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
              <h3 className="text-lg font-medium mb-1">Модели не найдены</h3>
              <p className="text-muted-foreground max-w-sm mb-4">
                По вашим критериям нет подходящих результатов.
              </p>
              <Button variant="outline" onClick={clearFilters}>
                Сбросить все фильтры
              </Button>
            </div>
          )}
        </div>
      </div>

      {compareList.length > 0 && (
        <div
          style={{
            position: "fixed",
            bottom: "30px",
            right: "30px",
            zIndex: 99999,
          }}
        >
          <Link to="/llmcompare">
            <Button
              size="lg"
              className="rounded-full shadow-2xl gap-3 h-14 px-6 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <GitCompare className="h-5 w-5" />К сравнению
              <span className="bg-background text-foreground rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold ml-1">
                {compareList.length}
              </span>
            </Button>
          </Link>
        </div>
      )}

      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-background w-full max-w-xl max-h-[90vh] flex flex-col rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-5 border-b border-border bg-card">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-primary" />
                Критерии поиска
              </h2>
              <button
                onClick={() => setIsFilterModalOpen(false)}
                className="p-2 rounded-md hover:bg-muted text-muted-foreground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
              {renderFilterSection(
                "Страна",
                "country",
                uniqueCountries,
                selectedCountries,
                setSelectedCountries,
              )}
              {renderFilterSection(
                "Разработчик",
                "dev",
                uniqueDevelopers,
                selectedDevelopers,
                setSelectedDevelopers,
              )}
              {renderFilterSection(
                "Дата выхода",
                "year",
                YEARS,
                selectedYears,
                setSelectedYears,
              )}
              {renderFilterSection(
                "Архитектура",
                "arch",
                ARCHITECTURES,
                selectedArchs,
                setSelectedArchs,
              )}
              {renderFilterSection(
                "Лицензия",
                "lic",
                LICENSES,
                selectedLicenses,
                setSelectedLicenses,
              )}
              {renderFilterSection(
                "LMArena Elo",
                "elo",
                ELO_RANGES,
                selectedElo,
                setSelectedElo,
              )}
              {renderFilterSection(
                "Аппаратные требования",
                "hw",
                HARDWARE,
                selectedHardware,
                setSelectedHardware,
              )}
            </div>

            <div className="p-5 border-t border-border bg-card flex justify-between items-center gap-4">
              <Button
                variant="ghost"
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={clearFilters}
              >
                <FilterX className="h-4 w-4 mr-2" />
                Очистить
              </Button>
              <Button
                className="flex-1 max-w-[200px]"
                onClick={() => setIsFilterModalOpen(false)}
              >
                Показать ({processedModels.length})
              </Button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default LLMDirectory;
