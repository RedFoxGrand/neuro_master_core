import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Brain,
  Cpu,
  Globe,
  Scale,
  Trophy,
  Calendar,
  Code2,
  ExternalLink,
  X,
  Building2,
  MapPin,
} from "lucide-react";
import { LLMModel } from "@/data/llmModels";
import { useCompare } from "@/contexts/CompareContext";

interface LLMCardProps {
  model: LLMModel;
}

const LLMCard: React.FC<LLMCardProps> = ({ model }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { addToCompare, removeFromCompare, isInCompare } = useCompare();
  const selected = isInCompare(model.id);
  const getLicenseVariant = (license: string) => {
    const lowerLicense = license.toLowerCase();
    if (
      lowerLicense.includes("apache") ||
      lowerLicense.includes("mit") ||
      lowerLicense.includes("open") ||
      lowerLicense.includes("terms") ||
      lowerLicense.includes("license") ||
      lowerLicense.includes("cc-by-nc")
    ) {
      return "default";
    }
    if (lowerLicense.includes("проприетарная")) return "destructive";
    return "secondary";
  };

  return (
    <>
      {/* Мини-карточка (кликабельная) */}
      <Card
        className="flex flex-col h-full hover:shadow-md transition-all cursor-pointer hover:border-primary/50 group"
        onClick={() => setIsModalOpen(true)}
      >
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start gap-2 mb-2">
            <Badge
              variant="outline"
              className="flex gap-1 items-center bg-background shrink-0 max-w-[130px]"
            >
              <Globe className="h-3 w-3 shrink-0" />
              <span className="truncate">
                {model.developer !== "—" ? model.developer : model.country}
              </span>
            </Badge>
            <Badge
              variant={getLicenseVariant(model.license)}
              className="max-w-[200px] px-1.5 text-[12px]"
              title={model.license}
            >
              {model.license}
            </Badge>
          </div>

          <Button
            variant={selected ? "default" : "outline"}
            size="sm"
            className="h-6 px-2 text-[10px] shrink-0 z-10"
            onClick={(e) => {
              e.stopPropagation();
              selected ? removeFromCompare(model.id) : addToCompare(model);
            }}
          >
            {selected ? "В сравнении" : "+ Сравнить"}
          </Button>

          <CardTitle className="text-xl flex items-center gap-2 group-hover:text-primary transition-colors">
            <Brain className="h-5 w-5 text-primary shrink-0" />
            <span className="truncate">{model.name}</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-grow space-y-4 text-sm">
          <div className="bg-muted p-3 rounded-md">
            <p className="font-medium text-foreground mb-1">Специализация:</p>
            <p className="text-muted-foreground line-clamp-2 text-xs">
              {model.specialization}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-y-3 gap-x-2">
            <div className="flex items-center gap-2" title="Дата выхода">
              <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-xs">{model.releaseDate}</span>
            </div>
            <div className="flex items-center gap-2" title="Размер параметров">
              <Scale className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-xs truncate">
                {model.size !== "—" ? model.size : "N/A"}
              </span>
            </div>
            <div className="flex items-center gap-2" title="Размер контекста">
              <Code2 className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-xs truncate">{model.context}</span>
            </div>
            <div
              className="flex items-center gap-2"
              title="Рейтинг LMArena Elo"
            >
              <Trophy className="h-4 w-4 text-yellow-500 shrink-0" />
              <span className="text-xs font-medium">Elo: {model.elo}</span>
            </div>
          </div>

          <div>
            <p className="font-medium flex items-center gap-2 mb-1">
              <Cpu className="h-4 w-4" /> Архитектура
            </p>
            <p className="text-muted-foreground text-xs line-clamp-2">
              {model.architecture}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Всплывающее подробное окно (модалка) */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-background w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Шапка окна */}
            <div className="flex justify-between items-center p-5 border-b border-border bg-card">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <Brain className="h-7 w-7 text-primary" />
                {model.name}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-md hover:bg-destructive hover:text-destructive-foreground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Тело окна со всеми характеристиками */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
                <div>
                  <p className="text-muted-foreground mb-1 flex items-center gap-1.5">
                    <Building2 className="h-4 w-4" /> Разработчик
                  </p>
                  <p className="font-medium">{model.developer}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1 flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" /> Страна
                  </p>
                  <p className="font-medium">{model.country}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1 flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" /> Дата выхода
                  </p>
                  <p className="font-medium">{model.releaseDate}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1 flex items-center gap-1.5">
                    <Scale className="h-4 w-4" /> Параметры (Всего/Акт.)
                  </p>
                  <p className="font-medium">{model.size}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1 flex items-center gap-1.5">
                    <Code2 className="h-4 w-4" /> Окно контекста
                  </p>
                  <p className="font-medium">{model.context}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1 flex items-center gap-1.5">
                    <Trophy className="h-4 w-4 text-yellow-500" /> LMArena Elo
                  </p>
                  <p className="font-medium">{model.elo}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-muted/30 p-4 rounded-lg border border-border/50">
                  <p className="text-muted-foreground mb-1 font-medium">
                    Специализация
                  </p>
                  <p className="leading-relaxed">{model.specialization}</p>
                </div>

                <div>
                  <p className="text-muted-foreground mb-1 font-medium flex items-center gap-1.5">
                    <Cpu className="h-4 w-4" /> Архитектура
                  </p>
                  <p className="leading-relaxed">{model.architecture}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-muted-foreground mb-1 font-medium">
                      Аппаратные требования
                    </p>
                    <p className="leading-relaxed">{model.hardware}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1 font-medium">
                      Основные бенчмарки
                    </p>
                    <p className="leading-relaxed">{model.benchmarks}</p>
                  </div>
                </div>

                <div>
                  <p className="text-muted-foreground mb-1 font-medium">
                    Поддерживаемые языки
                  </p>
                  <p className="leading-relaxed">{model.languages}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-between items-center p-5 gap-4 border-t border-border bg-card">
              <Badge
                variant={getLicenseVariant(model.license)}
                className="text-sm px-3 py-1 whitespace-normal text-left"
              >
                Лицензия: {model.license}
              </Badge>

              {model.sourceUrl && model.sourceUrl !== "—" && (
                <a
                  href={model.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-primary hover:text-primary/80 hover:underline transition-colors font-medium text-sm whitespace-nowrap ml-auto"
                >
                  Источник <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LLMCard;
