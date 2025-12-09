import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootStackParamList } from './src/types/navigation';
import CultivarListScreen from './src/screens/CultivarListScreen';
import CultivarDetailScreen from './src/screens/CultivarDetailScreen';
import CultivarFormScreen from './src/screens/CultivarFormScreen';
import PlantFormScreen from './src/screens/PlantFormScreen';
import GrowingInfoScreen from './src/screens/GrowingInfoScreen';
import HarvestReviewScreen from './src/screens/HarvestReviewScreen';
import GardenListScreen from './src/screens/GardenListScreen';
import GardenSetupScreen from './src/screens/GardenSetupScreen';
import GardenEditorScreen from './src/screens/GardenEditorScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="CultivarList"
            screenOptions={{
              headerStyle: {
                backgroundColor: '#034001',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          >
            <Stack.Screen
              name="CultivarList"
              component={CultivarListScreen}
              options={{ title: 'Plant Cultivars' }}
            />
            <Stack.Screen
              name="CultivarDetail"
              component={CultivarDetailScreen}
              options={{ title: 'Cultivar Details' }}
            />
            <Stack.Screen
              name="CultivarForm"
              component={CultivarFormScreen}
              options={({ route }) => ({
                title: route.params?.cultivarId ? 'Edit Cultivar' : 'Add Cultivar',
              })}
            />
            <Stack.Screen
              name="PlantForm"
              component={PlantFormScreen}
              options={{ title: 'Edit Individual Plant' }}
            />
            <Stack.Screen
              name="GrowingInfo"
              component={GrowingInfoScreen}
              options={{ title: 'Growing Information' }}
            />
            <Stack.Screen
              name="HarvestReview"
              component={HarvestReviewScreen}
              options={{ title: 'Harvest Review' }}
            />
            <Stack.Screen
              name="GardenList"
              component={GardenListScreen}
              options={{ title: 'Garden Layouts' }}
            />
            <Stack.Screen
              name="GardenSetup"
              component={GardenSetupScreen}
              options={({ route }) => ({
                title: route.params?.gardenId ? 'Edit Garden' : 'New Garden',
              })}
            />
            <Stack.Screen
              name="GardenEditor"
              component={GardenEditorScreen}
              options={{ title: 'Garden Layout' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

