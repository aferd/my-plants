import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Card, Text, Button, IconButton } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Garden } from '../types/Garden';
import { StorageService } from '../services/StorageService';
import { useFocusEffect } from '@react-navigation/native';

type Props = NativeStackScreenProps<RootStackParamList, 'GardenList'>;

export default function GardenListScreen({ navigation }: Props) {
  const [gardens, setGardens] = useState<Garden[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <IconButton
          icon="plus"
          iconColor="#BFF205"
          size={20}
          style={{ 
            marginRight: 8,
            borderWidth: 2,
            borderColor: '#BFF205',
            borderRadius: 18,
          }}
          onPress={() => navigation.navigate('GardenSetup', {})}
        />
      ),
    });
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      loadGardens();
    }, [])
  );

  const loadGardens = async () => {
    const data = await StorageService.getGardens();
    setGardens(data);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadGardens();
    setRefreshing(false);
  };

  const renderGardenItem = ({ item }: { item: Garden }) => (
    <Card
      style={styles.card}
      onPress={() => navigation.navigate('GardenEditor', { gardenId: item.id })}
    >
      <Card.Content>
        <View style={styles.cardHeader}>
          <Text variant="titleLarge" style={styles.gardenName}>{item.name}</Text>
          <IconButton
            icon="pencil"
            size={20}
            iconColor="#034001"
            onPress={() => navigation.navigate('GardenSetup', { gardenId: item.id })}
          />
        </View>
        <Text variant="bodyMedium" style={styles.gridSize}>
          {item.rows} × {item.columns} grid
        </Text>
        <Text variant="bodySmall" style={styles.cellCount}>
          {item.rows * item.columns} cells
        </Text>
      </Card.Content>
    </Card>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text variant="bodyLarge" style={styles.emptyText}>
        No gardens yet. Create your first one!
      </Text>
      <Button
        mode="contained"
        onPress={() => navigation.navigate('GardenSetup', {})}
        style={styles.createButton}
        buttonColor="#034001"
      >
        Create Garden
      </Button>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={gardens}
        renderItem={renderGardenItem}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.listContent,
          gardens.length === 0 && styles.emptyListContent
        ]}
        ListEmptyComponent={renderEmptyList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  listContent: {
    padding: 16,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gardenName: {
    color: '#034001',
    fontWeight: 'bold',
  },
  gridSize: {
    color: '#666',
    marginTop: 4,
  },
  cellCount: {
    color: '#999',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    textAlign: 'center',
    marginBottom: 16,
    color: '#666',
  },
  createButton: {
    marginTop: 8,
  },
});

