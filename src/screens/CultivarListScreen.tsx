import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Card, Text, Searchbar, IconButton, Chip } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Cultivar } from '../types/Cultivar';
import { StorageService } from '../services/StorageService';
import { format } from 'date-fns';

type Props = NativeStackScreenProps<RootStackParamList, 'CultivarList'>;

export default function CultivarListScreen({ navigation }: Props) {
  const [cultivars, setCultivars] = useState<Cultivar[]>([]);
  const [filteredCultivars, setFilteredCultivars] = useState<Cultivar[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Set header button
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
          onPress={() => navigation.navigate('CultivarForm', {})}
        />
      ),
    });
  }, [navigation]);

  const loadCultivars = async () => {
    const data = await StorageService.getCultivars();
    setCultivars(data);
    setFilteredCultivars(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadCultivars();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCultivars();
    setRefreshing(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredCultivars(cultivars);
    } else {
      const filtered = cultivars.filter(cultivar =>
        cultivar.name.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredCultivars(filtered);
    }
  };

  const renderStars = (rating: number) => (
    <View style={styles.starsContainer}>
      {[1, 2, 3, 4, 5].map((star) => (
        <IconButton
          key={star}
          icon={star <= rating ? 'star' : 'star-outline'}
          size={14}
          iconColor={star <= rating ? '#FFD700' : '#ccc'}
          style={{ margin: -4 }}
        />
      ))}
    </View>
  );

  const renderCultivarItem = ({ item }: { item: Cultivar }) => (
    <Card 
      style={[styles.card, item.doNotGrowAgain && styles.doNotGrowCard]} 
      onPress={() => navigation.navigate('CultivarDetail', { cultivarId: item.id })}
    >
      <Card.Content>
        {/* Do Not Grow Banner */}
        {item.doNotGrowAgain && (
          <View style={styles.doNotGrowBanner}>
            <IconButton icon="cancel" size={16} iconColor="#fff" style={{ margin: 0 }} />
            <Text style={styles.doNotGrowText}>DO NOT GROW AGAIN</Text>
          </View>
        )}

        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Text variant="titleLarge" style={[styles.cultivarName, item.doNotGrowAgain && styles.strikethrough]}>
              {item.name}
            </Text>
            {item.rating && item.rating > 0 && renderStars(item.rating)}
          </View>
          <IconButton
            icon="pencil"
            size={20}
            iconColor={item.doNotGrowAgain ? '#fff' : '#034001'}
            onPress={() => navigation.navigate('CultivarForm', { cultivarId: item.id })}
          />
        </View>
        
        <View style={styles.infoRow}>
          <Chip icon="sprout" style={styles.chip}>
            {item.numberPlanted} planted
          </Chip>
          <Chip icon="calendar" style={styles.chip}>
            {format(item.germinationDate, 'MMM dd, yyyy')}
          </Chip>
        </View>

        {/* Efficiency Score */}
        {item.yieldCount && item.spaceUsedSqFt && item.spaceUsedSqFt > 0 && (
          <View style={styles.infoRow}>
            <Chip icon="chart-line" style={styles.efficiencyChip}>
              {(item.yieldCount / item.spaceUsedSqFt).toFixed(1)} {item.yieldUnit || 'fruits'}/sq ft
            </Chip>
          </View>
        )}

        {item.dateHarvested && (
          <View style={styles.infoRow}>
            <Chip icon="check" style={styles.harvestedChip}>
              Harvested: {format(item.dateHarvested, 'MMM dd, yyyy')}
            </Chip>
          </View>
        )}

        {item.diseaseOrBugs && (
          <View style={styles.warningRow}>
            <Chip icon="alert" style={styles.warningChip} textStyle={styles.warningText}>
              Disease/Bugs reported
            </Chip>
          </View>
        )}

        {item.notes && (
          <Text variant="bodySmall" style={[styles.notes, item.doNotGrowAgain && styles.notesLight]} numberOfLines={2}>
            {item.notes}
          </Text>
        )}
      </Card.Content>
    </Card>
  );

  const renderListHeader = () => (
    <Searchbar
      placeholder="Search cultivars"
      onChangeText={handleSearch}
      value={searchQuery}
      style={styles.searchbar}
    />
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text variant="bodyLarge" style={styles.emptyText}>
        {searchQuery ? 'No cultivars found' : 'No cultivars yet. Add your first one!'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredCultivars}
        renderItem={renderCultivarItem}
        keyExtractor={item => item.id}
        style={styles.flatList}
        contentContainerStyle={[
          styles.listContent,
          filteredCultivars.length === 0 && styles.emptyListContent
        ]}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={renderEmptyList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        scrollEnabled={true}
        nestedScrollEnabled={true}
        showsVerticalScrollIndicator={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  searchbar: {
    margin: 16,
    elevation: 2,
  },
  flatList: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleRow: {
    flex: 1,
  },
  cultivarName: {
    fontWeight: 'bold',
    color: '#000',
  },
  strikethrough: {
    textDecorationLine: 'line-through',
    color: '#fff',
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  doNotGrowCard: {
    backgroundColor: '#8B0000',
  },
  doNotGrowBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  doNotGrowText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  efficiencyChip: {
    backgroundColor: '#E8F5E9',
  },
  notesLight: {
    color: '#ffcccc',
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  chip: {
    marginRight: 8,
    marginBottom: 4,
    backgroundColor: '#E6E6E6',
  },
  harvestedChip: {
    backgroundColor: '#BFF205',
  },
  warningRow: {
    marginBottom: 8,
  },
  warningChip: {
    backgroundColor: '#F21905',
  },
  warningText: {
    color: '#fff',
  },
  notes: {
    marginTop: 8,
    fontStyle: 'italic',
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
  },
});
