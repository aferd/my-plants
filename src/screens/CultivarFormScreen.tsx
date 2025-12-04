import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, HelperText } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { CultivarFormData } from '../types/Cultivar';
import { StorageService } from '../services/StorageService';
import DateTimePicker from '@react-native-community/datetimepicker';

type Props = NativeStackScreenProps<RootStackParamList, 'CultivarForm'>;

export default function CultivarFormScreen({ navigation, route }: Props) {
  const { cultivarId } = route.params || {};
  const [loading, setLoading] = useState(false);
  const [showGerminationDatePicker, setShowGerminationDatePicker] = useState(false);
  
  const [formData, setFormData] = useState<CultivarFormData>({
    name: '',
    numberPlanted: '',
    germinationDate: new Date(),
    diseaseOrBugs: '',
    soilAmendments: '',
    notes: '',
  });

  const [errors, setErrors] = useState({
    name: '',
    numberPlanted: '',
  });

  useEffect(() => {
    if (cultivarId) {
      loadCultivar();
    }
  }, [cultivarId]);

  const loadCultivar = async () => {
    if (!cultivarId) return;
    
    const cultivar = await StorageService.getCultivarById(cultivarId);
    if (cultivar) {
      setFormData({
        name: cultivar.name,
        numberPlanted: cultivar.numberPlanted.toString(),
        germinationDate: cultivar.germinationDate,
        diseaseOrBugs: cultivar.diseaseOrBugs || '',
        soilAmendments: cultivar.soilAmendments || '',
        notes: cultivar.notes || '',
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors = {
      name: '',
      numberPlanted: '',
    };

    if (!formData.name.trim()) {
      newErrors.name = 'Cultivar name is required';
    }

    if (!formData.numberPlanted.trim()) {
      newErrors.numberPlanted = 'Number planted is required';
    } else if (isNaN(Number(formData.numberPlanted)) || Number(formData.numberPlanted) <= 0) {
      newErrors.numberPlanted = 'Must be a positive number';
    }

    setErrors(newErrors);
    return !newErrors.name && !newErrors.numberPlanted;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const cultivarData = {
        name: formData.name.trim(),
        numberPlanted: Number(formData.numberPlanted),
        germinationDate: formData.germinationDate,
        diseaseOrBugs: formData.diseaseOrBugs.trim() || undefined,
        soilAmendments: formData.soilAmendments.trim() || undefined,
        notes: formData.notes.trim() || undefined,
      };

      if (cultivarId) {
        await StorageService.updateCultivar(cultivarId, cultivarData);
      } else {
        await StorageService.addCultivar(cultivarData);
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save cultivar. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <TextInput
        label="Cultivar Name *"
        value={formData.name}
        onChangeText={(text) => setFormData({ ...formData, name: text })}
        mode="outlined"
        style={styles.input}
        error={!!errors.name}
      />
      <HelperText type="error" visible={!!errors.name}>
        {errors.name}
      </HelperText>

      <TextInput
        label="Number Planted *"
        value={formData.numberPlanted}
        onChangeText={(text) => setFormData({ ...formData, numberPlanted: text })}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
        error={!!errors.numberPlanted}
      />
      <HelperText type="error" visible={!!errors.numberPlanted}>
        {errors.numberPlanted}
      </HelperText>

      <Button
        mode="outlined"
        onPress={() => setShowGerminationDatePicker(true)}
        style={styles.dateButton}
        icon="calendar"
        textColor="#034001"
      >
        Germination Date: {formData.germinationDate.toLocaleDateString()}
      </Button>

      {showGerminationDatePicker && (
        <DateTimePicker
          value={formData.germinationDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowGerminationDatePicker(false);
            if (selectedDate) {
              setFormData({ ...formData, germinationDate: selectedDate });
            }
          }}
        />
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
        {cultivarId ? 'Update Cultivar' : 'Add Cultivar'}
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
  input: {
    marginBottom: 4,
  },
  dateButton: {
    marginVertical: 8,
  },
  clearButton: {
    marginBottom: 8,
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
