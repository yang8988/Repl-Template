import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Filter } from "lucide-react";

interface FilterControlsProps {
  minSales: number;
  onMinSalesChange: (value: number) => void;
  excludeNewEntries: boolean;
  onExcludeNewEntriesChange: (value: boolean) => void;
}

export function FilterControls({
  minSales,
  onMinSalesChange,
  excludeNewEntries,
  onExcludeNewEntriesChange,
}: FilterControlsProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-medium text-sm">필터</h3>
        </div>
        <div className="space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="min-sales" className="text-sm">
                최소 판매량
              </Label>
              <span className="text-sm font-medium tabular-nums" data-testid="text-min-sales-value">
                {minSales.toLocaleString("ko-KR")}대
              </span>
            </div>
            <Slider
              id="min-sales"
              min={0}
              max={5000}
              step={100}
              value={[minSales]}
              onValueChange={([value]) => onMinSalesChange(value)}
              data-testid="slider-min-sales"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0</span>
              <span>5,000</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="exclude-new" className="text-sm cursor-pointer">
              신규 진입(전월 0대) 제외
            </Label>
            <Switch
              id="exclude-new"
              checked={excludeNewEntries}
              onCheckedChange={onExcludeNewEntriesChange}
              data-testid="switch-exclude-new"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
