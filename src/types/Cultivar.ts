export type PhotoType = 'seedling' | 'growth' | 'flower' | 'fruit' | 'harvest' | 'disease' | 'other';

export interface PlantPhoto {
  id: string;
  uri: string;              // Local file path
  caption?: string;
  dateTaken: Date;
  photoType: PhotoType;
}

export const PHOTO_TYPES: { value: PhotoType; label: string; icon: string }[] = [
  { value: 'seedling', label: 'Seedling', icon: 'sprout' },
  { value: 'growth', label: 'Growth', icon: 'leaf' },
  { value: 'flower', label: 'Flower', icon: 'flower' },
  { value: 'fruit', label: 'Fruit', icon: 'food-apple' },
  { value: 'harvest', label: 'Harvest', icon: 'basket' },
  { value: 'disease', label: 'Disease/Pest', icon: 'bug' },
  { value: 'other', label: 'Other', icon: 'camera' },
];

export interface Plant {
  plantNumber: number;
  datePlanted?: Date;
  dateHarvested?: Date;
  diseaseOrBugs?: string;
  soilAmendments?: string;
  notes?: string;
  photos?: PlantPhoto[];    // Photos for individual plant
  createdAt: Date;
  updatedAt: Date;
}

export interface Cultivar {
  id: string;
  name: string;
  numberPlanted: number;
  germinationDate: Date;
  dateHarvested?: Date;
  diseaseOrBugs?: string;
  soilAmendments?: string;
  notes?: string;
  plants?: Plant[];
  // Harvest Review fields
  rating?: number;              // 1-5 stars
  harvestNotes?: string;        // Notes about the harvest (taste, quality, etc.)
  spaceUsedSqFt?: number;       // Square feet used
  yieldCount?: number;          // How many harvested
  yieldUnit?: string;           // "fruits", "lbs", "bunches"
  doNotGrowAgain?: boolean;     // Blacklist flag
  photos?: PlantPhoto[];        // Photos for cultivar
  createdAt: Date;
  updatedAt: Date;
}

// Yield unit options
export const YIELD_UNITS = [
  'fruits',
  'lbs',
  'oz',
  'bunches',
  'heads',
  'ears',
  'pods',
  'bulbs',
];

export interface CultivarFormData {
  name: string;
  numberPlanted: string;
  germinationDate: Date;
  diseaseOrBugs: string;
  soilAmendments: string;
  notes: string;
}

export interface PlantFormData {
  cultivarName: string;
  plantNumber: number;
  datePlanted?: Date;
  dateHarvested?: Date;
  diseaseOrBugs: string;
  soilAmendments: string;
  notes: string;
}
