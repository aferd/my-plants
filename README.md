# My Plants - Plant Breeding Tracker

A React Native iOS application for tracking plant breeding cultivars. This app allows you to manage plant breeding records including planting dates, harvest information, disease tracking, and soil amendments.

## Features

- ✅ **CRUD Operations**: Create, Read, Update, and Delete cultivar records
- 📝 **Comprehensive Tracking**: Record name, quantity, dates, diseases, soil amendments, and notes
- 🎨 **Modern UI**: Built with React Native Paper (Material Design)
- 💾 **Local Storage**: Data persists on device using AsyncStorage
- 🔍 **Search**: Quickly find cultivars by name
- 📱 **iOS Optimized**: Designed specifically for iOS devices

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** or **yarn**
- **Xcode** (for iOS development) - [Download from Mac App Store](https://apps.apple.com/us/app/xcode/id497799835)
- **CocoaPods** (for iOS dependencies) - Install with: `sudo gem install cocoapods`
- **Expo CLI** (optional but recommended) - Install with: `npm install -g expo-cli`

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Install iOS Dependencies (if running on physical device or simulator)

```bash
cd ios
pod install
cd ..
```

### 3. Run the Application

#### Option A: Using Expo Go (Easiest for beginners)

```bash
npm start
```

This will open Expo DevTools in your browser. You can then:
- Press `i` to open in iOS Simulator (requires Xcode)
- Scan the QR code with your iPhone camera to open in Expo Go app

#### Option B: Direct iOS Build

```bash
npm run ios
```

This will build and run the app directly in the iOS Simulator.

## Project Structure

```
my-plants/
├── App.tsx                 # Main app component with navigation
├── src/
│   ├── screens/
│   │   ├── CultivarListScreen.tsx      # List view of all cultivars
│   │   ├── CultivarFormScreen.tsx      # Add/Edit form
│   │   └── CultivarDetailScreen.tsx    # Detailed view of a cultivar
│   ├── services/
│   │   └── StorageService.ts           # Data persistence logic
│   └── types/
│       ├── Cultivar.ts                 # Data models
│       └── navigation.ts               # Navigation types
├── package.json
└── app.json
```

## How to Use

### Adding a New Cultivar

1. Tap the **+** (floating action button) on the main screen
2. Fill in the required fields:
   - Cultivar Name (required)
   - Number Planted (required)
   - Date Planted (defaults to today)
3. Optionally add:
   - Harvest date
   - Disease or bug infestation notes
   - Soil amendments used
   - General notes
4. Tap **Add Cultivar** to save

### Viewing Cultivar Details

- Tap on any cultivar card in the list to view full details
- See all information including planting dates, harvest dates, and notes

### Editing a Cultivar

- From the list: Tap the pencil icon on the cultivar card
- From detail view: Tap the pencil icon in the header or use the **Edit Cultivar** button

### Deleting a Cultivar

- From detail view: Tap the delete icon or **Delete Cultivar** button
- Confirm the deletion in the alert dialog

### Searching

- Use the search bar at the top of the list screen to filter cultivars by name

## Technologies Used

- **React Native** - Mobile framework
- **TypeScript** - Type-safe JavaScript
- **Expo** - Development platform
- **React Navigation** - Navigation library
- **React Native Paper** - Material Design UI components
- **AsyncStorage** - Local data persistence
- **date-fns** - Date formatting utilities

## Data Fields

Each cultivar record includes:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Name | Text | Yes | Name of the cultivar |
| Number Planted | Number | Yes | Quantity planted |
| Date Planted | Date | Yes | When it was planted |
| Date Harvested | Date | No | When it was harvested |
| Disease or Bugs | Text | No | Notes about infestations |
| Soil Amendments | Text | No | Soil treatments applied |
| Notes | Text | No | General observations |

## Troubleshooting

### The app won't start

1. Clear the cache: `npm start -- --clear`
2. Reinstall dependencies: `rm -rf node_modules && npm install`
3. For iOS: `cd ios && pod install && cd ..`

### Date picker not showing

Make sure you have `@react-native-community/datetimepicker` installed:
```bash
npm install @react-native-community/datetimepicker
```

### Styles look wrong

Ensure React Native Paper is properly initialized in `App.tsx` with the `PaperProvider` component.

## Future Enhancements

Possible features to add:
- Photo uploads for cultivars
- Export data to CSV/JSON
- Cloud sync between devices
- Charts and analytics
- Reminder notifications
- Weather tracking integration

## License

This project is open source and available for personal use.

## Support

For issues or questions, please refer to the React Native and Expo documentation:
- [React Native Docs](https://reactnative.dev/docs/getting-started)
- [Expo Docs](https://docs.expo.dev/)
- [React Native Paper](https://callstack.github.io/react-native-paper/)

