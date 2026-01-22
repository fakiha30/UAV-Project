import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getPestImage, getPestHistoryLogs } from '../api/pestApi';

const { width } = Dimensions.get('window');

const PestDetectionDetails = ({ navigation, route }) => {
  const { pestData } = route.params || {};
  const [imageLoading, setImageLoading] = useState(true);
  const [imageUri, setImageUri] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [logsData, setLogsData] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  
  useEffect(() => {
    if (pestData && pestData.id) {
      fetchPestImage();
      fetchLogsData();
    } else {
      setImageLoading(false);
    }
  }, [pestData]);

  const fetchPestImage = async () => {
    if (!pestData || !pestData.id) {
      setImageLoading(false);
      return;
    }
    
    setImageLoading(true);
    setImageError(false);
    try {
      console.log('Fetching pest image for ID:', pestData.id);
      const response = await getPestImage(pestData.id);
      console.log('Pest Image Response:', response);
      
      if (response && response.resulting_image) {
        const base64Image = response.resulting_image;
        let cleanBase64 = base64Image;
        if (base64Image.includes('base64,')) {
          cleanBase64 = base64Image.split('base64,')[1];
        }
        
        const imageSource = `data:image/jpeg;base64,${cleanBase64}`;
        setImageUri(imageSource);
      } else {
        console.log('No image data found');
        setImageError(true);
      }
    } catch (error) {
      console.error('Error fetching pest image:', error);
      setImageError(true);
    } finally {
      setImageLoading(false);
    }
  };

  const fetchLogsData = async () => {
    if (!pestData || !pestData.id) return;
    
    setLogsLoading(true);
    try {
      console.log('Fetching logs for Pest ID:', pestData.id);
      const response = await getPestHistoryLogs(pestData.id);
      console.log('Logs Response:', response);
      
      if (Array.isArray(response)) {
        setLogsData(response);
      } else {
        setLogsData([]);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
      setLogsData([]);
    } finally {
      setLogsLoading(false);
    }
  };

  // Handle navigation to perform another operation
  const handlePerformAnotherOperation = () => {
    navigation.navigate('PestDetectLog', {
      farmerId: pestData.farmer_id,
      farmerName: pestData.farmerName,
      geofenceId: pestData.geofence_id,
      geofenceName: pestData.geofenceName,
      pestId: pestData.id, // Pass current pest ID for logs
    });
  };

  // Handle log item press - Navigate to PestDetail screen
  const handleLogPress = (logItem) => {
    console.log('Navigating to PestDetail with log:', logItem);
    
    navigation.navigate('PestDetail', {
      logData: logItem,
      parentPestData: pestData
    });
  };

  // Handle go back
  const handleGoBack = () => {
    navigation.goBack();
  };

  if (!pestData) {
    Alert.alert('Error', 'No pest data found');
    navigation.goBack();
    return null;
  }

  const pestDetected = pestData.isPestDetected === 1 || pestData.isPestDetected === true;
  const farmerName = pestData.farmerName || 'Unknown Farmer';
  const geofenceName = pestData.geofenceName || 'Unknown';
  const date = pestData.date || 'N/A';
  const affectedPercentage = pestData.affected_percentage || 'N/A';

  // Render individual log item - SIMPLE
  const renderLogItem = ({ item }) => (
    <TouchableOpacity
      style={styles.logItem}
      onPress={() => handleLogPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.logContent}>
        <Text style={styles.logText}>ID: {item.id || 'N/A'}</Text>
        <Text style={styles.logText}>Date: {item.date || 'N/A'}</Text>
        <Text style={styles.logText}>Affected: {item.affected_percentage || '0'}%</Text>
      </View>
      <Icon name="chevron-right" size={20} color="#666" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        nestedScrollEnabled={true}
      >
        {/* Main Container */}
        <View style={styles.mainContainer}>
          
          {/* Image Section - Top */}
          <View style={styles.imageSection}>
            <Text style={styles.imageSectionTitle}>Result Image</Text>
            
            {imageLoading ? (
              <View style={styles.imageLoadingContainer}>
                <ActivityIndicator size="large" color="#FF9800" />
                <Text style={styles.loadingText}>Loading image...</Text>
              </View>
            ) : imageUri && !imageError ? (
              <View style={styles.imageWrapper}>
                <Image 
                  source={{ uri: imageUri }} 
                  style={styles.resultImage}
                  resizeMode="contain"
                  onError={(error) => {
                    console.log('Image loading error:', error.nativeEvent);
                    setImageError(true);
                  }}
                />
                <View style={styles.imageOverlay}>
                  <Text style={styles.imageLabel}>Pest Detection Image</Text>
                </View>
              </View>
            ) : (
              <View style={styles.noImageContainer}>
                <Icon name="photo-camera" size={60} color="#BDBDBD" />
                <Text style={styles.noImageText}>No Image Available</Text>
                <TouchableOpacity 
                  style={styles.retryButton}
                  onPress={fetchPestImage}
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Details Section */}
          <View style={styles.detailsSection}>
            {/* Pest Detected Status */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Pest Detected</Text>
              <View style={[
                styles.statusValue,
                pestDetected ? styles.pestDetected : styles.noPestDetected
              ]}>
                <Text style={[
                  styles.statusText,
                  pestDetected ? styles.pestDetectedText : styles.noPestDetectedText
                ]}>
                  {pestDetected ? 'Yes' : 'No'}
                </Text>
              </View>
            </View>

            {/* Farmer Name */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Farmer Name</Text>
              <View style={styles.valueContainer}>
                <Text style={styles.detailValue}>{farmerName}</Text>
              </View>
            </View>

            {/* Geofence Name */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Geofence Name</Text>
              <View style={styles.valueContainer}>
                <Text style={styles.detailValue}>{geofenceName}</Text>
              </View>
            </View>

            {/* Affected Percentage */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Affected Area</Text>
              <View style={styles.valueContainer}>
                <Text style={[
                  styles.detailValue,
                  affectedPercentage !== 'N/A' && parseFloat(affectedPercentage) > 0 ? 
                    styles.affectedPercentage : null
                ]}>
                  {affectedPercentage !== 'N/A' ? `${affectedPercentage}%` : 'N/A'}
                </Text>
              </View>
            </View>

            {/* Date Detected */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date Detected</Text>
              <View style={styles.valueContainer}>
                <Text style={styles.detailValue}>{date}</Text>
              </View>
            </View>
          </View>

          {/* Logs Section - SIMPLE */}
          <View style={styles.logsSection}>
            <Text style={styles.logsTitle}>Logs</Text>
            
            {logsLoading ? (
              <View style={styles.logsLoading}>
                <ActivityIndicator size="small" color="#FF9800" />
                <Text style={styles.logsLoadingText}>Loading logs...</Text>
              </View>
            ) : logsData.length > 0 ? (
              <FlatList
                data={logsData}
                renderItem={renderLogItem}
                keyExtractor={(item, index) => `${item.id || index}`}
                scrollEnabled={true}
                showsVerticalScrollIndicator={true}
                style={styles.logsList}
                contentContainerStyle={styles.logsListContent}
                nestedScrollEnabled={true}
              />
            ) : (
              <View style={styles.noLogsContainer}>
                <Icon name="list-alt" size={40} color="#BDBDBD" />
                <Text style={styles.noLogsText}>No logs available</Text>
              </View>
            )}
          </View>

          {/* Action Buttons Section */}
          <View style={styles.actionButtonsSection}>
            {/* Perform Another Operation Button */}
            <TouchableOpacity 
              style={styles.performButton}
              onPress={handlePerformAnotherOperation}
            >
              <Icon name="add-circle-outline" size={24} color="#FFFFFF" />
              <Text style={styles.performButtonText}>Perform Another Operation</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  mainContainer: {
    flex: 1,
  },
  imageSection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 16,
  },
  imageWrapper: {
    width: '100%',
    minHeight: 300,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  resultImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#000',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
  },
  imageLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    textAlign: 'center',
  },
  imageLoadingContainer: {
    width: '100%',
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    marginTop: 12,
  },
  noImageContainer: {
    width: '100%',
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  noImageText: {
    fontSize: 14,
    color: '#9E9E9E',
    marginTop: 12,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  detailsSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#555555',
    flex: 1,
  },
  valueContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
    textAlign: 'right',
  },
  affectedPercentage: {
    color: '#D32F2F',
    fontWeight: 'bold',
  },
  statusValue: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    minWidth: 70,
    alignItems: 'center',
  },
  pestDetected: {
    backgroundColor: '#FFEBEE',
  },
  noPestDetected: {
    backgroundColor: '#E8F5E9',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  pestDetectedText: {
    color: '#D32F2F',
  },
  noPestDetectedText: {
    color: '#388E3C',
  },
  // Logs Section Styles - SIMPLE
  logsSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  logsList: {
    flex: 1,
  },
  logsListContent: {
    paddingBottom: 10,
  },
  logItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  logContent: {
    flex: 1,
  },
  logText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 2,
  },
  logsLoading: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  logsLoadingText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  noLogsContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  noLogsText: {
    fontSize: 14,
    color: '#9E9E9E',
    marginTop: 8,
  },
  // Action Buttons
  actionButtonsSection: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  performButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  performButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  bottomSpacing: {
    height: 20,
  },
});

export default PestDetectionDetails;