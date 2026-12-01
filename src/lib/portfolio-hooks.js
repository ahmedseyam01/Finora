"use client";
/* hook بيحسب ملخص المحفظة من المعاملات المحفوظة */
import { useMemo } from "react";
import { useStore } from "@/components/demo-store";
import { getStock, getCandles, getTradingDays } from "./demo-data";
import { portfolioSummary, equityHistory } from "./finance";

export function usePortfolio() {
  const { transactions } = useStore();
  return useMemo(() => {
    const summary = portfolioSummary(
      transactions,
      (t) => getStock(t)?.price ?? 0,
      (t) => getStock(t)?.sector ?? "other"
    );
    const history = equityHistory(transactions, getCandles, getTradingDays());
    return { ...summary, history };
  }, [transactions]);
}
