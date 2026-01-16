import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, TrendingUp, ArrowUp, ArrowDown, Minus } from "lucide-react";
import type { RadarModel } from "@shared/schema";

interface ModelCardProps {
  model: RadarModel;
  index: number;
}

export function ModelCard({ model, index }: ModelCardProps) {
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("ko-KR").format(num);
  };

  const formatPercent = (num: number) => {
    const sign = num > 0 ? "+" : "";
    return `${sign}${(num * 100).toFixed(1)}%`;
  };

  const getRankChangeDisplay = () => {
    if (model.rankChange === null || model.rankChange === 0) {
      return (
        <span className="flex items-center gap-1 text-muted-foreground">
          <Minus className="h-3 w-3" />
          <span>-</span>
        </span>
      );
    }
    if (model.rankChange > 0) {
      return (
        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
          <ArrowUp className="h-3 w-3" />
          <span>{model.rankChange}</span>
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400">
        <ArrowDown className="h-3 w-3" />
        <span>{Math.abs(model.rankChange)}</span>
      </span>
    );
  };

  const isNewEntry = model.prevSales === 0;

  return (
    <Card 
      className="hover-elevate transition-all duration-200"
      data-testid={`card-model-${model.id}`}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary font-semibold text-sm">
            {index + 1}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-base leading-tight truncate" data-testid={`text-model-name-${model.id}`}>
              {model.modelName}
            </h3>
            <p className="text-sm text-muted-foreground truncate" data-testid={`text-brand-name-${model.id}`}>
              {model.brandName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {isNewEntry && (
            <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800">
              신규
            </Badge>
          )}
          <Badge variant="secondary" className="text-xs">
            #{model.rank}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-2xl font-bold tracking-tight" data-testid={`text-sales-${model.id}`}>
              {formatNumber(model.sales)}
              <span className="text-sm font-normal text-muted-foreground ml-1">대</span>
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              전월 {formatNumber(model.prevSales)}대
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 justify-end">
              <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-semibold text-emerald-600 dark:text-emerald-400" data-testid={`text-mom-abs-${model.id}`}>
                +{formatNumber(model.momAbs)}
              </span>
            </div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5" data-testid={`text-mom-pct-${model.id}`}>
              {formatPercent(model.momPct)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">랭크</span>
              {getRankChangeDisplay()}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="text-xs h-7 px-2"
            data-testid={`button-danawa-link-${model.id}`}
          >
            <a href={model.danawaUrl} target="_blank" rel="noopener noreferrer">
              다나와 원문
              <ExternalLink className="h-3 w-3 ml-1" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
