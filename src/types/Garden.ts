export interface GardenCell {
  cultivarId?: string;
  cultivarName?: string;
}

export interface Garden {
  id: string;
  name: string;
  rows: number;
  columns: number;
  cells: GardenCell[][];  // 2D array [row][column]
  createdAt: Date;
  updatedAt: Date;
}

export interface GardenFormData {
  name: string;
  rows: string;
  columns: string;
}

