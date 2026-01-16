import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { MonthSelector } from "@/components/month-selector";
import { NationToggle } from "@/components/nation-toggle";
import { FilterControls } from "@/components/filter-controls";
import { StatsHeader } from "@/components/stats-header";
import { ModelGrid } from "@/components/model-grid";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { RefreshCw, Radar, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Nation, RadarData, RadarModel } from "@shared/schema";

function getDefaultMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const prevMonth = month === 0 ? 12 : month;
  const prevYear = month === 0 ? year - 1 : year;
  return `${prevYear}-${String(prevMonth).padStart(2, "0")}`;
}

function generateMonthOptions(): string[] {
  const months: string[] = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    months.push(`${year}-${String(month).padStart(2, "0")}`);
  }
  return months;
}

export default function Dashboard() {
  const [selectedMonth, setSelectedMonth] = useState(getDefaultMonth());
  const [nation, setNation] = useState<Nation>("domestic");
  const [minSales, setMinSales] = useState(300);
  const [excludeNewEntries, setExcludeNewEntries] = useState(false);

  const monthOptions = useMemo(() => generateMonthOptions(), []);

  const { data, isLoading, error, isFetching } = useQuery<RadarData>({
    queryKey: ["/api/radar", selectedMonth, nation],
  });

  const refreshMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/radar/refresh", {
        month: selectedMonth,
        nation,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/radar", selectedMonth, nation] });
    },
  });

  const filteredModels = useMemo(() => {
    if (!data?.models) return [];
    
    let models = data.models;
    
    if (minSales > 0) {
      models = models.filter((m: RadarModel) => m.sales >= minSales);
    }
    
    if (excludeNewEntries) {
      models = models.filter((m: RadarModel) => m.prevSales > 0);
    }
    
    return models.slice(0, 20);
  }, [data?.models, minSales, excludeNewEntries]);

  const formatMonthTitle = (month: string) => {
    const [year, monthNum] = month.split("-");
    return `${year}년 ${parseInt(monthNum)}월`;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Radar className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight">급상승 레이더</h1>
                <p className="text-xs text-muted-foreground">다나와 자동차 판매실적</p>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <MonthSelector
                value={selectedMonth}
                onChange={setSelectedMonth}
                months={monthOptions}
              />
              <NationToggle value={nation} onChange={setNation} />
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => refreshMutation.mutate()}
                  disabled={isFetching || refreshMutation.isPending}
                  data-testid="button-refresh"
                >
                  <RefreshCw className={`h-4 w-4 ${isFetching || refreshMutation.isPending ? "animate-spin" : ""}`} />
                </Button>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-1" data-testid="text-page-title">
            {formatMonthTitle(selectedMonth)} {nation === "domestic" ? "국산" : "수입"} 급상승 TOP 20
          </h2>
          <p className="text-muted-foreground text-sm">
            전월 대비 판매량 급상승 모델을 점수 기반으로 정렬합니다
          </p>
        </div>

        {error ? (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              데이터를 불러오는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.
            </AlertDescription>
          </Alert>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="space-y-4">
            <FilterControls
              minSales={minSales}
              onMinSalesChange={setMinSales}
              excludeNewEntries={excludeNewEntries}
              onExcludeNewEntriesChange={setExcludeNewEntries}
            />
          </aside>

          <div className="space-y-6">
            <StatsHeader
              models={filteredModels}
              lastUpdated={data?.lastUpdated || null}
            />
            <ModelGrid models={filteredModels} isLoading={isLoading} />
          </div>
        </div>
      </main>

      <footer className="border-t py-6 mt-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            데이터 출처:{" "}
            <a
              href="https://auto.danawa.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              다나와 자동차
            </a>
            {" "}(KAMA/KAIDA 공식 자료 기반)
          </p>
          <p className="mt-1 text-xs">
            급상승 점수는 전월대비 증감, 증감률, 랭크 변화를 종합하여 산출됩니다
          </p>
        </div>
      </footer>
    </div>
  );
}
