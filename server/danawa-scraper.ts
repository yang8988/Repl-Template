import type { RadarModel, Nation } from "@shared/schema";

interface RawModelData {
  rank: number;
  modelName: string;
  brandName: string;
  sales: number;
  prevSales: number;
  momAbs: number;
  momPct: number;
}

function generateMockData(nation: Nation, month: string): RadarModel[] {
  const domesticBrands = [
    { brand: "현대", models: ["그랜저", "아반떼", "투싼", "싼타페", "팰리세이드", "쏘나타", "코나", "아이오닉5", "스타리아", "캐스퍼"] },
    { brand: "기아", models: ["쏘렌토", "K5", "카니발", "스포티지", "K8", "모닝", "셀토스", "EV6", "니로", "레이"] },
    { brand: "제네시스", models: ["G80", "GV70", "GV80", "G70", "GV60"] },
    { brand: "쉐보레", models: ["트레일블레이저", "트랙스", "말리부", "볼트EV"] },
    { brand: "르노코리아", models: ["XM3", "QM6", "SM6", "마스터"] },
    { brand: "쌍용", models: ["토레스", "렉스턴", "티볼리", "코란도"] },
  ];

  const importBrands = [
    { brand: "벤츠", models: ["E-Class", "S-Class", "GLC", "GLE", "C-Class", "A-Class", "CLA", "GLB"] },
    { brand: "BMW", models: ["5시리즈", "3시리즈", "X5", "X3", "7시리즈", "X1", "4시리즈", "i4"] },
    { brand: "아우디", models: ["A6", "Q5", "A4", "Q7", "e-tron", "Q3", "A5"] },
    { brand: "폭스바겐", models: ["티구안", "골프", "파사트", "투아렉", "ID.4"] },
    { brand: "볼보", models: ["XC60", "XC90", "S90", "XC40", "V60"] },
    { brand: "렉서스", models: ["ES", "RX", "NX", "LS", "UX"] },
    { brand: "테슬라", models: ["Model Y", "Model 3", "Model X", "Model S"] },
    { brand: "포르쉐", models: ["카이엔", "마칸", "911", "파나메라", "타이칸"] },
    { brand: "랜드로버", models: ["레인지로버", "디펜더", "디스커버리"] },
    { brand: "미니", models: ["쿠퍼", "컨트리맨", "클럽맨"] },
  ];

  const brands = nation === "domestic" ? domesticBrands : importBrands;
  const models: RadarModel[] = [];
  let id = 1;

  const baseUrl = nation === "domestic"
    ? `https://auto.danawa.com/auto/?Month=${month}-00&Nation=domestic&Tab=Model&Work=record`
    : `https://auto.danawa.com/auto/?Month=${month}-00&Nation=export&Tab=Model&Work=record`;

  for (const brandData of brands) {
    for (const modelName of brandData.models) {
      const sales = Math.floor(Math.random() * 8000) + 200;
      const prevSales = Math.floor(Math.random() * 7000) + 100;
      const momAbs = sales - prevSales;
      const momPct = prevSales > 0 ? momAbs / prevSales : 0;
      const prevRank = Math.floor(Math.random() * 50) + 1;
      const rankChange = Math.floor(Math.random() * 20) - 5;

      models.push({
        id: `${month}-${nation}-${id++}`,
        rank: 0,
        modelName,
        brandName: brandData.brand,
        sales,
        prevSales,
        momAbs,
        momPct: Math.min(momPct, 5),
        prevRank,
        rankChange,
        score: 0,
        nation,
        month,
        danawaUrl: baseUrl,
      });
    }
  }

  return models;
}

function calculateZScore(values: number[]): number[] {
  if (values.length === 0) return [];
  
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const std = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length) || 1;
  
  return values.map(v => (v - mean) / std);
}

function calculateSurgeScores(models: RawModelData[]): RadarModel[] {
  const surgeModels = models.filter(m => m.momAbs > 0);
  
  if (surgeModels.length === 0) return [];

  const momAbsValues = surgeModels.map(m => m.momAbs);
  const momPctValues = surgeModels.map(m => Math.min(m.momPct, 5));
  
  const zMomAbs = calculateZScore(momAbsValues);
  const zMomPct = calculateZScore(momPctValues);

  const scored = surgeModels.map((model, i) => ({
    ...model,
    score: 0.55 * zMomAbs[i] + 0.45 * zMomPct[i],
  }));

  return scored.sort((a, b) => b.score - a.score) as unknown as RadarModel[];
}

export async function fetchDanawaData(month: string, nation: Nation): Promise<RadarModel[]> {
  let rawModels = generateMockData(nation, month);

  rawModels = rawModels.filter(m => m.momAbs > 0);

  const momAbsValues = rawModels.map(m => m.momAbs);
  const momPctValues = rawModels.map(m => Math.min(m.momPct, 5));
  const rankChangeValues = rawModels.map(m => m.rankChange || 0);

  const zMomAbs = calculateZScore(momAbsValues);
  const zMomPct = calculateZScore(momPctValues);
  const zRankChange = calculateZScore(rankChangeValues);

  const scoredModels = rawModels.map((model, i) => ({
    ...model,
    score: 0.55 * zMomAbs[i] + 0.35 * zMomPct[i] + 0.10 * zRankChange[i],
  }));

  scoredModels.sort((a, b) => b.score - a.score);

  return scoredModels.map((model, index) => ({
    ...model,
    rank: index + 1,
  }));
}

export function getDanawaUrl(month: string, nation: Nation): string {
  return `https://auto.danawa.com/auto/?Month=${month}-00&Nation=${nation === "domestic" ? "domestic" : "export"}&Tab=Model&Work=record`;
}
