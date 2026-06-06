"use client";

import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

interface ProductOptionsContextValue {
  selectedOptions: Record<string, string>;
  setSelectedOption: (slug: string, value: string) => void;
  optionsErrors: Record<string, string>;
  setOptionsErrors: (errors: Record<string, string>) => void;
  hasRequiredOptions: boolean;
  validateOptions: () => boolean;
}

export const ProductOptionsContext = createContext<ProductOptionsContextValue | null>(null);

export function ProductOptionsProvider({
  children,
  hasRequiredOptions,
  requiredFields,
}: {
  children: ReactNode;
  hasRequiredOptions: boolean;
  requiredFields: { slug: string; label: string }[];
}) {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [optionsErrors, setOptionsErrors] = useState<Record<string, string>>({});

  const setSelectedOption = (slug: string, value: string) => {
    setOptionsErrors((prev) => ({ ...prev, [slug]: "" }));
    setSelectedOptions((prev) => ({ ...prev, [slug]: value }));
  };

  const validateOptions = () => {
    const newErrors: Record<string, string> = {};
    let isValid = true;
    for (const field of requiredFields) {
      if (!selectedOptions[field.slug]) {
        newErrors[field.slug] = `Please select a ${field.label || field.slug}.`;
        isValid = false;
      }
    }
    setOptionsErrors(newErrors);
    return isValid;
  };

  return (
    <ProductOptionsContext.Provider
      value={{
        selectedOptions,
        setSelectedOption,
        optionsErrors,
        setOptionsErrors,
        hasRequiredOptions,
        validateOptions,
      }}
    >
      {children}
    </ProductOptionsContext.Provider>
  );
}

export function useProductOptions() {
  const ctx = useContext(ProductOptionsContext);
  if (!ctx) {
    return {
      selectedOptions: {},
      setSelectedOption: () => {},
      optionsErrors: {},
      setOptionsErrors: () => {},
      hasRequiredOptions: false,
      validateOptions: () => true,
    };
  }
  return ctx;
}
