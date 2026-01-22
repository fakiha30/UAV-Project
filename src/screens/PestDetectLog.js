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
  Modal,
  FlatList,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { detectPests } from '../api/pestApi';
import { AuthContext } from '../../App';

const PestDetectLog = ({ route, navigation }) => {
  const navigationParams = route?.params || {};
  const { adminId, user } = useContext(AuthContext);
  
  // Main states
  const [videoUri, setVideoUri] = useState(null);
  const [videoFileName, setVideoFileName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  
  // Current LOG result states (NEW LOG)
  const [currentLogResult, setCurrentLogResult] = useState(null);
  const [currentLogImage, setCurrentLogImage] = useState(null);
  const [currentAffectedPercentage, setCurrentAffectedPercentage] = useState(null);
  
  // Spray selection
  const [spray, setSpray] = useState('');
  const [showSprayPicker, setShowSprayPicker] = useState(false);
  
  // Farmer data
  const [farmerData, setFarmerData] = useState({
    farmerID: navigationParams.farmerId || null,
    farmerName: navigationParams.farmerName || 'Unknown Farmer',
    geofenceID: navigationParams.geofenceId || null,
    geofenceName: navigationParams.geofenceName || 'Unknown Geofence',
    pestId: navigationParams.pestId || '0',
  });

  // Spray options
  const sprayOptions = [
    'Chlorpyrifos',
    'Imidacloprid',
    'Cypermethrin',
    'Lambda-cyhalothrin',
    'Neem Oil',
    'Spinosad',
    'Bacillus thuringiensis',
    'Deltamethrin',
    'Carbaryl',
    'Malathion',
    'Other (Custom)',
  ];

  useEffect(() => {
    if (!adminId) {
      Alert.alert('Authentication Required', 'Admin ID not found.', [
        { text: 'Go Back', onPress: () => navigation.goBack() }
      ]);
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
      
      // Reset current log results
      setCurrentLogResult(null);
      setCurrentLogImage(null);
      setCurrentAffectedPercentage(null);
    });
  };

  // Select spray
  const handleSpraySelect = (option) => {
    if (option === 'Other (Custom)') {
      setShowSprayPicker(false);
      setTimeout(() => {
        Alert.prompt(
          'Enter Custom Spray',
          'Please enter the spray name:',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'OK', 
              onPress: (text) => {
                if (text && text.trim()) {
                  setSpray(text.trim());
                }
              }
            }
          ],
          'plain-text'
        );
      }, 300);
    } else {
      setSpray(option);
      setShowSprayPicker(false);
    }
  };

  // Handle Pest Detection for LOGS
  const handlePestDetection = async () => {
    if (!videoUri) {
      Alert.alert('No Video', 'Please upload a video first');
      return;
    }

    if (!spray) {
      Alert.alert('Spray Required', 'Please select a spray type');
      return;
    }

    if (!adminId) {
      Alert.alert('Authentication Error', 'Admin ID not found.');
      return;
    }

    if (!farmerData.farmerID || !farmerData.geofenceID) {
      Alert.alert('Task Data Missing', 'Farmer or Geofence information is incomplete.');
      return;
    }

    setIsProcessing(true);
    setProcessingProgress(0);
    setCurrentLogResult(null);
    setCurrentLogImage(null);
    setCurrentAffectedPercentage(null);

    try {
      console.log('Starting NEW LOG detection:', {
        farmerID: farmerData.farmerID,
        pestId: farmerData.pestId, // Parent pest ID for logs
        spray: spray,
      });

      // Call API - This will create a NEW LOG with new image
      const response = await detectPests({
        videoFile: videoUri,
        farmerID: farmerData.farmerID,
        geofenceID: farmerData.geofenceID,
        farmerName: farmerData.farmerName,
        geofenceName: farmerData.geofenceName,
        adminID: adminId,
        pestId: farmerData.pestId, // This tells backend it's a LOG
        spray: spray,
        onProcessingProgress: (progress) => {
          setProcessingProgress(progress);
        },
      });
      
      setIsProcessing(false);
      setProcessingProgress(0);

      if (response.success) {
        // Set CURRENT LOG results
        setCurrentLogResult(response.message);
        
        // IMPORTANT: This is the NEW LOG image from current detection
        if (response.image) {
          setCurrentLogImage(`data:image/jpeg;base64,${response.image}`);
        }
        
        if (response.affected_percentage !== undefined) {
          setCurrentAffectedPercentage(response.affected_percentage);
        }

        // Success alert
        Alert.alert(
          '✅ Log Created Successfully',
          `New pest detection log has been created.\n\nSpray: ${spray}\nStatus: ${response.message}\n${response.affected_percentage !== undefined ? `Affected Area: ${response.affected_percentage}%` : ''}`,
          [
            { 
              text: 'View All Logs', 
              onPress: () => {
                navigation.navigate('PestDetectionDetails', {
                  pestData: {
                    id: farmerData.pestId,
                    farmer_id: farmerData.farmerID,
                    farmerName: farmerData.farmerName,
                    geofence_id: farmerData.geofenceID,
                    geofenceName: farmerData.geofenceName,
                  }
                });
              }
            },
            { text: 'OK' }
          ]
        );
      } else {
        Alert.alert('❌ Processing Failed', response.error || 'Detection failed.');
      }

    } catch (error) {
      setIsProcessing(false);
      setProcessingProgress(0);
      console.error('Pest Detection Error:', error);
      Alert.alert('❌ Error', error.message || 'An error occurred.');
    }
  };

  // Format progress
  const formatProgress = (progress) => {
    return Math.round(progress * 100);
  };

  // Reset for new detection
  const handleNewDetection = () => {
    setVideoUri(null);
    setVideoFileName('');
    setCurrentLogResult(null);
    setCurrentLogImage(null);
    setCurrentAffectedPercentage(null);
    setSpray('');
  };

  // Render spray option
  const renderSprayOption = ({ item }) => (
    <TouchableOpacity
      style={styles.sprayOption}
      onPress={() => handleSpraySelect(item)}
    >
      <Text style={styles.sprayOptionText}>{item}</Text>
      <Icon name="chevron-right" size={20} color="#666" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
       

        {adminId && (
          <View style={styles.mainContainer}>
            
            {/* Spray Selection */}
            <View style={styles.spraySection}>
              <Text style={styles.sectionTitle}>Select Spray</Text>
              <TouchableOpacity 
                style={styles.spraySelector}
                onPress={() => setShowSprayPicker(true)}
              >
                <View style={styles.spraySelectorContent}>
                  <Icon name="water-drop" size={24} color="#1976D2" />
                  <Text style={[
                    styles.spraySelectorText,
                    !spray && styles.placeholderText
                  ]}>
                    {spray || 'Select spray type'}
                  </Text>
                </View>
                <Icon name="arrow-drop-down" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Video Section */}
            <View style={styles.videoSection}>
              <Text style={styles.sectionTitle}>Upload Video</Text>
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
                    {videoUri ? 'Change Video' : 'Select Video File'}
                  </Text>
                </View>
              </TouchableOpacity>

              {videoUri && (
                <View style={styles.videoPreview}>
                  <Video 
                    source={{ uri: videoUri }} 
                    style={styles.video}
                    controls
                    resizeMode="contain"
                    paused={true}
                  />
                  <View style={styles.videoInfo}>
                    <Icon name="videocam" size={18} color="#2196F3" />
                    <Text style={styles.videoInfoText} numberOfLines={1}>
                      {videoFileName}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Process Button */}
            <TouchableOpacity 
              style={[
                styles.processButton,
                (!videoUri || !spray || isProcessing) && styles.disabledButton
              ]}
              onPress={handlePestDetection}
              disabled={!videoUri || !spray || isProcessing}
            >
              {isProcessing ? (
                <View style={styles.buttonContent}>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.buttonText}>
                    Processing... {formatProgress(processingProgress)}%
                  </Text>
                </View>
              ) : (
                <View style={styles.buttonContent}>
                  <Icon name="play-circle-filled" size={26} color="#fff" />
                  <Text style={styles.buttonText}>
                    Start New Detection
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Progress Bar */}
            {isProcessing && (
              <View style={styles.progressSection}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${processingProgress * 100}%` }]} />
                </View>
                <Text style={styles.progressText}>
                  Analyzing video... {formatProgress(processingProgress)}%
                </Text>
              </View>
            )}

            {/* CURRENT LOG RESULT - NEW DETECTION */}
            {currentLogResult && (
              <View style={styles.resultSection}>
                <Text style={styles.sectionTitle}>New Log Result</Text>
                
          

                {/* CURRENT LOG IMAGE - THIS IS THE NEW IMAGE */}
                {currentLogImage && (
                  <View style={styles.imageSection}>

                    <Image 
                      source={{ uri: currentLogImage }} 
                      style={styles.resultImage}
                      resizeMode="contain"
                    />
           
                  </View>
                )}
              </View>
            )}
          </View>
        )}

        {/* Spray Picker Modal */}
        <Modal
          visible={showSprayPicker}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowSprayPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Spray</Text>
                <TouchableOpacity onPress={() => setShowSprayPicker(false)}>
                  <Icon name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              <FlatList
                data={sprayOptions}
                renderItem={renderSprayOption}
                keyExtractor={(item, index) => index.toString()}
                style={styles.sprayList}
              />
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
};

// Helper Components
const InfoRow = ({ icon, label, value }) => (
  <View style={styles.infoRow}>
    <Icon name={icon} size={18} color="#2A9D8F" />
    <Text style={styles.infoLabel}>{label}:</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const DetailRow = ({ icon, label, value }) => (
  <View style={styles.detailRow}>
    <View style={styles.detailLeft}>
      <Icon name={icon} size={16} color="#666" />
      <Text style={styles.detailLabel}>{label}</Text>
    </View>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

// Styles
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f7fa' 
  },
  content: { 
    paddingBottom: 30 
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
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoSection: {
    marginBottom: 25,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginLeft: 10,
    marginRight: 10,
    width: 110,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    fontWeight: '500',
  },
  spraySection: {
    marginBottom: 25,
  },
  spraySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  spraySelectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  spraySelectorText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  placeholderText: {
    color: '#999',
  },
  videoSection: {
    marginBottom: 25,
  },
  uploadButton: {
    backgroundColor: '#2A9D8F',
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  uploadButtonWithVideo: {
    backgroundColor: '#219d8f',
  },
  uploadButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 12,
  },
  videoPreview: {
    marginTop: 15,
    borderWidth: 2,
    borderColor: '#2196F3',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  video: {
    width: '100%',
    height: 200,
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
  processButton: {
    backgroundColor: '#1976D2',
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: '#BBDEFB',
    opacity: 0.7,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
  },
  progressSection: {
    marginBottom: 20,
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
  resultSection: {
    marginTop: 10,
  },
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pestDetected: {
    borderLeftWidth: 5,
    borderLeftColor: '#D32F2F',
    backgroundColor: '#FFEBEE',
  },
  noPest: {
    borderLeftWidth: 5,
    borderLeftColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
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
  resultMessage: {
    fontSize: 16,
    color: '#555',
    marginBottom: 20,
    lineHeight: 22,
  },
  resultDetails: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 8,
    padding: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  imageSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 5,
  },
  imageSubtitle: {
    fontSize: 13,
    color: '#666',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  resultImage: {
    width: '100%',
    height: 250,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    marginBottom: 10,
  },
  imageNote: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  newButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 10,
  },
  newButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF9800',
    padding: 16,
    borderRadius: 10,
  },
  viewButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  sprayList: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sprayOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sprayOptionText: {
    fontSize: 16,
    color: '#333',
  },
});

export default PestDetectLog;