import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, BarChart3, Trophy } from "lucide-react";
import type { RadarModel } from "@shared/schema";

interface StatsHeaderProps {
  models: RadarModel[];
  lastUpdated: string | null;
}

export function StatsHeader({ models, lastUpdated }: StatsHeaderProps) {
  const totalSurge = models.reduce((sum, m) => sum + m.momAbs, 0);
  const avgPctChange = models.length > 0
    ? models.reduce((sum, m) => sum + m.momPct, 0) / models.length
    : 0;
  const topModel = models[0];

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">총 급상승량</p>
                <p className="text-xl font-bold" data-testid="text-total-surge">
                  +{totalSurge.toLocaleString("ko-KR")}대
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                <BarChart3 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">평균 증가율</p>
                <p className="text-xl font-bold" data-testid="text-avg-pct">
                  +{(avgPctChange * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <Trophy className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">1위 급상승</p>
                <p className="text-xl font-bold truncate max-w-[140px]" data-testid="text-top-model">
                  {topModel?.modelName || "-"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {lastUpdated && (
        <p className="text-xs text-muted-foreground text-right" data-testid="text-last-updated">
          마지막 업데이트: {formatDate(lastUpdated)}
        </p>
      )}
    </div>
  );
}
