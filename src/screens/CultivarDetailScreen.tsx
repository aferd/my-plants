import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, TouchableOpacity, FlatList, SafeAreaView, Image, Dimensions } from 'react-native';
import { Card, Text, Button, Divider, Chip, IconButton, Portal, Modal, List, TextInput, Switch } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Cultivar, YIELD_UNITS, PlantPhoto, PhotoType, PHOTO_TYPES } from '../types/Cultivar';
import { StorageService } from '../services/StorageService';
import { PhotoService } from '../services/PhotoService';
import { format } from 'date-fns';
import { useFocusEffect } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'CultivarDetail'>;

export default function CultivarDetailScreen({ navigation, route }: Props) {
  const { cultivarId } = route.params;
  const [cultivar, setCultivar] = useState<Cultivar | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPlantSelector, setShowPlantSelector] = useState(false);
  const [showBulkHarvestPicker, setShowBulkHarvestPicker] = useState(false);
  const [bulkHarvestDate, setBulkHarvestDate] = useState(new Date());
  const [showReviewModal, setShowReviewModal] = useState(false);
  
  // Review form state
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHarvestNotes, setReviewHarvestNotes] = useState('');
  const [reviewSpaceSqFt, setReviewSpaceSqFt] = useState('');
  const [reviewYieldCount, setReviewYieldCount] = useState('');
  const [reviewYieldUnit, setReviewYieldUnit] = useState('fruits');
  const [reviewDoNotGrow, setReviewDoNotGrow] = useState(false);

  // Photo state
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showPhotoViewer, setShowPhotoViewer] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<PlantPhoto | null>(null);
  const [newPhotoType, setNewPhotoType] = useState<PhotoType>('growth');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      loadCultivar();
    }, [cultivarId])
  );

  const loadCultivar = async () => {
    setLoading(true);
    const data = await StorageService.getCultivarById(cultivarId);
    setCultivar(data);
    setLoading(false);
  };

  const handlePlantNumberClick = async () => {
    // Initialize plants array if it doesn't exist
    await StorageService.initializePlants(cultivarId);
    await loadCultivar();
    setShowPlantSelector(true);
  };

  const handleSelectPlant = (plantNumber: number) => {
    setShowPlantSelector(false);
    navigation.navigate('PlantForm', { cultivarId, plantNumber });
  };

  const handleBulkHarvest = () => {
    setShowBulkHarvestPicker(true);
  };

  const confirmBulkHarvest = async (selectedDate: Date) => {
    Alert.alert(
      'Harvest All Plants',
      `Mark all ${cultivar?.numberPlanted} plants as harvested on ${selectedDate.toLocaleDateString()}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Harvest All',
          onPress: async () => {
            await StorageService.harvestAllPlants(cultivarId, selectedDate);
            await loadCultivar();
            Alert.alert('Success', 'All plants marked as harvested!');
          },
        },
      ]
    );
  };

  const openReviewModal = () => {
    if (cultivar) {
      setReviewRating(cultivar.rating || 0);
      setReviewHarvestNotes(cultivar.harvestNotes || '');
      setReviewSpaceSqFt(cultivar.spaceUsedSqFt?.toString() || '');
      setReviewYieldCount(cultivar.yieldCount?.toString() || '');
      setReviewYieldUnit(cultivar.yieldUnit || 'fruits');
      setReviewDoNotGrow(cultivar.doNotGrowAgain || false);
    }
    setShowReviewModal(true);
  };

  const saveReview = async () => {
    await StorageService.updateCultivar(cultivarId, {
      rating: reviewRating || undefined,
      harvestNotes: reviewHarvestNotes.trim() || undefined,
      spaceUsedSqFt: reviewSpaceSqFt ? parseFloat(reviewSpaceSqFt) : undefined,
      yieldCount: reviewYieldCount ? parseFloat(reviewYieldCount) : undefined,
      yieldUnit: reviewYieldUnit,
      doNotGrowAgain: reviewDoNotGrow,
    });

    setShowReviewModal(false);
    await loadCultivar();
    Alert.alert('Saved', 'Harvest review saved!');
  };

  const calculateEfficiency = () => {
    if (!cultivar?.yieldCount || !cultivar?.spaceUsedSqFt || cultivar.spaceUsedSqFt === 0) {
      return null;
    }
    return (cultivar.yieldCount / cultivar.spaceUsedSqFt).toFixed(2);
  };

  const renderStars = (rating: number, interactive: boolean = false) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => interactive && setReviewRating(star)}
            disabled={!interactive}
          >
            <IconButton
              icon={star <= rating ? 'star' : 'star-outline'}
              size={interactive ? 32 : 20}
              iconColor={star <= rating ? '#FFD700' : '#ccc'}
              style={{ margin: 0 }}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  // Photo functions
  const handleTakePhoto = async () => {
    const uri = await PhotoService.takePhoto();
    if (uri) {
      setShowPhotoModal(true);
      setSelectedPhoto({ id: 'temp', uri, dateTaken: new Date(), photoType: 'growth' });
    }
  };

  const handlePickPhoto = async () => {
    const uri = await PhotoService.pickFromGallery();
    if (uri) {
      setShowPhotoModal(true);
      setSelectedPhoto({ id: 'temp', uri, dateTaken: new Date(), photoType: 'growth' });
    }
  };

  const handleSavePhoto = async () => {
    if (!selectedPhoto || selectedPhoto.id !== 'temp') return;
    
    const saved = await PhotoService.addPhotoToCultivar(
      cultivarId,
      selectedPhoto.uri,
      newPhotoType,
      newPhotoCaption || undefined
    );

    if (saved) {
      setShowPhotoModal(false);
      setSelectedPhoto(null);
      setNewPhotoCaption('');
      setNewPhotoType('growth');
      await loadCultivar();
      Alert.alert('Success', 'Photo saved!');
    } else {
      Alert.alert('Error', 'Failed to save photo');
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await PhotoService.deletePhotoFromCultivar(cultivarId, photoId);
            if (success) {
              setShowPhotoViewer(false);
              setSelectedPhoto(null);
              await loadCultivar();
            }
          },
        },
      ]
    );
  };

  const openPhotoViewer = (photo: PlantPhoto) => {
    setSelectedPhoto(photo);
    setShowPhotoViewer(true);
  };

  const getPhotoTypeInfo = (type: PhotoType) => {
    return PHOTO_TYPES.find(pt => pt.value === type) || PHOTO_TYPES[6]; // default to 'other'
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Cultivar',
      `Are you sure you want to delete "${cultivar?.name}"? This action cannot be undone.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await StorageService.deleteCultivar(cultivarId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!cultivar) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Cultivar not found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Do Not Grow Again Warning Banner */}
        {cultivar.doNotGrowAgain && (
          <Card style={styles.doNotGrowCard}>
            <Card.Content>
              <View style={styles.doNotGrowHeader}>
                <IconButton icon="cancel" size={24} iconColor="#fff" style={{ margin: 0 }} />
                <Text variant="titleMedium" style={styles.doNotGrowTitle}>
                  DO NOT GROW AGAIN
                </Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Header Card */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.header}>
              <Text variant="headlineMedium" style={styles.title}>
                {cultivar.name}
              </Text>
              <View style={styles.headerActions}>
                <IconButton
                  icon="pencil"
                  size={24}
                  iconColor="#034001"
                  onPress={() => navigation.navigate('CultivarForm', { cultivarId })}
                />
                <IconButton
                  icon="delete"
                  size={24}
                  iconColor="#F21905"
                  onPress={handleDelete}
                />
              </View>
            </View>
            {/* Rating display */}
            {cultivar.rating && cultivar.rating > 0 && (
              <View style={styles.ratingDisplay}>
                {renderStars(cultivar.rating)}
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Planting Information Card */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Planting Information
            </Text>
            
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text variant="bodySmall" style={styles.label}>
                  Number Planted
                </Text>
                <TouchableOpacity onPress={handlePlantNumberClick}>
                  <Chip icon="sprout" style={styles.infoChipClickable} textColor="#000">
                    {cultivar.numberPlanted} (tap to track individual plants)
                  </Chip>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text variant="bodySmall" style={styles.label}>
                  Germination Date
                </Text>
                <Chip icon="calendar" style={styles.infoChip} textColor="#000">
                  {format(cultivar.germinationDate, 'MMM dd, yyyy')}
                </Chip>
              </View>
            </View>

            {cultivar.dateHarvested && (
              <View style={styles.infoRow}>
                <View style={styles.infoItem}>
                  <Text variant="bodySmall" style={styles.label}>
                    Date Harvested
                  </Text>
                  <Chip icon="check-circle" style={styles.harvestedChip} textColor="#fff">
                    {format(cultivar.dateHarvested, 'MMM dd, yyyy')}
                  </Chip>
                </View>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Bulk Actions Card */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Bulk Actions
            </Text>
            <Button
              mode="outlined"
              onPress={handleBulkHarvest}
              style={styles.bulkButton}
              icon="check-all"
              textColor="#034001"
            >
              Mark All Plants as Harvested
            </Button>
          </Card.Content>
        </Card>

        {/* Research Card */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Research
            </Text>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('GrowingInfo', { cultivarName: cultivar.name })}
              style={styles.researchButton}
              icon="magnify"
              buttonColor="#034001"
            >
              Search Growing Info
            </Button>
            <Text variant="bodySmall" style={styles.researchHint}>
              Search the web for planting guides, growing times, and care tips
            </Text>
          </Card.Content>
        </Card>

        {/* Photos Card */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.photoHeader}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                📸 Photos {cultivar.photos && cultivar.photos.length > 0 && `(${cultivar.photos.length})`}
              </Text>
              <View style={styles.photoActions}>
                <IconButton
                  icon="camera"
                  size={22}
                  iconColor="#034001"
                  onPress={handleTakePhoto}
                />
                <IconButton
                  icon="image"
                  size={22}
                  iconColor="#034001"
                  onPress={handlePickPhoto}
                />
              </View>
            </View>

            {cultivar.photos && cultivar.photos.length > 0 ? (
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.photoGallery}
              >
                {cultivar.photos
                  .sort((a, b) => new Date(b.dateTaken).getTime() - new Date(a.dateTaken).getTime())
                  .map((photo) => {
                    const typeInfo = getPhotoTypeInfo(photo.photoType);
                    return (
                      <TouchableOpacity
                        key={photo.id}
                        style={styles.photoThumbnailContainer}
                        onPress={() => openPhotoViewer(photo)}
                      >
                        <Image
                          source={{ uri: photo.uri }}
                          style={styles.photoThumbnail}
                        />
                        <View style={styles.photoTypeTag}>
                          <IconButton
                            icon={typeInfo.icon}
                            size={12}
                            iconColor="#fff"
                            style={{ margin: 0 }}
                          />
                        </View>
                        <Text style={styles.photoDate}>
                          {format(new Date(photo.dateTaken), 'MMM d')}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
              </ScrollView>
            ) : (
              <View style={styles.emptyPhotos}>
                <IconButton icon="camera-off" size={40} iconColor="#ccc" />
                <Text variant="bodyMedium" style={styles.emptyPhotosText}>
                  No photos yet
                </Text>
                <Text variant="bodySmall" style={styles.emptyPhotosHint}>
                  Tap the camera or gallery icon to add photos
                </Text>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Harvest Review Card */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.reviewHeader}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Harvest Review
              </Text>
              <IconButton
                icon="pencil"
                size={20}
                iconColor="#034001"
                onPress={openReviewModal}
              />
            </View>

            {/* Harvest Notes */}
            {cultivar.harvestNotes && (
              <View style={styles.harvestNotesSection}>
                <Text variant="bodySmall" style={styles.label}>Notes</Text>
                <Card style={styles.harvestNotesCard}>
                  <Card.Content>
                    <Text variant="bodyMedium">{cultivar.harvestNotes}</Text>
                  </Card.Content>
                </Card>
              </View>
            )}

            {/* Yield & Efficiency */}
            {(cultivar.yieldCount || cultivar.spaceUsedSqFt) && (
              <View style={styles.yieldSection}>
                <Text variant="bodySmall" style={styles.label}>Yield & Efficiency</Text>
                <View style={styles.yieldRow}>
                  {cultivar.yieldCount && (
                    <Chip style={styles.yieldChip} icon="basket">
                      {cultivar.yieldCount} {cultivar.yieldUnit || 'fruits'}
                    </Chip>
                  )}
                  {cultivar.spaceUsedSqFt && (
                    <Chip style={styles.yieldChip} icon="grid">
                      {cultivar.spaceUsedSqFt} sq ft
                    </Chip>
                  )}
                </View>
                {calculateEfficiency() && (
                  <View style={styles.efficiencyBox}>
                    <Text variant="bodySmall" style={styles.efficiencyLabel}>
                      Efficiency Score
                    </Text>
                    <Text variant="titleLarge" style={styles.efficiencyValue}>
                      {calculateEfficiency()} {cultivar.yieldUnit || 'fruits'}/sq ft
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Empty state */}
            {!cultivar.rating && !cultivar.harvestNotes && !cultivar.yieldCount && !cultivar.spaceUsedSqFt && (
              <View style={styles.emptyReview}>
                <Text variant="bodyMedium" style={styles.emptyReviewText}>
                  No review yet. Tap below to add your harvest notes!
                </Text>
              </View>
            )}

            <Button
              mode="outlined"
              onPress={openReviewModal}
              style={styles.reviewButton}
              icon="clipboard-text"
              textColor="#034001"
            >
              {cultivar.rating || cultivar.harvestNotes ? 'Edit Review' : 'Add Harvest Review'}
            </Button>
          </Card.Content>
        </Card>

        {/* Disease Card */}
        {cultivar.diseaseOrBugs && (
          <Card style={styles.warningCard}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Disease or Bug Infestation
              </Text>
              <View style={styles.warningHeader}>
                <IconButton icon="alert" size={20} iconColor="#F21905" />
                <Text variant="bodyMedium" style={styles.warningText}>
                  {cultivar.diseaseOrBugs}
                </Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Soil Amendments Card */}
        {cultivar.soilAmendments && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Soil Amendments
              </Text>
              <Text variant="bodyMedium">{cultivar.soilAmendments}</Text>
            </Card.Content>
          </Card>
        )}

        {/* Notes Card */}
        {cultivar.notes && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Notes
              </Text>
              <Text variant="bodyMedium">{cultivar.notes}</Text>
            </Card.Content>
          </Card>
        )}

        {/* Metadata Card */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="bodySmall" style={styles.metadataText}>
              Created: {format(cultivar.createdAt, 'MMM dd, yyyy HH:mm')}
            </Text>
            <Text variant="bodySmall" style={styles.metadataText}>
              Last Updated: {format(cultivar.updatedAt, 'MMM dd, yyyy HH:mm')}
            </Text>
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <Button
          mode="contained"
          onPress={() => navigation.navigate('CultivarForm', { cultivarId })}
          style={styles.editButton}
          icon="pencil"
          buttonColor="#034001"
        >
          Edit Cultivar
        </Button>

        <Button
          mode="outlined"
          onPress={handleDelete}
          style={styles.deleteButton}
          textColor="#F21905"
          icon="delete"
        >
          Delete Cultivar
        </Button>
      </ScrollView>

      <Portal>
        <Modal
          visible={showPlantSelector}
          onDismiss={() => setShowPlantSelector(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Select Plant Number
          </Text>
          <Text variant="bodyMedium" style={styles.modalSubtitle}>
            Choose an individual plant to track
          </Text>
          <Divider style={styles.modalDivider} />
          
          <ScrollView style={styles.plantList}>
            {Array.from({ length: cultivar?.numberPlanted || 0 }, (_, i) => i + 1).map((plantNumber) => {
              const plant = cultivar?.plants?.find(p => p.plantNumber === plantNumber);
              const hasData = plant && (plant.dateHarvested || plant.diseaseOrBugs || plant.soilAmendments || plant.notes);
              
              return (
                <List.Item
                  key={plantNumber}
                  title={`Plant #${plantNumber}`}
                  description={hasData ? 'Has tracking data' : 'No data yet'}
                  left={props => <List.Icon {...props} icon="leaf" color={hasData ? '#BFF205' : '#BFBFBF'} />}
                  right={props => <List.Icon {...props} icon="chevron-right" color="#000" />}
                  onPress={() => handleSelectPlant(plantNumber)}
                  style={styles.plantListItem}
                />
              );
            })}
          </ScrollView>

          <Button
            mode="outlined"
            onPress={() => setShowPlantSelector(false)}
            style={styles.modalCloseButton}
          >
            Cancel
          </Button>
        </Modal>

        {/* Harvest Review Modal */}
        <Modal
          visible={showReviewModal}
          onDismiss={() => setShowReviewModal(false)}
          contentContainerStyle={styles.reviewModalContainer}
        >
          <ScrollView 
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
          >
            <Text variant="titleLarge" style={styles.modalTitle}>
              Harvest Review
            </Text>
            <Text variant="bodyMedium" style={styles.modalSubtitle}>
              Rate and review this cultivar for future reference
            </Text>
            <Divider style={styles.modalDivider} />

            {/* Star Rating */}
            <View style={styles.reviewSection}>
              <Text variant="titleSmall" style={styles.reviewSectionTitle}>
                Overall Rating
              </Text>
              {renderStars(reviewRating, true)}
            </View>

            {/* Harvest Notes */}
            <View style={styles.reviewSection}>
              <Text variant="titleSmall" style={styles.reviewSectionTitle}>
                Harvest Notes
              </Text>
              <TextInput
                value={reviewHarvestNotes}
                onChangeText={setReviewHarvestNotes}
                style={styles.harvestNotesInput}
                mode="outlined"
                multiline
                numberOfLines={4}
                placeholder="How did it taste? Quality? Would you grow it again? Any tips for next year?"
              />
            </View>

            {/* Yield Section */}
            <View style={styles.reviewSection}>
              <Text variant="titleSmall" style={styles.reviewSectionTitle}>
                Yield & Space
              </Text>
              <View style={styles.yieldInputRow}>
                <TextInput
                  label="Yield Amount"
                  value={reviewYieldCount}
                  onChangeText={setReviewYieldCount}
                  keyboardType="numeric"
                  style={styles.yieldInput}
                  mode="outlined"
                />
                <View style={styles.unitSelector}>
                  <Text variant="bodySmall" style={styles.unitLabel}>Unit:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {YIELD_UNITS.map(unit => (
                      <Chip
                        key={unit}
                        selected={reviewYieldUnit === unit}
                        onPress={() => setReviewYieldUnit(unit)}
                        style={[
                          styles.unitChip,
                          reviewYieldUnit === unit && styles.selectedUnitChip
                        ]}
                        textStyle={reviewYieldUnit === unit ? styles.selectedChipText : undefined}
                      >
                        {unit}
                      </Chip>
                    ))}
                  </ScrollView>
                </View>
              </View>
              <TextInput
                label="Space Used (sq ft)"
                value={reviewSpaceSqFt}
                onChangeText={setReviewSpaceSqFt}
                keyboardType="numeric"
                style={styles.spaceInput}
                mode="outlined"
              />
            </View>

            {/* Do Not Grow Again */}
            <View style={styles.reviewSection}>
              <View style={styles.doNotGrowToggle}>
                <View style={styles.doNotGrowLabelContainer}>
                  <IconButton icon="cancel" size={20} iconColor="#F21905" style={{ margin: 0 }} />
                  <Text variant="titleSmall" style={styles.doNotGrowLabel}>
                    Do Not Grow Again
                  </Text>
                </View>
                <Switch
                  value={reviewDoNotGrow}
                  onValueChange={setReviewDoNotGrow}
                  color="#F21905"
                />
              </View>
            </View>

            <View style={styles.reviewModalButtons}>
              <Button
                mode="contained"
                onPress={saveReview}
                style={styles.saveReviewButton}
                buttonColor="#034001"
              >
                Save Review
              </Button>
              <Button
                mode="outlined"
                onPress={() => setShowReviewModal(false)}
                style={styles.cancelReviewButton}
              >
                Cancel
              </Button>
            </View>
          </ScrollView>
        </Modal>

        {/* Add Photo Modal */}
        <Modal
          visible={showPhotoModal}
          onDismiss={() => {
            setShowPhotoModal(false);
            setSelectedPhoto(null);
            setNewPhotoCaption('');
            setNewPhotoType('growth');
          }}
          contentContainerStyle={styles.photoModalContainer}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Add Photo
          </Text>
          <Divider style={styles.modalDivider} />

          {selectedPhoto && (
            <>
              <Image
                source={{ uri: selectedPhoto.uri }}
                style={styles.photoPreview}
                resizeMode="contain"
              />

              <Text variant="titleSmall" style={styles.photoModalLabel}>
                Photo Type
              </Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.photoTypeSelector}
              >
                {PHOTO_TYPES.map((type) => (
                  <Chip
                    key={type.value}
                    selected={newPhotoType === type.value}
                    onPress={() => setNewPhotoType(type.value)}
                    icon={type.icon}
                    style={[
                      styles.photoTypeChip,
                      newPhotoType === type.value && styles.selectedPhotoTypeChip
                    ]}
                    textStyle={newPhotoType === type.value ? styles.selectedChipText : undefined}
                  >
                    {type.label}
                  </Chip>
                ))}
              </ScrollView>

              <TextInput
                label="Caption (optional)"
                value={newPhotoCaption}
                onChangeText={setNewPhotoCaption}
                style={styles.captionInput}
                mode="outlined"
                placeholder="Add a description..."
              />

              <View style={styles.photoModalButtons}>
                <Button
                  mode="contained"
                  onPress={handleSavePhoto}
                  style={styles.savePhotoButton}
                  buttonColor="#034001"
                  icon="check"
                >
                  Save Photo
                </Button>
                <Button
                  mode="outlined"
                  onPress={() => {
                    setShowPhotoModal(false);
                    setSelectedPhoto(null);
                    setNewPhotoCaption('');
                  }}
                >
                  Cancel
                </Button>
              </View>
            </>
          )}
        </Modal>

        {/* Photo Viewer Modal */}
        <Modal
          visible={showPhotoViewer}
          onDismiss={() => {
            setShowPhotoViewer(false);
            setSelectedPhoto(null);
          }}
          contentContainerStyle={styles.photoViewerContainer}
        >
          {selectedPhoto && selectedPhoto.id !== 'temp' && (
            <>
              <View style={styles.photoViewerHeader}>
                <View>
                  <Text variant="titleMedium" style={styles.photoViewerTitle}>
                    {getPhotoTypeInfo(selectedPhoto.photoType).label}
                  </Text>
                  <Text variant="bodySmall" style={styles.photoViewerDate}>
                    {format(new Date(selectedPhoto.dateTaken), 'MMMM d, yyyy')}
                  </Text>
                </View>
                <IconButton
                  icon="delete"
                  size={24}
                  iconColor="#F21905"
                  onPress={() => handleDeletePhoto(selectedPhoto.id)}
                />
              </View>

              <Image
                source={{ uri: selectedPhoto.uri }}
                style={styles.fullPhoto}
                resizeMode="contain"
              />

              {selectedPhoto.caption && (
                <View style={styles.captionContainer}>
                  <Text variant="bodyMedium" style={styles.captionText}>
                    {selectedPhoto.caption}
                  </Text>
                </View>
              )}

              <Button
                mode="outlined"
                onPress={() => {
                  setShowPhotoViewer(false);
                  setSelectedPhoto(null);
                }}
                style={styles.closeViewerButton}
              >
                Close
              </Button>
            </>
          )}
        </Modal>
      </Portal>

      {showBulkHarvestPicker && (
        <DateTimePicker
          value={bulkHarvestDate}
          mode="date"
          display="spinner"
          onChange={(event, selectedDate) => {
            setShowBulkHarvestPicker(false);
            if (selectedDate) {
              setBulkHarvestDate(selectedDate);
              confirmBulkHarvest(selectedDate);
            }
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    marginBottom: 12,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    flex: 1,
    fontWeight: 'bold',
    color: '#000',
  },
  headerActions: {
    flexDirection: 'row',
  },
  sectionTitle: {
    marginBottom: 12,
    fontWeight: '600',
    color: '#034001',
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  infoItem: {
    marginRight: 16,
    marginBottom: 8,
  },
  label: {
    marginBottom: 4,
    color: '#666',
  },
  infoChip: {
    alignSelf: 'flex-start',
    backgroundColor: '#E6E6E6',
  },
  infoChipClickable: {
    alignSelf: 'flex-start',
    backgroundColor: '#BFBFBF',
  },
  harvestedChip: {
    backgroundColor: '#BFF205',
    alignSelf: 'flex-start',
  },
  warningCard: {
    backgroundColor: '#FFE8E6',
    marginBottom: 12,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  warningText: {
    flex: 1,
    color: '#000',
  },
  metadataText: {
    color: '#999',
    marginBottom: 4,
  },
  editButton: {
    marginTop: 8,
    marginBottom: 8,
    backgroundColor: '#034001',
  },
  deleteButton: {
    marginBottom: 20,
    borderColor: '#F21905',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 12,
    maxHeight: '80%',
  },
  modalTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#000',
  },
  modalSubtitle: {
    color: '#666',
    marginBottom: 16,
  },
  modalDivider: {
    marginBottom: 16,
  },
  plantList: {
    maxHeight: 400,
  },
  plantListItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalCloseButton: {
    marginTop: 16,
  },
  bulkButton: {
    borderColor: '#034001',
  },
  researchButton: {
    marginBottom: 8,
  },
  researchHint: {
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  // Do Not Grow Again styles
  doNotGrowCard: {
    backgroundColor: '#8B0000',
    marginBottom: 12,
  },
  doNotGrowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doNotGrowTitle: {
    color: '#fff',
    fontWeight: 'bold',
  },
  ratingDisplay: {
    marginTop: 4,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Review card styles
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  harvestNotesSection: {
    marginBottom: 12,
  },
  harvestNotesCard: {
    backgroundColor: '#FAFAFA',
    marginTop: 4,
  },
  yieldSection: {
    marginBottom: 12,
  },
  yieldRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  yieldChip: {
    backgroundColor: '#E8F5E9',
    marginRight: 8,
    marginBottom: 8,
  },
  efficiencyBox: {
    backgroundColor: '#034001',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  efficiencyLabel: {
    color: '#BFF205',
  },
  efficiencyValue: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyReview: {
    padding: 16,
    alignItems: 'center',
  },
  emptyReviewText: {
    color: '#666',
    textAlign: 'center',
  },
  reviewButton: {
    marginTop: 8,
    borderColor: '#034001',
  },
  // Review modal styles
  reviewModalContainer: {
    backgroundColor: 'white',
    padding: 20,
    margin: 16,
    borderRadius: 12,
    maxHeight: '90%',
  },
  reviewSection: {
    marginBottom: 20,
  },
  reviewSectionTitle: {
    color: '#034001',
    fontWeight: '600',
    marginBottom: 8,
  },
  harvestNotesInput: {
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  selectedChipText: {
    color: '#fff',
  },
  yieldInputRow: {
    marginBottom: 12,
  },
  yieldInput: {
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  unitSelector: {
    marginTop: 4,
  },
  unitLabel: {
    color: '#666',
    marginBottom: 4,
  },
  unitChip: {
    marginRight: 6,
    backgroundColor: '#f0f0f0',
  },
  selectedUnitChip: {
    backgroundColor: '#034001',
  },
  spaceInput: {
    backgroundColor: '#fff',
  },
  doNotGrowToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF0F0',
    padding: 12,
    borderRadius: 8,
  },
  doNotGrowLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doNotGrowLabel: {
    color: '#8B0000',
    fontWeight: '600',
  },
  reviewModalButtons: {
    marginTop: 16,
  },
  saveReviewButton: {
    marginBottom: 8,
  },
  cancelReviewButton: {},
  // Photo styles
  photoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  photoActions: {
    flexDirection: 'row',
  },
  photoGallery: {
    paddingVertical: 8,
  },
  photoThumbnailContainer: {
    marginRight: 12,
    position: 'relative',
  },
  photoThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  photoTypeTag: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoDate: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  emptyPhotos: {
    alignItems: 'center',
    padding: 20,
  },
  emptyPhotosText: {
    color: '#666',
    marginTop: 8,
  },
  emptyPhotosHint: {
    color: '#999',
    marginTop: 4,
  },
  // Photo modal styles
  photoModalContainer: {
    backgroundColor: 'white',
    padding: 20,
    margin: 16,
    borderRadius: 12,
    maxHeight: '90%',
  },
  photoPreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginBottom: 16,
  },
  photoModalLabel: {
    color: '#034001',
    fontWeight: '600',
    marginBottom: 8,
  },
  photoTypeSelector: {
    marginBottom: 16,
  },
  photoTypeChip: {
    marginRight: 8,
    backgroundColor: '#f0f0f0',
  },
  selectedPhotoTypeChip: {
    backgroundColor: '#034001',
  },
  captionInput: {
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  photoModalButtons: {
    gap: 8,
  },
  savePhotoButton: {
    marginBottom: 8,
  },
  // Photo viewer styles
  photoViewerContainer: {
    backgroundColor: 'white',
    padding: 16,
    margin: 16,
    borderRadius: 12,
    maxHeight: '95%',
  },
  photoViewerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  photoViewerTitle: {
    color: '#034001',
    fontWeight: 'bold',
  },
  photoViewerDate: {
    color: '#666',
  },
  fullPhoto: {
    width: '100%',
    height: SCREEN_WIDTH - 64,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  captionContainer: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  captionText: {
    color: '#333',
  },
  closeViewerButton: {
    marginTop: 16,
  },
});
