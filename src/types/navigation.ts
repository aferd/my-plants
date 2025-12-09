export type RootStackParamList = {
  CultivarList: undefined;
  CultivarDetail: { cultivarId: string };
  CultivarForm: { cultivarId?: string };
  PlantForm: { cultivarId: string; plantNumber: number };
  GrowingInfo: { cultivarName: string };
  HarvestReview: { cultivarId: string };
  GardenList: undefined;
  GardenSetup: { gardenId?: string };
  GardenEditor: { gardenId: string };
};
