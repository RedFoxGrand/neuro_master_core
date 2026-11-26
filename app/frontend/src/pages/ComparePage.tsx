import React, { useMemo } from "react";
import { useCompare } from "@/contexts/CompareContext";
import MainLayout from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";

const ComparePage = () => {
  const { compareList, removeFromCompare } = useCompare();

  const features = [
    { label: "Разработчик", key: "developer" },
    { label: "Страна", key: "country" },
    { label: "Дата выхода", key: "releaseDate" },
    { label: "Параметры", key: "size" },
    { label: "Архитектура", key: "architecture" },
    { label: "Контекст", key: "context" },
    { label: "LMArena Elo", key: "elo" },
    { label: "Поддерживаемые языки", key: "languages" },
    { label: "Специализация", key: "specialization" },
    { label: "Аппаратные требования", key: "hardware" },
    { label: "Основные бенчмарки", key: "benchmarks" },
    { label: "Лицензия", key: "license" },
  ];

  const getScore = (value: any, key: string): number => {
    if (!value || value === "—") return -1;
    const s = String(value).toLowerCase().trim();

    switch (key) {
      case "releaseDate":
        const yearMatch = s.match(/\d{4}/);
        if (!yearMatch) return -1;
        const year = parseInt(yearMatch[0]);
        
        const months: Record<string, number> = {
          "январь": 1, "февраль": 2, "март": 3, "апрель": 4, "май": 5,
          "июнь": 6, "июль": 7, "август": 8, "сентябрь": 9, "октябрь": 10, "ноябрь": 11, "декабрь": 12
        };
        
        let month = 0;
        Object.entries(months).forEach(([name, num]) => {
          if (s.includes(name)) month = num;
        });

        return year * 12 + month;

      case "license":
        if (
          s.includes("apache") ||
          s.includes("mit") ||
          s.includes("open") ||
          s.includes("terms") ||
          s.includes("license") ||
          s.includes("cc-by-nc")
        )
          return 100;
        if (s.includes("проприетарная")) return 10;
        return 50;

      case "hardware":
        if (s.includes("edge")) return 100;
        if (s.includes("станция")) return 80;
        if (s.includes("сервер")) return 60;
        if (s.includes("кластер")) return 40;
        return 0;

      case "languages":
        return s.includes("мульти") ? 100 : s.split(",").length;

      case "elo":
      case "context":
      case "size":
        const num = parseFloat(s.replace(/[^\d.]/g, ""));
        if (s.includes("t")) return num * 1000000;
        if (s.includes("b") || s.includes("m")) return num * 1000;
        return isNaN(num) ? -1 : num;

      default:
        return -1;
    }
  };

  const bestValueIds = useMemo(() => {
    const results: Record<string, string[]> = {};
    features.forEach((f) => {
      let maxScore = -1;
      let winners: string[] = [];
      compareList.forEach((model) => {
        const score = getScore(model[f.key as keyof typeof model], f.key);
        if (score > maxScore && score !== -1) {
          maxScore = score;
          winners = [model.id];
        } else if (score === maxScore && score !== -1) {
          winners.push(model.id);
        }
      });
      if (winners.length > 0) results[f.key] = winners;
    });
    return results;
  }, [compareList]);

  const clearAll = () => {
    compareList.forEach((m) => removeFromCompare(m.id));
  };

  return (
    <MainLayout>
      <div className="p-4 md:p-6 grid grid-cols-1 w-full max-w-full">
        <div className="min-w-0 flex flex-col w-full">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Сравнение характеристик</h1>
            {compareList.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearAll}
                className="text-destructive border-destructive/20"
              >
                Очистить всё
              </Button>
            )}
          </div>

          {compareList.length === 0 ? (
            <div className="text-center py-20 border-2 border-dashed rounded-xl bg-muted/10">
              <p className="text-muted-foreground">
                Выберите модели в каталоге для сравнения
              </p>
            </div>
          ) : (
            <div className="w-full border border-border rounded-xl shadow-sm bg-background overflow-hidden">
              <div className="w-full overflow-x-auto overflow-y-auto max-h-[calc(100vh-200px)] custom-scrollbar">
                <table className="w-full text-sm text-left border-collapse min-w-max">
                  <thead>
                    <tr>
                      <th className="sticky left-0 top-0 z-30 bg-background px-4 py-5 border-r border-b border-border min-w-[200px] w-[200px] shadow-[2px_2px_5px_-2px_rgba(0,0,0,0.1)] align-middle">
                        <span className="font-semibold text-muted-foreground uppercase text-xs tracking-wider">
                          Характеристика
                        </span>
                      </th>

                      {compareList.map((model) => (
                        <th
                          key={model.id}
                          className="sticky top-0 z-20 bg-background px-4 py-5 min-w-[300px] w-[300px] text-center align-top border-r border-b border-border last:border-r-0 shadow-[0_2px_5px_-2px_rgba(0,0,0,0.1)]"
                        >
                          <div className="font-bold text-primary text-base mb-3 whitespace-normal">
                            {model.name}
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="h-7 text-xs px-4"
                            onClick={() => removeFromCompare(model.id)}
                          >
                            Удалить
                          </Button>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {features.map((feature) => (
                      <tr
                        key={feature.key}
                        className="hover:bg-muted/10 transition-colors"
                      >
                        <td className="sticky left-0 z-10 bg-background px-4 py-4 font-medium text-foreground border-r border-border shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                          {feature.label}
                        </td>

                        {compareList.map((model) => {
                          const isBest =
                            bestValueIds[feature.key]?.includes(model.id) &&
                            compareList.length > 1;
                          return (
                            <td
                              key={model.id}
                              className={`px-4 py-4 text-center align-top whitespace-pre-wrap border-r border-border last:border-r-0 ${
                                isBest
                                  ? "bg-green-500/10 text-green-700 dark:text-green-400 font-bold"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {model[feature.key as keyof typeof model] || "—"}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default ComparePage;