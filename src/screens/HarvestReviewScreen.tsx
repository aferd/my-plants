import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { TextInput, Button, Text, Switch, IconButton } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { StorageService } from '../services/StorageService';
import { Cultivar } from '../types/Cultivar';
import { TouchableOpacity } from 'react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'HarvestReview'>;

export default function HarvestReviewScreen({ navigation, route }: Props) {
  const { cultivarId } = route.params;
  const [cultivar, setCultivar] = useState<Cultivar | null>(null);
  const [loading, setLoading] = useState(false);

  const [rating, setRating] = useState(0);
  const [harvestNotes, setHarvestNotes] = useState('');
  const [yieldCount, setYieldCount] = useState('');
  const [spaceSqFt, setSpaceSqFt] = useState('');
  const [doNotGrow, setDoNotGrow] = useState(false);

  useEffect(() => {
    loadCultivar();
  }, []);

  const loadCultivar = async () => {
    const data = await StorageService.getCultivarById(cultivarId);
    if (data) {
      setCultivar(data);
      setRating(data.rating || 0);
      setHarvestNotes(data.harvestNotes || '');
      setYieldCount(data.yieldCount?.toString() || '');
      setSpaceSqFt(data.spaceUsedSqFt?.toString() || '');
      setDoNotGrow(data.doNotGrowAgain || false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    await StorageService.updateCultivar(cultivarId, {
      rating: rating || undefined,
      harvestNotes: harvestNotes.trim() || undefined,
      yieldCount: yieldCount ? parseFloat(yieldCount) : undefined,
      spaceUsedSqFt: spaceSqFt ? parseFloat(spaceSqFt) : undefined,
      doNotGrowAgain: doNotGrow,
    });
    setLoading(false);
    navigation.goBack();
  };

  const renderStars = () => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => setRating(star)}
          >
            <IconButton
              icon={star <= rating ? 'star' : 'star-outline'}
              iconColor={star <= rating ? '#F2C12E' : '#ccc'}
              size={32}
              style={{ margin: 0 }}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text variant="titleMedium" style={styles.label}>Overall Rating</Text>
      {renderStars()}

      <TextInput
        label="Harvest Notes"
        value={harvestNotes}
        onChangeText={setHarvestNotes}
        mode="outlined"
        multiline
        numberOfLines={4}
        style={styles.input}
        placeholder="How did it taste? Quality? Tips for next year?"
      />

      <TextInput
        label="Yield Amount"
        value={yieldCount}
        onChangeText={setYieldCount}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
        placeholder="e.g., 20"
      />

      <TextInput
        label="Space Used (sq ft)"
        value={spaceSqFt}
        onChangeText={setSpaceSqFt}
        mode="outlined"
        keyboardType="numeric"
        style={styles.input}
        placeholder="e.g., 4"
      />

      <View style={styles.doNotGrowRow}>
        <View style={styles.doNotGrowLabel}>
          <IconButton icon="cancel" size={20} iconColor="#F21905" style={{ margin: 0 }} />
          <Text variant="titleSmall">Do Not Grow Again</Text>
        </View>
        <Switch
          value={doNotGrow}
          onValueChange={setDoNotGrow}
          color="#F21905"
        />
      </View>

      <Button
        mode="contained"
        onPress={handleSave}
        loading={loading}
        disabled={loading}
        style={styles.saveButton}
        buttonColor="#034001"
      >
        Save Review
      </Button>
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
  label: {
    marginBottom: 8,
    color: '#333',
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  doNotGrowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 8,
  },
  doNotGrowLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveButton: {
    marginTop: 8,
  },
});

