import type { RadarData, RadarModel, Nation } from "@shared/schema";

export interface IStorage {
  getRadarData(month: string, nation: Nation): Promise<RadarData | undefined>;
  saveRadarData(data: RadarData): Promise<void>;
  getAvailableMonths(): Promise<string[]>;
}

export class MemStorage implements IStorage {
  private radarData: Map<string, RadarData>;

  constructor() {
    this.radarData = new Map();
  }

  private getKey(month: string, nation: Nation): string {
    return `${month}:${nation}`;
  }

  async getRadarData(month: string, nation: Nation): Promise<RadarData | undefined> {
    return this.radarData.get(this.getKey(month, nation));
  }

  async saveRadarData(data: RadarData): Promise<void> {
    this.radarData.set(this.getKey(data.month, data.nation), data);
  }

  async getAvailableMonths(): Promise<string[]> {
    const months = new Set<string>();
    Array.from(this.radarData.values()).forEach(data => {
      months.add(data.month);
    });
    return Array.from(months).sort().reverse();
  }
}

export const storage = new MemStorage();
