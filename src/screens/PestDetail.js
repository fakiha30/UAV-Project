// screens/PestDetail.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getPestLogImage } from '../api/pestApi';

const PestDetail = ({ navigation, route }) => {
  const { logData, parentPestData } = route.params || {};
  const [imageLoading, setImageLoading] = useState(true);
  const [imageUri, setImageUri] = useState(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (logData && logData.id) {
      fetchLogImage();
    }
  }, [logData]);

  const fetchLogImage = async () => {
    if (!logData || !logData.id) return;
    
    setImageLoading(true);
    setImageError(false);
    try {
      const response = await getPestLogImage(logData.id);
      
      if (response && response.resulting_image) {
        const base64Image = response.resulting_image;
        let cleanBase64 = base64Image;
        if (base64Image.includes('base64,')) {
          cleanBase64 = base64Image.split('base64,')[1];
        }
        
        const imageSource = `data:image/jpeg;base64,${cleanBase64}`;
        setImageUri(imageSource);
      } else {
        setImageError(true);
      }
    } catch (error) {
      console.error('Error fetching log image:', error);
      setImageError(true);
    } finally {
      setImageLoading(false);
    }
  };

  if (!logData) {
    Alert.alert('Error', 'No log data found');
    navigation.goBack();
    return null;
  }

  const pestDetected = logData.isPestDetected === 1 || logData.isPestDetected === true;
  const farmerName = logData.farmerName || parentPestData?.farmerName || 'Unknown';
  const geofenceName = logData.geofenceName || parentPestData?.geofenceName || 'Unknown';
  const date = logData.date || 'N/A';
  const affectedPercentage = logData.affected_percentage || '0';
  const spray = logData.spray || 'Not specified';
  const logId = logData.id || 'N/A';
  const parentPestId = logData.pestID || parentPestData?.id || 'N/A';

  // Handle go back
  const handleGoBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        

        {/* Main Content */}
        <View style={styles.mainContainer}>
          
          {/* Log ID Card */}
          {/* <View style={styles.idCard}>
            <View style={styles.idCardContent}>
              <Icon name="assignment" size={24} color="#9C27B0" />
              <View style={styles.idTextContainer}>
                <Text style={styles.idTitle}>Log Information</Text>
                <Text style={styles.idText}>Log ID: {logId}</Text>
                <Text style={styles.parentIdText}>Parent Pest ID: {parentPestId}</Text>
              </View>
            </View>
          </View> */}

          {/* Image Section */}
          <View style={styles.imageSection}>
            <Text style={styles.sectionTitle}>Detection Image</Text>
            
            {imageLoading ? (
              <View style={styles.imageLoading}>
                <ActivityIndicator size="large" color="#FF9800" />
                <Text style={styles.loadingText}>Loading image...</Text>
              </View>
            ) : imageUri && !imageError ? (
              <View style={styles.imageWrapper}>
                <Image 
                  source={{ uri: imageUri }} 
                  style={styles.resultImage}
                  resizeMode="contain"
                />
                <View style={styles.imageOverlay}>
                  <Text style={styles.imageLabel}>Log Detection Image</Text>
                </View>
              </View>
            ) : (
              <View style={styles.noImageContainer}>
                <Icon name="image-not-supported" size={60} color="#BDBDBD" />
                <Text style={styles.noImageText}>No image available</Text>
              </View>
            )}
          </View>

          {/* Details Section - SAME DESIGN AS PestDetectionDetails */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Detection Information</Text>
            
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

            {/* Affected Area */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Affected Area</Text>
              <View style={styles.valueContainer}>
                <Text style={[
                  styles.detailValue,
                  parseFloat(affectedPercentage) > 0 ? styles.affectedPercentage : null
                ]}>
                  {affectedPercentage}%
                </Text>
              </View>
            </View>

            {/* Spray Used */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Spray Used</Text>
              <View style={styles.valueContainer}>
                <Text style={styles.detailValue}>{spray}</Text>
              </View>
            </View>

            {/* Date */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date</Text>
              <View style={styles.valueContainer}>
                <Text style={styles.detailValue}>{date}</Text>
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
          </View>

          {/* Action Buttons */}
          {/* <View style={styles.actionButtonsSection}>
            <TouchableOpacity 
              style={styles.performButton}
              onPress={() => navigation.navigate('PestDetectLog', {
                farmerId: parentPestData?.farmer_id,
                farmerName: parentPestData?.farmerName,
                geofenceId: parentPestData?.geofence_id,
                geofenceName: parentPestData?.geofenceName,
                pestId: parentPestData?.id,
              })}
            >
              <Icon name="add-circle-outline" size={24} color="#FFFFFF" />
              <Text style={styles.performButtonText}>Perform Another Operation</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.navigate('PestDetectionDetails', {
                pestData: parentPestData
              })}
            >
              <Icon name="arrow-back" size={20} color="#666" />
              <Text style={styles.backButtonText}>Back to Logs</Text>
            </TouchableOpacity>
          </View> */}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 15,
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  mainContainer: {
    padding: 16,
  },
  idCard: {
    backgroundColor: '#F3E5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  idCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  idTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  idTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9C27B0',
    marginBottom: 4,
  },
  idText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 2,
  },
  parentIdText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  imageSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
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
  imageLoading: {
    width: '100%',
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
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
  },
  noImageText: {
    fontSize: 14,
    color: '#9E9E9E',
    marginTop: 12,
  },
  detailsSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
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
  actionButtonsSection: {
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
    marginBottom: 12,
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
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  backButtonText: {
    color: '#666',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 8,
  },
  bottomSpacing: {
    height: 20,
  },
});

export default PestDetail;