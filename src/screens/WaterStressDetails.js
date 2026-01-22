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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getStressImage } from '../api/waterStressApi';

const { width } = Dimensions.get('window');

const WaterStressDetails = ({ navigation, route }) => {
  const { stressData } = route.params || {};
  const [imageLoading, setImageLoading] = useState(true);
  const [imageUri, setImageUri] = useState(null);
  const [imageError, setImageError] = useState(false);
  
  useEffect(() => {
    if (stressData && stressData.id) {
      fetchStressImage();
    } else {
      setImageLoading(false);
    }
  }, [stressData]);

  const fetchStressImage = async () => {
    if (!stressData || !stressData.id) {
      setImageLoading(false);
      return;
    }
    
    setImageLoading(true);
    setImageError(false);
    try {
      console.log('Fetching stress image for ID:', stressData.id);
      const response = await getStressImage(stressData.id);
      console.log('Stress Image Response:', response);
      
      if (response && response.resulting_image) {
        const base64Image = response.resulting_image;
        let cleanBase64 = base64Image;
        if (base64Image.includes('base64,')) {
          cleanBase64 = base64Image.split('base64,')[1];
        }
        const imageSource = `data:image/jpeg;base64,${cleanBase64}`;
        console.log('Base64 image length:', cleanBase64.length);
        setImageUri(imageSource);
      } else {
        console.log('No image data found');
        setImageError(true);
      }
    } catch (error) {
      console.error('Error fetching stress image:', error);
      setImageError(true);
    } finally {
      setImageLoading(false);
    }
  };

  if (!stressData) {
    Alert.alert('Error', 'No water stress data found');
    navigation.goBack();
    return null;
  }

  const stressDetected = stressData.isStressDetected === 1 || stressData.isStressDetected === true;
  const farmerName = stressData.farmerName || 'Unknown Farmer';
  const geofenceName = stressData.geofenceName || 'Unknown';
  const date = stressData.date || 'N/A';

  // Go back
  const goBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Main Container */}
        <View style={styles.mainContainer}>
          
          {/* Image Section - Top */}
          <View style={styles.imageSection}>
            <Text style={styles.imageSectionTitle}>Result Image</Text>
            
            {imageLoading ? (
              <View style={styles.imageLoadingContainer}>
                <ActivityIndicator size="large" color="#1976D2" />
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
                  onLoad={() => console.log('Image loaded successfully')}
                  onLoadStart={() => console.log('Image load started')}
                  onLoadEnd={() => console.log('Image load ended')}
                />
                <View style={styles.imageOverlay}>
                  <Text style={styles.imageLabel}>Water Stress Detection Image</Text>
                </View>
              </View>
            ) : (
              <View style={styles.noImageContainer}>
                <Icon name="photo-camera" size={60} color="#BDBDBD" />
                <Text style={styles.noImageText}>No Image Available</Text>
                <TouchableOpacity 
                  style={styles.retryButton}
                  onPress={fetchStressImage}
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Details Section - Bottom (Screenshot Style) */}
          <View style={styles.detailsSection}>
            {/* Stress Detected Status */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Water Stress Detected</Text>
              <View style={[
                styles.statusValue,
                stressDetected ? styles.stressDetected : styles.noStressDetected
              ]}>
                <Text style={[
                  styles.statusText,
                  stressDetected ? styles.stressDetectedText : styles.noStressDetectedText
                ]}>
                  {stressDetected ? 'Yes' : 'No'}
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

            {/* Date Detected */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date Detected</Text>
              <View style={styles.valueContainer}>
                <Text style={styles.detailValue}>{date}</Text>
              </View>
            </View>

            {/* Additional Info if available
            {stressData.geofence_id && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Geofence ID</Text>
                <View style={styles.valueContainer}>
                  <Text style={styles.detailValue}>{stressData.geofence_id}</Text>
                </View>
              </View>
            )}

            {stressData.farmer_id && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Farmer ID</Text>
                <View style={styles.valueContainer}>
                  <Text style={styles.detailValue}>{stressData.farmer_id}</Text>
                </View>
              </View>
            )} */}

            {/* Detection ID */}
            {/* <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Detection ID</Text>
              <View style={styles.valueContainer}>
                <Text style={styles.detailValue}>{stressData.id || 'N/A'}</Text>
              </View>
            </View> */}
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
  },
  mainContainer: {
    flex: 1,
  },
  imageSection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginBottom: 8,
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
    paddingLeft: 4,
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
    backgroundColor: '#1976D2',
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
    marginVertical: 8,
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
  statusValue: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    minWidth: 70,
    alignItems: 'center',
  },
  stressDetected: {
    backgroundColor: '#E3F2FD',
  },
  noStressDetected: {
    backgroundColor: '#E8F5E9',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  stressDetectedText: {
    color: '#1976D2',
  },
  noStressDetectedText: {
    color: '#388E3C',
  },
  bottomSpacing: {
    height: 30,
  },
});

export default WaterStressDetails;