import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Car } from "lucide-react";
import type { Nation } from "@shared/schema";

interface NationToggleProps {
  value: Nation;
  onChange: (value: Nation) => void;
}

export function NationToggle({ value, onChange }: NationToggleProps) {
  return (
    <div className="flex items-center gap-2">
      <Car className="h-4 w-4 text-muted-foreground" />
      <Tabs value={value} onValueChange={(v) => onChange(v as Nation)}>
        <TabsList className="grid w-[180px] grid-cols-2">
          <TabsTrigger value="domestic" data-testid="tab-domestic">
            국산
          </TabsTrigger>
          <TabsTrigger value="export" data-testid="tab-export">
            수입
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
