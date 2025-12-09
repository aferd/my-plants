import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text, HelperText } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { StorageService } from '../services/StorageService';
import { GardenCell } from '../types/Garden';

type Props = NativeStackScreenProps<RootStackParamList, 'GardenSetup'>;

export default function GardenSetupScreen({ navigation, route }: Props) {
  const gardenId = route.params?.gardenId;
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    rows: '',
    columns: '',
  });
  const [errors, setErrors] = useState({
    name: '',
    rows: '',
    columns: '',
  });

  useEffect(() => {
    if (gardenId) {
      loadGarden();
    }
  }, [gardenId]);

  const loadGarden = async () => {
    const garden = await StorageService.getGardenById(gardenId!);
    if (garden) {
      setFormData({
        name: garden.name,
        rows: garden.rows.toString(),
        columns: garden.columns.toString(),
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors = { name: '', rows: '', columns: '' };
    let isValid = true;

    if (!formData.name.trim()) {
      newErrors.name = 'Garden name is required';
      isValid = false;
    }

    const rows = parseInt(formData.rows);
    if (!formData.rows || isNaN(rows) || rows < 1 || rows > 20) {
      newErrors.rows = 'Enter a number between 1 and 20';
      isValid = false;
    }

    const cols = parseInt(formData.columns);
    if (!formData.columns || isNaN(cols) || cols < 1 || cols > 20) {
      newErrors.columns = 'Enter a number between 1 and 20';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    const rows = parseInt(formData.rows);
    const columns = parseInt(formData.columns);

    // Create empty cells grid
    const cells: GardenCell[][] = [];
    for (let r = 0; r < rows; r++) {
      cells[r] = [];
      for (let c = 0; c < columns; c++) {
        cells[r][c] = {};
      }
    }

    if (gardenId) {
      // When editing, preserve existing cell data where possible
      const existingGarden = await StorageService.getGardenById(gardenId);
      if (existingGarden) {
        for (let r = 0; r < Math.min(rows, existingGarden.rows); r++) {
          for (let c = 0; c < Math.min(columns, existingGarden.columns); c++) {
            cells[r][c] = existingGarden.cells[r][c];
          }
        }
      }
      await StorageService.updateGarden(gardenId, {
        name: formData.name.trim(),
        rows,
        columns,
        cells,
      });
    } else {
      await StorageService.addGarden({
        name: formData.name.trim(),
        rows,
        columns,
        cells,
      });
    }

    setLoading(false);
    navigation.goBack();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Garden',
      'Are you sure you want to delete this garden? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await StorageService.deleteGarden(gardenId!);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <TextInput
        label="Garden Name *"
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
        label="Number of Rows *"
        value={formData.rows}
        onChangeText={(text) => setFormData({ ...formData, rows: text })}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
        error={!!errors.rows}
      />
      <HelperText type="error" visible={!!errors.rows}>
        {errors.rows}
      </HelperText>

      <TextInput
        label="Number of Columns *"
        value={formData.columns}
        onChangeText={(text) => setFormData({ ...formData, columns: text })}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
        error={!!errors.columns}
      />
      <HelperText type="error" visible={!!errors.columns}>
        {errors.columns}
      </HelperText>

      <Text variant="bodySmall" style={styles.hint}>
        Maximum grid size: 20 × 20
      </Text>

      <Button
        mode="contained"
        onPress={handleSave}
        loading={loading}
        disabled={loading}
        style={styles.saveButton}
        buttonColor="#034001"
      >
        {gardenId ? 'Update Garden' : 'Create Garden'}
      </Button>

      {gardenId && (
        <Button
          mode="outlined"
          onPress={handleDelete}
          style={styles.deleteButton}
          textColor="#F21905"
        >
          Delete Garden
        </Button>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  contentContainer: {
    padding: 16,
  },
  input: {
    marginBottom: 4,
    backgroundColor: '#fff',
  },
  hint: {
    color: '#666',
    marginTop: 8,
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 16,
  },
  deleteButton: {
    marginTop: 12,
    borderColor: '#F21905',
  },
});

