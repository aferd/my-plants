import React, { useState, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator, Keyboard } from 'react-native';
import { Searchbar, IconButton, Text } from 'react-native-paper';
import { WebView } from 'react-native-webview';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'GrowingInfo'>;

export default function GrowingInfoScreen({ route }: Props) {
  const { cultivarName } = route.params;
  const [searchQuery, setSearchQuery] = useState(`${cultivarName} growing time planting guide`);
  const [currentUrl, setCurrentUrl] = useState(getSearchUrl(`${cultivarName} growing time planting guide`));
  const [isLoading, setIsLoading] = useState(true);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const webViewRef = useRef<WebView>(null);

  function getSearchUrl(query: string): string {
    // Use DuckDuckGo for privacy-friendly search
    return `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
  }

  const handleSearch = () => {
    Keyboard.dismiss();
    const newUrl = getSearchUrl(searchQuery);
    setCurrentUrl(newUrl);
    setIsLoading(true);
  };

  const handleGoBack = () => {
    webViewRef.current?.goBack();
  };

  const handleGoForward = () => {
    webViewRef.current?.goForward();
  };

  const handleRefresh = () => {
    webViewRef.current?.reload();
    setIsLoading(true);
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search growing information..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          onSubmitEditing={handleSearch}
          style={styles.searchBar}
          inputStyle={styles.searchInput}
          iconColor="#034001"
          placeholderTextColor="#666"
        />
      </View>

      {/* Navigation Controls */}
      <View style={styles.navBar}>
        <IconButton
          icon="arrow-left"
          size={22}
          onPress={handleGoBack}
          disabled={!canGoBack}
          iconColor={canGoBack ? '#034001' : '#ccc'}
        />
        <IconButton
          icon="arrow-right"
          size={22}
          onPress={handleGoForward}
          disabled={!canGoForward}
          iconColor={canGoForward ? '#034001' : '#ccc'}
        />
        <IconButton
          icon="refresh"
          size={22}
          onPress={handleRefresh}
          iconColor="#034001"
        />
        <View style={styles.navInfo}>
          <Text variant="bodySmall" style={styles.navInfoText} numberOfLines={1}>
            Search results for: {searchQuery}
          </Text>
        </View>
      </View>

      {/* Loading Indicator */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#034001" />
          <Text style={styles.loadingText}>Loading search results...</Text>
        </View>
      )}

      {/* WebView */}
      <WebView
        ref={webViewRef}
        source={{ uri: currentUrl }}
        style={styles.webView}
        onLoadStart={() => setIsLoading(true)}
        onLoadEnd={() => setIsLoading(false)}
        onNavigationStateChange={(navState) => {
          setCanGoBack(navState.canGoBack);
          setCanGoForward(navState.canGoForward);
        }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        scalesPageToFit={true}
      />

      {/* Quick Search Suggestions */}
      <View style={styles.suggestionsContainer}>
        <Text variant="labelSmall" style={styles.suggestionsLabel}>Quick searches:</Text>
        <View style={styles.suggestionsRow}>
          <IconButton
            icon="clock-outline"
            size={18}
            onPress={() => {
              setSearchQuery(`${cultivarName} days to harvest`);
              setCurrentUrl(getSearchUrl(`${cultivarName} days to harvest`));
            }}
            style={styles.suggestionButton}
            iconColor="#034001"
          />
          <IconButton
            icon="calendar-month"
            size={18}
            onPress={() => {
              setSearchQuery(`when to plant ${cultivarName}`);
              setCurrentUrl(getSearchUrl(`when to plant ${cultivarName}`));
            }}
            style={styles.suggestionButton}
            iconColor="#034001"
          />
          <IconButton
            icon="water"
            size={18}
            onPress={() => {
              setSearchQuery(`${cultivarName} watering requirements`);
              setCurrentUrl(getSearchUrl(`${cultivarName} watering requirements`));
            }}
            style={styles.suggestionButton}
            iconColor="#034001"
          />
          <IconButton
            icon="white-balance-sunny"
            size={18}
            onPress={() => {
              setSearchQuery(`${cultivarName} sun requirements`);
              setCurrentUrl(getSearchUrl(`${cultivarName} sun requirements`));
            }}
            style={styles.suggestionButton}
            iconColor="#034001"
          />
          <IconButton
            icon="bug"
            size={18}
            onPress={() => {
              setSearchQuery(`${cultivarName} common pests diseases`);
              setCurrentUrl(getSearchUrl(`${cultivarName} common pests diseases`));
            }}
            style={styles.suggestionButton}
            iconColor="#034001"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  searchContainer: {
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchBar: {
    backgroundColor: '#F2F2F2',
    elevation: 0,
  },
  searchInput: {
    fontSize: 14,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingHorizontal: 4,
  },
  navInfo: {
    flex: 1,
    paddingRight: 12,
  },
  navInfoText: {
    color: '#666',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 130,
    left: 0,
    right: 0,
    zIndex: 10,
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 8,
    color: '#666',
  },
  webView: {
    flex: 1,
  },
  suggestionsContainer: {
    backgroundColor: '#fff',
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  suggestionsLabel: {
    color: '#666',
    marginLeft: 8,
    marginBottom: 4,
  },
  suggestionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  suggestionButton: {
    backgroundColor: '#E8F5E9',
    margin: 2,
  },
});

