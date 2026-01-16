import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { fetchDanawaData, getDanawaUrl } from "./danawa-scraper";
import { nationSchema } from "@shared/schema";
import type { Nation, RadarData } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/radar/:month/:nation", async (req, res) => {
    try {
      const { month, nation } = req.params;
      
      const nationResult = nationSchema.safeParse(nation);
      if (!nationResult.success) {
        return res.status(400).json({ error: "Invalid nation parameter" });
      }

      if (!/^\d{4}-\d{2}$/.test(month)) {
        return res.status(400).json({ error: "Invalid month format. Use YYYY-MM" });
      }

      let cachedData = await storage.getRadarData(month, nationResult.data);
      
      if (!cachedData) {
        const models = await fetchDanawaData(month, nationResult.data);
        
        const radarData: RadarData = {
          month,
          nation: nationResult.data,
          models,
          lastUpdated: new Date().toISOString(),
        };
        
        await storage.saveRadarData(radarData);
        cachedData = radarData;
      }

      res.json(cachedData);
    } catch (error) {
      console.error("Error fetching radar data:", error);
      res.status(500).json({ error: "Failed to fetch radar data" });
    }
  });

  app.get("/api/months", async (req, res) => {
    try {
      const months = await storage.getAvailableMonths();
      res.json({ months });
    } catch (error) {
      console.error("Error fetching months:", error);
      res.status(500).json({ error: "Failed to fetch available months" });
    }
  });

  app.post("/api/radar/refresh", async (req, res) => {
    try {
      const { month, nation } = req.body;
      
      const nationResult = nationSchema.safeParse(nation);
      if (!nationResult.success) {
        return res.status(400).json({ error: "Invalid nation parameter" });
      }

      if (!/^\d{4}-\d{2}$/.test(month)) {
        return res.status(400).json({ error: "Invalid month format. Use YYYY-MM" });
      }

      const models = await fetchDanawaData(month, nationResult.data);
      
      const radarData: RadarData = {
        month,
        nation: nationResult.data,
        models,
        lastUpdated: new Date().toISOString(),
      };
      
      await storage.saveRadarData(radarData);

      res.json(radarData);
    } catch (error) {
      console.error("Error refreshing radar data:", error);
      res.status(500).json({ error: "Failed to refresh radar data" });
    }
  });

  return httpServer;
}
