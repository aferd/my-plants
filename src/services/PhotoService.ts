import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { PlantPhoto, PhotoType } from '../types/Cultivar';
import { StorageService } from './StorageService';

const PHOTOS_DIRECTORY = `${FileSystem.documentDirectory}photos/`;

export class PhotoService {
  // Ensure photos directory exists
  static async ensureDirectoryExists(): Promise<void> {
    const dirInfo = await FileSystem.getInfoAsync(PHOTOS_DIRECTORY);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(PHOTOS_DIRECTORY, { intermediates: true });
    }
  }

  // Request camera permissions
  static async requestCameraPermission(): Promise<boolean> {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    return status === 'granted';
  }

  // Request media library permissions
  static async requestMediaLibraryPermission(): Promise<boolean> {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === 'granted';
  }

  // Take a photo with camera
  static async takePhoto(): Promise<string | null> {
    const hasPermission = await this.requestCameraPermission();
    if (!hasPermission) {
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    return result.assets[0].uri;
  }

  // Pick a photo from gallery
  static async pickFromGallery(): Promise<string | null> {
    const hasPermission = await this.requestMediaLibraryPermission();
    if (!hasPermission) {
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    return result.assets[0].uri;
  }

  // Save photo to local storage and return new path
  static async savePhotoLocally(tempUri: string): Promise<string> {
    await this.ensureDirectoryExists();
    
    const filename = `photo_${Date.now()}.jpg`;
    const newPath = `${PHOTOS_DIRECTORY}${filename}`;
    
    await FileSystem.copyAsync({
      from: tempUri,
      to: newPath,
    });

    return newPath;
  }

  // Delete a photo from local storage
  static async deletePhoto(uri: string): Promise<void> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(uri);
      }
    } catch (error) {
      console.error('Error deleting photo:', error);
    }
  }

  // Add photo to cultivar
  static async addPhotoToCultivar(
    cultivarId: string,
    tempUri: string,
    photoType: PhotoType,
    caption?: string
  ): Promise<PlantPhoto | null> {
    try {
      const savedUri = await this.savePhotoLocally(tempUri);
      
      const newPhoto: PlantPhoto = {
        id: Date.now().toString(),
        uri: savedUri,
        caption,
        dateTaken: new Date(),
        photoType,
      };

      const cultivar = await StorageService.getCultivarById(cultivarId);
      if (!cultivar) return null;

      const photos = cultivar.photos || [];
      photos.push(newPhoto);

      await StorageService.updateCultivar(cultivarId, { photos });
      return newPhoto;
    } catch (error) {
      console.error('Error adding photo:', error);
      return null;
    }
  }

  // Delete photo from cultivar
  static async deletePhotoFromCultivar(
    cultivarId: string,
    photoId: string
  ): Promise<boolean> {
    try {
      const cultivar = await StorageService.getCultivarById(cultivarId);
      if (!cultivar || !cultivar.photos) return false;

      const photo = cultivar.photos.find(p => p.id === photoId);
      if (photo) {
        await this.deletePhoto(photo.uri);
      }

      const updatedPhotos = cultivar.photos.filter(p => p.id !== photoId);
      await StorageService.updateCultivar(cultivarId, { photos: updatedPhotos });
      return true;
    } catch (error) {
      console.error('Error deleting photo:', error);
      return false;
    }
  }

  // Update photo caption or type
  static async updatePhoto(
    cultivarId: string,
    photoId: string,
    updates: { caption?: string; photoType?: PhotoType }
  ): Promise<boolean> {
    try {
      const cultivar = await StorageService.getCultivarById(cultivarId);
      if (!cultivar || !cultivar.photos) return false;

      const photoIndex = cultivar.photos.findIndex(p => p.id === photoId);
      if (photoIndex === -1) return false;

      cultivar.photos[photoIndex] = {
        ...cultivar.photos[photoIndex],
        ...updates,
      };

      await StorageService.updateCultivar(cultivarId, { photos: cultivar.photos });
      return true;
    } catch (error) {
      console.error('Error updating photo:', error);
      return false;
    }
  }
}

