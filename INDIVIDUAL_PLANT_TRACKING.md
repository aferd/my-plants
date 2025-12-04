# Individual Plant Tracking Feature

## Overview
This feature allows you to track individual plants within a cultivar. When you create a cultivar with a certain number of plants (e.g., 10), you can now click on the "Number Planted" chip to select and track each plant individually.

## How It Works

### 1. From the Cultivar Detail Screen
- Navigate to any cultivar's detail page
- Find the "Number Planted" chip (it has a light green background and shows a hint to tap)
- **Tap the chip** to open the plant selector modal

### 2. Plant Selector Modal
- A modal appears showing all individual plants (Plant #1, Plant #2, etc.)
- Plants that have tracking data show a **green leaf icon** and "Has tracking data"
- Plants without data show a **gray leaf icon** and "No data yet"
- **Select a plant number** to edit its individual data

### 3. Individual Plant Form
- Shows the **cultivar name** (read-only)
- Shows the **plant number** you selected (e.g., "Plant #5")
- You can track for each individual plant:
  - Date Harvested
  - Disease or Bug Infestation
  - Soil Amendments
  - Notes
- All changes are saved to that specific plant

### 4. Data Persistence
- Individual plant data is stored within the cultivar
- Each plant's data is independent
- The cultivar retains its overall information (name, date planted, number planted)
- Individual plants have their own tracking fields

## Technical Changes Made

### 1. Data Models (`src/types/Cultivar.ts`)
```typescript
// New Plant interface
export interface Plant {
  plantNumber: number;
  dateHarvested?: Date;
  diseaseOrBugs?: string;
  soilAmendments?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Updated Cultivar to include plants array
export interface Cultivar {
  // ... existing fields ...
  plants?: Plant[];  // NEW: Array of individual plant data
}

// New form data for plant editing
export interface PlantFormData {
  cultivarName: string;
  plantNumber: number;
  dateHarvested?: Date;
  diseaseOrBugs: string;
  soilAmendments: string;
  notes: string;
}
```

### 2. Storage Service (`src/services/StorageService.ts`)
New methods added:
- `getPlant(cultivarId, plantNumber)` - Get individual plant data
- `updatePlant(cultivarId, plantNumber, updates)` - Update or create plant data
- `initializePlants(cultivarId)` - Initialize empty plant records when first accessed

### 3. Navigation (`src/types/navigation.ts` & `App.tsx`)
- Added `PlantForm` screen to navigation
- New route: `PlantForm: { cultivarId: string; plantNumber: number }`

### 4. New Screen (`src/screens/PlantFormScreen.tsx`)
- Displays cultivar name and plant number at top
- Form fields for individual plant tracking
- Saves data specific to that plant number

### 5. Updated Detail Screen (`src/screens/CultivarDetailScreen.tsx`)
- Clickable "Number Planted" chip
- Modal with scrollable list of all plants
- Visual indicators for plants with/without data
- Auto-initializes plant array when first accessed

## User Flow Example

1. **Create a cultivar**: "Tomato Hybrid 1" with 5 plants
2. **View cultivar details**: See overall information
3. **Tap "5 (tap to track individual plants)"**
4. **Modal opens**: Shows Plant #1 through Plant #5
5. **Select "Plant #3"**: Navigate to plant form
6. **Add data**: Mark harvested date, note any diseases
7. **Save**: Data saved to Plant #3 only
8. **Return to list**: Plant #3 now shows green icon (has data)
9. **Select other plants**: Track each one independently

## Benefits

✅ **Granular Tracking**: Track each plant's individual progress
✅ **Selective Data Entry**: Only add data for plants that need it
✅ **Visual Indicators**: Quickly see which plants have been tracked
✅ **Flexible**: Can track some or all plants in a cultivar
✅ **Organized**: All data stays within the parent cultivar

## Future Enhancements

Potential additions:
- Bulk operations (mark all as harvested)
- Plant comparison view
- Individual plant photos
- Performance metrics per plant
- Clone/copy data from one plant to another

