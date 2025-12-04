import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, HelperText, Text } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { PlantFormData } from '../types/Cultivar';
import { StorageService } from '../services/StorageService';
import DateTimePicker from '@react-native-community/datetimepicker';

type Props = NativeStackScreenProps<RootStackParamList, 'PlantForm'>;

export default function PlantFormScreen({ navigation, route }: Props) {
  const { cultivarId, plantNumber } = route.params;
  const [loading, setLoading] = useState(false);
  const [showPlantedDatePicker, setShowPlantedDatePicker] = useState(false);
  const [showHarvestedDatePicker, setShowHarvestedDatePicker] = useState(false);
  
  const [formData, setFormData] = useState<PlantFormData>({
    cultivarName: '',
    plantNumber: plantNumber,
    datePlanted: undefined,
    dateHarvested: undefined,
    diseaseOrBugs: '',
    soilAmendments: '',
    notes: '',
  });

  useEffect(() => {
    loadPlantData();
  }, [cultivarId, plantNumber]);

  const loadPlantData = async () => {
    const cultivar = await StorageService.getCultivarById(cultivarId);
    if (!cultivar) return;

    const plant = await StorageService.getPlant(cultivarId, plantNumber);
    
    setFormData({
      cultivarName: cultivar.name,
      plantNumber: plantNumber,
      datePlanted: plant?.datePlanted,
      dateHarvested: plant?.dateHarvested,
      diseaseOrBugs: plant?.diseaseOrBugs || '',
      soilAmendments: plant?.soilAmendments || '',
      notes: plant?.notes || '',
    });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await StorageService.updatePlant(cultivarId, plantNumber, {
        datePlanted: formData.datePlanted,
        dateHarvested: formData.dateHarvested,
        diseaseOrBugs: formData.diseaseOrBugs.trim() || undefined,
        soilAmendments: formData.soilAmendments.trim() || undefined,
        notes: formData.notes.trim() || undefined,
      });

      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save plant data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPlantedToAll = async () => {
    if (!formData.datePlanted) {
      Alert.alert('No Planted Date', 'Please set a planted date first before applying to all plants.');
      return;
    }

    const cultivar = await StorageService.getCultivarById(cultivarId);
    
    Alert.alert(
      'Apply to All Plants',
      `Set planted date ${formData.datePlanted.toLocaleDateString()} for all ${cultivar?.numberPlanted} plants?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Apply to All',
          onPress: async () => {
            setLoading(true);
            try {
              await StorageService.plantAllPlants(cultivarId, formData.datePlanted!);
              Alert.alert('Success', 'Planted date applied to all plants!');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to apply planted date. Please try again.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleApplyHarvestToAll = async () => {
    if (!formData.dateHarvested) {
      Alert.alert('No Harvest Date', 'Please set a harvest date first before applying to all plants.');
      return;
    }

    const cultivar = await StorageService.getCultivarById(cultivarId);
    
    Alert.alert(
      'Apply to All Plants',
      `Set harvest date ${formData.dateHarvested.toLocaleDateString()} for all ${cultivar?.numberPlanted} plants?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Apply to All',
          onPress: async () => {
            setLoading(true);
            try {
              await StorageService.harvestAllPlants(cultivarId, formData.dateHarvested!);
              Alert.alert('Success', 'Harvest date applied to all plants!');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to apply harvest date. Please try again.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.headerInfo}>
        <Text variant="titleLarge" style={styles.cultivarName}>
          {formData.cultivarName}
        </Text>
        <Text variant="titleMedium" style={styles.plantNumber}>
          Plant #{formData.plantNumber}
        </Text>
      </View>

      <Button
        mode="outlined"
        onPress={() => setShowPlantedDatePicker(true)}
        style={styles.dateButton}
        icon="calendar"
        textColor="#034001"
      >
        {formData.datePlanted
          ? `Date Planted: ${formData.datePlanted.toLocaleDateString()}`
          : 'Set Planted Date (Optional)'}
      </Button>

      {showPlantedDatePicker && (
        <DateTimePicker
          value={formData.datePlanted || new Date()}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowPlantedDatePicker(false);
            if (selectedDate) {
              setFormData({ ...formData, datePlanted: selectedDate });
            }
          }}
        />
      )}

      {formData.datePlanted && (
        <>
          <Button
            mode="text"
            onPress={() => setFormData({ ...formData, datePlanted: undefined })}
            style={styles.clearButton}
          >
            Clear Planted Date
          </Button>
          
          <Button
            mode="outlined"
            onPress={handleApplyPlantedToAll}
            style={styles.applyToAllButton}
            icon="check-all"
            textColor="#034001"
          >
            Apply Planted Date to All Plants
          </Button>
        </>
      )}

      <Button
        mode="outlined"
        onPress={() => setShowHarvestedDatePicker(true)}
        style={styles.dateButton}
        icon="calendar-check"
        textColor="#034001"
      >
        {formData.dateHarvested
          ? `Date Harvested: ${formData.dateHarvested.toLocaleDateString()}`
          : 'Set Harvest Date (Optional)'}
      </Button>

      {showHarvestedDatePicker && (
        <DateTimePicker
          value={formData.dateHarvested || new Date()}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowHarvestedDatePicker(false);
            if (selectedDate) {
              setFormData({ ...formData, dateHarvested: selectedDate });
            }
          }}
        />
      )}

      {formData.dateHarvested && (
        <>
          <Button
            mode="text"
            onPress={() => setFormData({ ...formData, dateHarvested: undefined })}
            style={styles.clearButton}
          >
            Clear Harvest Date
          </Button>
          
          <Button
            mode="outlined"
            onPress={handleApplyHarvestToAll}
            style={styles.applyToAllButton}
            icon="check-all"
            textColor="#034001"
          >
            Apply Harvest Date to All Plants
          </Button>
        </>
      )}

      <TextInput
        label="Disease or Bug Infestation"
        value={formData.diseaseOrBugs}
        onChangeText={(text) => setFormData({ ...formData, diseaseOrBugs: text })}
        mode="outlined"
        multiline
        numberOfLines={3}
        style={styles.input}
      />

      <TextInput
        label="Soil Amendments"
        value={formData.soilAmendments}
        onChangeText={(text) => setFormData({ ...formData, soilAmendments: text })}
        mode="outlined"
        multiline
        numberOfLines={3}
        style={styles.input}
      />

      <TextInput
        label="Notes"
        value={formData.notes}
        onChangeText={(text) => setFormData({ ...formData, notes: text })}
        mode="outlined"
        multiline
        numberOfLines={4}
        style={styles.input}
      />

      <Button
        mode="contained"
        onPress={handleSave}
        loading={loading}
        disabled={loading}
        style={styles.saveButton}
        buttonColor="#034001"
      >
        Save Plant Data
      </Button>

      <Button
        mode="outlined"
        onPress={() => navigation.goBack()}
        disabled={loading}
        style={styles.cancelButton}
      >
        Cancel
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contentContainer: {
    padding: 16,
  },
  headerInfo: {
    backgroundColor: '#BFBFBF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  cultivarName: {
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#000',
  },
  plantNumber: {
    color: '#034001',
    fontWeight: '600',
  },
  input: {
    marginBottom: 8,
  },
  dateButton: {
    marginVertical: 8,
  },
  clearButton: {
    marginBottom: 8,
  },
  applyToAllButton: {
    marginBottom: 16,
    borderColor: '#034001',
  },
  saveButton: {
    marginTop: 16,
    marginBottom: 8,
    backgroundColor: '#034001',
  },
  cancelButton: {
    marginBottom: 16,
  },
});

