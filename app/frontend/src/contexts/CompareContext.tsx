import React, { createContext, useContext, useState } from "react";
import { LLMModel } from "@/data/llmModels";

interface CompareContextType {
  compareList: LLMModel[];
  addToCompare: (model: LLMModel) => void;
  removeFromCompare: (modelId: string) => void;
  isInCompare: (modelId: string) => boolean;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [compareList, setCompareList] = useState<LLMModel[]>([]);

  const addToCompare = (model: LLMModel) => {
    if (!compareList.some((m) => m.id === model.id)) {
      setCompareList((prev) => [...prev, model]);
    }
  };

  const removeFromCompare = (modelId: string) => {
    setCompareList((prev) => prev.filter((m) => m.id !== modelId));
  };

  const isInCompare = (modelId: string) =>
    compareList.some((m) => m.id === modelId);

  return (
    <CompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        isInCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const context = useContext(CompareContext);
  if (!context)
    throw new Error("useCompare must be used within CompareProvider");
  return context;
};
