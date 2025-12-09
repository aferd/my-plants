import React, { useState, useCallback } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { Text, Card, Button, Portal, Modal, Divider } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Garden, GardenCell } from '../types/Garden';
import { Cultivar } from '../types/Cultivar';
import { StorageService } from '../services/StorageService';
import { useFocusEffect } from '@react-navigation/native';

type Props = NativeStackScreenProps<RootStackParamList, 'GardenEditor'>;

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_PADDING = 16;

export default function GardenEditorScreen({ navigation, route }: Props) {
  const { gardenId } = route.params;
  const [garden, setGarden] = useState<Garden | null>(null);
  const [cultivars, setCultivars] = useState<Cultivar[]>([]);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [showCultivarPicker, setShowCultivarPicker] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const [gardenData, cultivarData] = await Promise.all([
      StorageService.getGardenById(gardenId),
      StorageService.getCultivars(),
    ]);
    setGarden(gardenData);
    setCultivars(cultivarData);
    
    if (gardenData) {
      navigation.setOptions({ title: gardenData.name });
    }
  };

  const handleCellPress = (row: number, col: number) => {
    setSelectedCell({ row, col });
    setShowCultivarPicker(true);
  };

  const handleAssignCultivar = async (cultivar: Cultivar) => {
    if (!selectedCell || !garden) return;

    await StorageService.assignCultivarToCell(
      gardenId,
      selectedCell.row,
      selectedCell.col,
      cultivar.id,
      cultivar.name
    );

    setShowCultivarPicker(false);
    setSelectedCell(null);
    await loadData();
  };

  const handleClearCell = async () => {
    if (!selectedCell || !garden) return;

    await StorageService.clearCell(gardenId, selectedCell.row, selectedCell.col);
    setShowCultivarPicker(false);
    setSelectedCell(null);
    await loadData();
  };

  // Predefined vibrant colors for cultivars
  const CULTIVAR_COLORS = [
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
    '#45B7D1', // Sky Blue
    '#96CEB4', // Sage Green
    '#FFEAA7', // Yellow
    '#DDA0DD', // Plum
    '#98D8C8', // Mint
    '#F7DC6F', // Gold
    '#BB8FCE', // Purple
    '#85C1E9', // Light Blue
    '#F8B500', // Orange
    '#58D68D', // Green
    '#EC7063', // Coral
    '#5DADE2', // Blue
    '#F1948A', // Pink
    '#7DCEA0', // Sea Green
  ];

  const getCellColor = (cell: GardenCell | null | undefined): string => {
    if (!cell || !cell.cultivarId) return '#E0E0E0';
    
    // Find the index of this cultivar in our list
    const cultivarIndex = cultivars.findIndex(c => c.id === cell.cultivarId);
    if (cultivarIndex >= 0) {
      return CULTIVAR_COLORS[cultivarIndex % CULTIVAR_COLORS.length];
    }
    
    // Fallback: generate color from name hash
    const hash = cell.cultivarName?.split('').reduce((acc, char) => {
      return char.charCodeAt(0) + ((acc << 5) - acc);
    }, 0) || 0;
    return CULTIVAR_COLORS[Math.abs(hash) % CULTIVAR_COLORS.length];
  };

  if (!garden) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const cellSize = Math.min(
    (SCREEN_WIDTH - GRID_PADDING * 2 - (garden.columns - 1) * 2) / garden.columns,
    50
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.gridCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.gridTitle}>
              Tap a cell to assign a cultivar
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              <View style={styles.grid}>
                {garden.cells.map((row, rowIndex) => (
                  <View key={rowIndex} style={styles.gridRow}>
                    {row.map((cell, colIndex) => (
                      <TouchableOpacity
                        key={`${rowIndex}-${colIndex}`}
                        style={[
                          styles.cell,
                          {
                            width: cellSize,
                            height: cellSize,
                            backgroundColor: getCellColor(cell),
                          },
                        ]}
                        onPress={() => handleCellPress(rowIndex, colIndex)}
                      >
                        {cell?.cultivarName && (
                          <Text
                            style={styles.cellText}
                            numberOfLines={2}
                            adjustsFontSizeToFit
                          >
                            {cell.cultivarName}
                          </Text>
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
          </Card.Content>
        </Card>

        <Card style={styles.legendCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.legendTitle}>Legend</Text>
            <View style={styles.legendItems}>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: '#E0E0E0' }]} />
                <Text variant="bodySmall">Empty</Text>
              </View>
              {cultivars.filter(c => 
                garden.cells.some(row => row.some(cell => cell?.cultivarId === c.id))
              ).map(cultivar => (
                <View key={cultivar.id} style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendColor,
                      { backgroundColor: getCellColor({ cultivarId: cultivar.id, cultivarName: cultivar.name }) },
                    ]}
                  />
                  <Text variant="bodySmall" numberOfLines={1}>{cultivar.name}</Text>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>
      </ScrollView>

      <Portal>
        <Modal
          visible={showCultivarPicker}
          onDismiss={() => {
            setShowCultivarPicker(false);
            setSelectedCell(null);
          }}
          contentContainerStyle={styles.modalContainer}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Assign Cultivar
          </Text>
          {selectedCell && garden.cells[selectedCell.row]?.[selectedCell.col]?.cultivarId && (
            <>
              <Text variant="bodyMedium" style={styles.currentAssignment}>
                Currently: {garden.cells[selectedCell.row]?.[selectedCell.col]?.cultivarName}
              </Text>
              <Button
                mode="outlined"
                onPress={handleClearCell}
                style={styles.clearButton}
                textColor="#F21905"
              >
                Clear Cell
              </Button>
              <Divider style={styles.divider} />
            </>
          )}
          <Text variant="bodyMedium" style={styles.selectLabel}>
            Select a cultivar:
          </Text>
          <ScrollView style={styles.cultivarList} showsVerticalScrollIndicator={true}>
            {cultivars.length === 0 ? (
              <Text style={styles.noCultivars}>
                No cultivars available. Add some first!
              </Text>
            ) : (
              cultivars.map(cultivar => (
                <TouchableOpacity
                  key={cultivar.id}
                  style={styles.cultivarOption}
                  onPress={() => handleAssignCultivar(cultivar)}
                >
                  <Text style={styles.cultivarOptionText}>{cultivar.name}</Text>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
          <Button
            mode="outlined"
            onPress={() => {
              setShowCultivarPicker(false);
              setSelectedCell(null);
            }}
            style={styles.cancelButton}
            textColor="#666"
          >
            Cancel
          </Button>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  gridCard: {
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  gridTitle: {
    marginBottom: 12,
    color: '#333',
  },
  grid: {
    alignSelf: 'center',
  },
  gridRow: {
    flexDirection: 'row',
  },
  cell: {
    margin: 1,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  cellText: {
    fontSize: 8,
    textAlign: 'center',
    color: '#333',
  },
  legendCard: {
    backgroundColor: '#fff',
  },
  legendTitle: {
    marginBottom: 8,
    color: '#333',
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    marginBottom: 4,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 6,
  },
  modalContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginVertical: 'auto',
    padding: 20,
    borderRadius: 12,
  },
  modalTitle: {
    marginBottom: 12,
    color: '#034001',
  },
  currentAssignment: {
    marginBottom: 8,
    color: '#666',
  },
  clearButton: {
    marginBottom: 8,
    borderColor: '#F21905',
  },
  divider: {
    marginVertical: 12,
  },
  selectLabel: {
    marginBottom: 8,
    color: '#333',
  },
  cultivarList: {
    maxHeight: 300,
    flexGrow: 0,
  },
  cultivarOption: {
    backgroundColor: '#E8F5E9',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#034001',
  },
  cultivarOptionText: {
    fontSize: 18,
    color: '#034001',
    fontWeight: '500',
  },
  noCultivars: {
    textAlign: 'center',
    color: '#666',
    padding: 16,
    fontSize: 16,
  },
  cancelButton: {
    marginTop: 12,
    borderColor: '#ccc',
  },
});

