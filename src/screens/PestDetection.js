import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  Image,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { detectPests } from '../api/pestApi';
import { AuthContext } from '../../App';

const PestDetection = ({ route, navigation }) => {
  // Navigation params se data receive karein
  const navigationParams = route?.params || {};
  console.log('Pest Detection Navigation params:', navigationParams);
  
  // AuthContext se adminId aur user data lein
  const { adminId, user } = useContext(AuthContext);
  console.log('AuthContext Data - Admin ID:', adminId, 'User:', user);
  
  const [pestId, setPestId] = useState('0'); // Default 0 for new detection
  const [spray, setSpray] = useState(''); // Spray information
  // State variables
  const [videoUri, setVideoUri] = useState(null);
  const [videoFileName, setVideoFileName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  
  // Data from navigation params (schedule removed)
  const [farmerData, setFarmerData] = useState({
    farmerID: navigationParams.farmerId || null,
    farmerName: navigationParams.farmerName || 'Unknown Farmer',
    geofenceID: navigationParams.geofenceId || null,
    geofenceName: navigationParams.geofenceName || 'Unknown Geofence',
  });

  // Validate AuthContext data on component mount
  useEffect(() => {
    console.log('Pest Detection Screen Loaded:', {
      farmerData,
      adminIdFromAuth: adminId,
      navigationParams
    });

    // Check if adminId is available from AuthContext
    if (!adminId) {
      Alert.alert(
        'Authentication Required',
        'Admin ID not found. Please login again.',
        [
          { 
            text: 'Go Back', 
            onPress: () => navigation.goBack() 
          },
          {
            text: 'Login',
            onPress: () => navigation.navigate('Login')
          }
        ]
      );
    }

    // Check if required farmer/geofence data is present
    if (!farmerData.farmerID || !farmerData.geofenceID) {
      Alert.alert(
        'Task Information Missing',
        'Farmer or Geofence information is incomplete. Please select a valid task.',
        [
          { 
            text: 'Go Back', 
            onPress: () => navigation.goBack() 
          }
        ]
      );
    }
  }, []);

  // Pick video
  const pickVideo = () => {
    launchImageLibrary({ 
      mediaType: 'video', 
      selectionLimit: 1,
      videoQuality: 'high'
    }, (response) => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert('Error', response.errorMessage || 'Failed to pick video');
        return;
      }
      
      const asset = response.assets[0];
      setVideoUri(asset.uri);
      setVideoFileName(asset.fileName || 'field_video.mp4');
      setResult(null); // Reset previous result
      setResultImage(null);
    });
  };

  // Handle Pest Detection Processing
  const handlePestDetection = async () => {
    if (!videoUri) {
      Alert.alert('No Video', 'Please upload a video first');
      return;
    }

    // Validate AuthContext adminId
    if (!adminId) {
      Alert.alert(
        'Authentication Error',
        'Admin ID not found. Please login again.',
        [
          {
            text: 'Login',
            onPress: () => navigation.navigate('Login')
          }
        ]
      );
      return;
    }

    // Validate farmer and geofence data
    if (!farmerData.farmerID || !farmerData.geofenceID) {
      Alert.alert(
        'Task Data Missing',
        'Farmer or Geofence information is incomplete. Cannot proceed.',
        [
          { 
            text: 'Go Back', 
            onPress: () => navigation.goBack() 
          }
        ]
      );
      return;
    }

    setIsProcessing(true);
    setProcessingProgress(0);
    setResult(null);
    setResultImage(null);

    try {
      console.log('Starting pest detection:', {
        farmerID: farmerData.farmerID,
        farmerName: farmerData.farmerName,
        geofenceID: farmerData.geofenceID,
        geofenceName: farmerData.geofenceName,
        adminID: adminId,
      });

      // Call the Pest Detection API
      const response = await detectPests({
        videoFile: videoUri,
        farmerID: farmerData.farmerID,
        geofenceID: farmerData.geofenceID,
        farmerName: farmerData.farmerName,
        geofenceName: farmerData.geofenceName,
        adminID: adminId,
        pestId: '0',           // REQUIRED: Default '0' for new detection
        spray: 'Not specified', // REQUIRED: Default value
        onProcessingProgress: (progress) => {
          setProcessingProgress(progress);
        },
      });
      
      setIsProcessing(false);
      setProcessingProgress(0);

      if (response.success) {
        setResult(response.message);
        if (response.image) {
          setResultImage(`data:image/jpeg;base64,${response.image}`);
        }

         if (response.affected_percentage !== undefined) {  // NEW
         setAffectedPercentage(response.affected_percentage);
         } 

        // Show result alert
        Alert.alert(
          'Pest Detection Complete',
          response.message,
          [
            { 
              text: 'View Details', 
              onPress: () => showDetailedResults(response)
            },
            { text: 'OK', style: 'default' }
          ]
        );
      } else {
        Alert.alert('⚠️ Processing Failed', response.error || 'An error occurred during pest detection.');
      }

    } catch (error) {
      setIsProcessing(false);
      setProcessingProgress(0);
      
      console.error('Pest Detection Error:', error);
      
      Alert.alert(
        '⚠️ Processing Failed',
        error.message || 'An error occurred during pest detection. Please try again.'
      );
    }
  };

  // Show detailed results
  const showDetailedResults = (response) => {
    const currentDate = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    
    const details = `
Farmer: ${farmerData.farmerName}
Geofence: ${farmerData.geofenceName}
Date: ${currentDate}
Status: ${response.message}
${response.affected_percentage !== undefined ? `Affected Area: ${response.affected_percentage}%` : ''}
`;
    
    Alert.alert('📋 Detailed Pest Detection Results', details, [
      { text: 'Close', style: 'cancel' }
    ]);
  };

  // Format progress percentage
  const formatProgress = (progress) => {
    return Math.round(progress * 100);
  };


  // Handle retry (clear and start over)
  const handleRetry = () => {
    setVideoUri(null);
    setVideoFileName('');
    setResult(null);
    setResultImage(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* MAIN BUTTONS SECTION - Without Card */}
        {adminId && (
          <View style={styles.mainButtonsContainer}>
            {/* Upload Video Button */}
            <TouchableOpacity 
              style={[
                styles.uploadButton,
                videoUri && styles.uploadButtonWithVideo
              ]}
              onPress={pickVideo}
            >
              <View style={styles.uploadButtonContent}>
                <Icon name="cloud-upload" size={32} color="#fff" />
                <Text style={styles.uploadButtonText}>
                  {videoUri ? 'Change Video File' : 'Pick Video File'}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Video Preview if Video Selected */}
            {videoUri && (
              <View style={styles.videoPreviewContainer}>
                <Video 
                  source={{ uri: videoUri }} 
                  style={styles.video}
                  controls
                  resizeMode="contain"
                  paused={true}
                />
                <View style={styles.videoInfo}>
                  <Icon name="play-circle-filled" size={20} color="#2196F3" />
                  <Text style={styles.videoInfoText} numberOfLines={1}>
                    {videoFileName}
                  </Text>
                </View>
              </View>
            )}

            {/* Start Detection Button */}
            <TouchableOpacity 
              style={[
                styles.detectButton,
                (!videoUri || isProcessing || !adminId) && styles.disabledButton,
              ]}
              onPress={handlePestDetection}
              disabled={!videoUri || isProcessing || !adminId}
            >
              {isProcessing ? (
                <View style={styles.detectButtonContent}>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.detectButtonText}>
                    Processing... {formatProgress(processingProgress)}%
                  </Text>
                </View>
              ) : (
                <View style={styles.detectButtonContent}>
                  <Icon name="bug-report" size={28} color="#fff" />
                  <Text style={styles.detectButtonText}>
                    {videoUri ? 'Start Pest Detection' : 'Upload Video First'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            
            {/* Progress Indicator */}
            {isProcessing && (
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill,
                      { width: `${processingProgress * 100}%` }
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>
                  Analyzing video for pests... {formatProgress(processingProgress)}%
                </Text>
              </View>
            )}
          </View>
        )}

        {/* RESULT IMAGE SECTION - Display Immediately */}
        {resultImage && adminId && (
          <View style={styles.resultImageContainer}>
            <Text style={styles.resultImageTitle}>Result Image:</Text>
            <Image 
              source={{ uri: resultImage }} 
              style={styles.resultImage}
              resizeMode="contain"
            />
         
          </View>
        )}


      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f0f8ff' 
  },
  content: { 
    paddingBottom: 30,
    flexGrow: 1,
  },
  // MAIN BUTTONS CONTAINER (Without Card)
  mainButtonsContainer: {
    marginHorizontal: 16,
    marginTop: 40,
    marginBottom: 20,
    alignItems: 'center',
  },
  // Upload Button
  uploadButton: {
    backgroundColor: '#2A9D8F',
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 24,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  uploadButtonWithVideo: {
    backgroundColor: '#2A9D8F',
  },
  uploadButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 12,
  },
  // Video Preview
  videoPreviewContainer: {
    width: '100%',
    borderWidth: 2,
    borderColor: '#2196F3',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
    backgroundColor: '#000',
  },
  video: {
    width: '100%',
    height: 220,
  },
  videoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#E3F2FD',
  },
  videoInfoText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
  },
  // Detect Button
  detectButton: {
    backgroundColor: '#1976D2',
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 24,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  detectButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detectButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
  },
  disabledButton: {
    backgroundColor: '#BBDEFB',
    opacity: 0.7,
  },
  // Progress
  progressContainer: {
    width: '100%',
    marginTop: 20,
    paddingHorizontal: 10,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1976D2',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#1976D2',
    textAlign: 'center',
    fontWeight: '500',
  },
  // RESULT IMAGE CONTAINER
  resultImageContainer: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  resultImageTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  resultImage: {
    width: '100%',
    height: 250,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#f5f5f5',
  },
  resultImageCaption: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 8,
  },
  // Results Section - Simple
  resultSection: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 30,
  },
  resultBox: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pestDetectedBox: {
    backgroundColor: '#FFEBEE',
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  noPestBox: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  pestDetectedText: {
    color: '#D32F2F',
  },
  noPestText: {
    color: '#388E3C',
  },
  resultMessage: {
    fontSize: 16,
    color: '#555',
    marginBottom: 15,
    lineHeight: 22,
  },
  resultTimestamp: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  retryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginLeft: 8,
  },
  detailsButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1976D2',
    padding: 16,
    borderRadius: 10,
  },
  detailsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
});

export default PestDetection;