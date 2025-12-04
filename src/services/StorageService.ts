import AsyncStorage from '@react-native-async-storage/async-storage';
import { Cultivar, Plant } from '../types/Cultivar';

const STORAGE_KEY = '@my_plants_cultivars';

export class StorageService {
  static async getCultivars(): Promise<Cultivar[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        // Convert date strings back to Date objects
        return parsed.map((cultivar: any) => ({
          ...cultivar,
          germinationDate: cultivar.germinationDate ? new Date(cultivar.germinationDate) : (cultivar.datePlanted ? new Date(cultivar.datePlanted) : new Date()),
          dateHarvested: cultivar.dateHarvested ? new Date(cultivar.dateHarvested) : undefined,
          createdAt: new Date(cultivar.createdAt),
          updatedAt: new Date(cultivar.updatedAt),
          plants: cultivar.plants ? cultivar.plants.map((plant: any) => ({
            ...plant,
            datePlanted: plant.datePlanted ? new Date(plant.datePlanted) : undefined,
            dateHarvested: plant.dateHarvested ? new Date(plant.dateHarvested) : undefined,
            createdAt: new Date(plant.createdAt),
            updatedAt: new Date(plant.updatedAt),
          })) : undefined,
        }));
      }
      return [];
    } catch (error) {
      console.error('Error loading cultivars:', error);
      return [];
    }
  }

  static async saveCultivars(cultivars: Cultivar[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cultivars));
    } catch (error) {
      console.error('Error saving cultivars:', error);
      throw error;
    }
  }

  static async addCultivar(cultivar: Omit<Cultivar, 'id' | 'createdAt' | 'updatedAt'>): Promise<Cultivar> {
    const cultivars = await this.getCultivars();
    const newCultivar: Cultivar = {
      ...cultivar,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    cultivars.push(newCultivar);
    await this.saveCultivars(cultivars);
    return newCultivar;
  }

  static async updateCultivar(id: string, updates: Partial<Cultivar>): Promise<Cultivar | null> {
    const cultivars = await this.getCultivars();
    const index = cultivars.findIndex(c => c.id === id);
    
    if (index === -1) {
      return null;
    }

    cultivars[index] = {
      ...cultivars[index],
      ...updates,
      id, // Ensure id doesn't change
      updatedAt: new Date(),
    };

    await this.saveCultivars(cultivars);
    return cultivars[index];
  }

  static async deleteCultivar(id: string): Promise<boolean> {
    const cultivars = await this.getCultivars();
    const filtered = cultivars.filter(c => c.id !== id);
    
    if (filtered.length === cultivars.length) {
      return false; // No cultivar was deleted
    }

    await this.saveCultivars(filtered);
    return true;
  }

  static async getCultivarById(id: string): Promise<Cultivar | null> {
    const cultivars = await this.getCultivars();
    return cultivars.find(c => c.id === id) || null;
  }

  // Plant-specific operations
  static async getPlant(cultivarId: string, plantNumber: number): Promise<Plant | null> {
    const cultivar = await this.getCultivarById(cultivarId);
    if (!cultivar || !cultivar.plants) {
      return null;
    }
    return cultivar.plants.find(p => p.plantNumber === plantNumber) || null;
  }

  static async updatePlant(
    cultivarId: string,
    plantNumber: number,
    updates: Partial<Omit<Plant, 'plantNumber' | 'createdAt'>>
  ): Promise<Plant | null> {
    const cultivars = await this.getCultivars();
    const cultivarIndex = cultivars.findIndex(c => c.id === cultivarId);
    
    if (cultivarIndex === -1) {
      return null;
    }

    // Initialize plants array if it doesn't exist
    if (!cultivars[cultivarIndex].plants) {
      cultivars[cultivarIndex].plants = [];
    }

    const plants = cultivars[cultivarIndex].plants!;
    let plantIndex = plants.findIndex(p => p.plantNumber === plantNumber);

    if (plantIndex === -1) {
      // Create new plant if it doesn't exist
      const newPlant: Plant = {
        plantNumber,
        datePlanted: updates.datePlanted,
        dateHarvested: updates.dateHarvested,
        diseaseOrBugs: updates.diseaseOrBugs,
        soilAmendments: updates.soilAmendments,
        notes: updates.notes,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      plants.push(newPlant);
      plantIndex = plants.length - 1;
    } else {
      // Update existing plant
      plants[plantIndex] = {
        ...plants[plantIndex],
        ...updates,
        plantNumber, // Keep plant number the same
        updatedAt: new Date(),
      };
    }

    cultivars[cultivarIndex].updatedAt = new Date();
    await this.saveCultivars(cultivars);
    return plants[plantIndex];
  }

  static async initializePlants(cultivarId: string): Promise<boolean> {
    const cultivar = await this.getCultivarById(cultivarId);
    if (!cultivar) {
      return false;
    }

    // Only initialize if plants array doesn't exist
    if (!cultivar.plants || cultivar.plants.length === 0) {
      const plants: Plant[] = [];
      for (let i = 1; i <= cultivar.numberPlanted; i++) {
        plants.push({
          plantNumber: i,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
      await this.updateCultivar(cultivarId, { plants });
    }
    return true;
  }

  static async harvestAllPlants(cultivarId: string, harvestDate: Date): Promise<boolean> {
    const cultivars = await this.getCultivars();
    const cultivarIndex = cultivars.findIndex(c => c.id === cultivarId);
    
    if (cultivarIndex === -1) {
      return false;
    }

    // Initialize plants if they don't exist
    if (!cultivars[cultivarIndex].plants) {
      await this.initializePlants(cultivarId);
      const updatedCultivar = await this.getCultivarById(cultivarId);
      if (!updatedCultivar) return false;
      cultivars[cultivarIndex] = updatedCultivar;
    }

    const plants = cultivars[cultivarIndex].plants!;
    
    // Update all plants with harvest date
    plants.forEach(plant => {
      plant.dateHarvested = harvestDate;
      plant.updatedAt = new Date();
    });

    // Also set the cultivar's harvest date so it shows in the UI
    cultivars[cultivarIndex].dateHarvested = harvestDate;
    cultivars[cultivarIndex].updatedAt = new Date();
    await this.saveCultivars(cultivars);
    return true;
  }

  static async plantAllPlants(cultivarId: string, plantedDate: Date): Promise<boolean> {
    const cultivars = await this.getCultivars();
    const cultivarIndex = cultivars.findIndex(c => c.id === cultivarId);
    
    if (cultivarIndex === -1) {
      return false;
    }

    // Initialize plants if they don't exist
    if (!cultivars[cultivarIndex].plants) {
      await this.initializePlants(cultivarId);
      const updatedCultivar = await this.getCultivarById(cultivarId);
      if (!updatedCultivar) return false;
      cultivars[cultivarIndex] = updatedCultivar;
    }

    const plants = cultivars[cultivarIndex].plants!;
    
    // Update all plants with planted date
    plants.forEach(plant => {
      plant.datePlanted = plantedDate;
      plant.updatedAt = new Date();
    });

    cultivars[cultivarIndex].updatedAt = new Date();
    await this.saveCultivars(cultivars);
    return true;
  }
}
