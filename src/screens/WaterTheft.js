import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Video from 'react-native-video';
import RNPickerSelect from 'react-native-picker-select';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const daysOfWeek = [
  { label: 'Monday', value: 'Monday' },
  { label: 'Tuesday', value: 'Tuesday' },
  { label: 'Wednesday', value: 'Wednesday' },
  { label: 'Thursday', value: 'Thursday' },
  { label: 'Friday', value: 'Friday' },
  { label: 'Saturday', value: 'Saturday' },
  { label: 'Sunday', value: 'Sunday' },
];

// API Base URL - Use your existing URL
// const API_BASE_URL = 'http://10.227.107.101:5000';
const API_BASE_URL="http://10.31.65.101:5000";

// API Service functions for Water Theft
const createVideoFormData = (videoUri) => {
  const formData = new FormData();
  
  const filename = videoUri.split('/').pop();
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `video/${match[1]}` : 'video/mp4';

  formData.append('video', {
    uri: Platform.OS === 'ios' ? videoUri.replace('file://', '') : videoUri,
    type: type,
    name: filename,
  });

  return formData;
};

const detectWaterTheft = async ({
  videoFile,
  videoDay,
  videoStart,
  videoEnd,
  allowedDay,
  allowedStart,
  allowedEnd,
  farmerID,
  geofenceID,
  farmerName,
  geofenceName,
  adminID,
  onProcessingProgress,
}) => {
  try {
    console.log('Starting water theft detection...');
    
    const formData = createVideoFormData(videoFile);

    const params = {
      video_day: videoDay,
      video_start: videoStart,
      video_end: videoEnd,
      allowed_day: allowedDay,
      allowed_start: allowedStart,
      allowed_end: allowedEnd,
      farmer_id: farmerID,
      geofence_id: geofenceID,
      farmer_name: farmerName,
      geofence_name: geofenceName,
      admin_id: adminID,
    };

    console.log('API Parameters:', params);

    // Initial progress
    if (onProcessingProgress) {
      onProcessingProgress(0.1);
    }

    // Make API call
    const response = await axios.post(`${API_BASE_URL}/detectWater`, formData, {
      params: params,
      headers: {
        'Content-Type': 'multipart/form-data',
        'Accept': 'application/json',
      },
      timeout: 300000, // 5 minutes timeout
      onUploadProgress: (progressEvent) => {
        if (onProcessingProgress && progressEvent.total) {
          const progress = (progressEvent.loaded / progressEvent.total) * 0.8;
          onProcessingProgress(progress);
        }
      },
    });

    // Final progress
    if (onProcessingProgress) {
      onProcessingProgress(1.0);
    }

    console.log('API Response:', response.data);
    return response.data;

  } catch (error) {
    console.error('Water theft detection error:', error);
    
    let errorMessage = 'Failed to process video. Please try again.';
    
    if (error.response) {
      errorMessage = error.response.data?.message || 
                    error.response.data?.error || 
                    `Server error: ${error.response.status}`;
    } else if (error.request) {
      errorMessage = 'No response from server. Check your internet connection.';
    } else if (error.message.includes('timeout')) {
      errorMessage = 'Request timeout. Video might be too large.';
    }

    throw new Error(errorMessage);
  }
};

const WaterTheft = ({ route }) => {
  // Navigation params se data receive karein
  const navigationParams = route?.params || {};
  console.log('Navigation params received:', navigationParams);
  
  const [videoUri, setVideoUri] = useState(null);
  const [videoFileName, setVideoFileName] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);
  
  // Navigation params se default values set karein
  const [selectedDay, setSelectedDay] = useState(
    navigationParams.allowedDay || navigationParams.scheduleDay || daysOfWeek[0].value
  );
  
  const [startTime, setStartTime] = useState({ hour: 12, minute: 0 });
  const [endTime, setEndTime] = useState({ hour: 13, minute: 0 });
  const [editing, setEditing] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [userData, setUserData] = useState(null);
  
  // Navigation params se farmer aur geofence data
  const [farmerData, setFarmerData] = useState({
    farmerID: navigationParams.farmerId || 4006,
    farmerName: navigationParams.farmerName || 'Mushtaq',
    geofenceID: navigationParams.geofenceId || '456E456C-1FB1-4C28-ABBC-A9DF2B187989',
    geofenceName: navigationParams.geofenceName || 'Field1',
    scheduleDay: navigationParams.scheduleDay || 'monday',
    scheduleStartTime: navigationParams.scheduleStartTime || '3:27 PM',
    scheduleEndTime: navigationParams.scheduleEndTime || '4:27 PM',
    allowedDay: navigationParams.allowedDay || 'monday',
    allowedStart: navigationParams.allowedStart || '3:27 PM',
    allowedEnd: navigationParams.allowedEnd || '4:27 PM',
  });

  // Navigation params se time ko parse karein
  useEffect(() => {
    if (navigationParams.scheduleStartTime) {
      const start = parseTimeString(navigationParams.scheduleStartTime);
      if (start) setStartTime(start);
    }
    
    if (navigationParams.scheduleEndTime) {
      const end = parseTimeString(navigationParams.scheduleEndTime);
      if (end) setEndTime(end);
    }
    
    if (navigationParams.allowedDay) {
      // Capitalize first letter
      const day = navigationParams.allowedDay.charAt(0).toUpperCase() + 
                  navigationParams.allowedDay.slice(1);
      setSelectedDay(day);
    }
  }, [navigationParams]);

  // Time string ko parse karne ka function
  const parseTimeString = (timeStr) => {
    if (!timeStr) return { hour: 12, minute: 0 };
    
    try {
      // Remove extra spaces and convert to 24-hour format
      const cleanTime = timeStr.trim().replace(/\s+/g, ' ');
      const [time, modifier] = cleanTime.split(' ');
      const [hours, minutes] = time.split(':').map(Number);
      
      let hour = hours;
      if (modifier && modifier.toLowerCase() === 'pm' && hours < 12) {
        hour = hours + 12;
      }
      if (modifier && modifier.toLowerCase() === 'am' && hours === 12) {
        hour = 0;
      }
      
      return { hour: hour || 12, minute: minutes || 0 };
    } catch (error) {
      console.error('Error parsing time:', error);
      return { hour: 12, minute: 0 };
    }
  };

  const loadUserData = async () => {
    try {
      const user = await AsyncStorage.getItem('user');
      if (user) {
        setUserData(JSON.parse(user));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  // Pick video
  const pickVideo = () => {
    launchImageLibrary({ mediaType: 'video', selectionLimit: 1 }, (response) => {
      if (response.didCancel) return;
      if (response.errorCode) return alert(response.errorMessage);
      
      const asset = response.assets[0];
      setVideoUri(asset.uri);
      setVideoFileName(asset.fileName || 'video.mp4');
      
      if (asset.duration) {
        const durationInSeconds = asset.duration;
        const hours = Math.floor(durationInSeconds / 3600);
        const minutes = Math.floor((durationInSeconds % 3600) / 60);
        
        setStartTime({ hour: 0, minute: 0 });
        setEndTime({ hour: hours, minute: minutes });
      }
    });
  };

  // Format time in 24-hour format
  const formatTime24Hour = ({ hour, minute }) => {
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  };

  // Format time in 12-hour format for display
  const formatTime12Hour = ({ hour, minute }) => {
    const h = hour % 12 || 12;
    const ampm = hour < 12 ? 'AM' : 'PM';
    return `${h}:${minute.toString().padStart(2, '0')} ${ampm}`;
  };

  // Confirm allocation
  const confirmAllocation = () => {
    const startTotal = startTime.hour * 60 + startTime.minute;
    const endTotal = endTime.hour * 60 + endTime.minute;
    
    if (startTotal >= endTotal) {
      Alert.alert('Invalid Time', 'Start time must be before end time');
      return;
    }
    
    Alert.alert(
      'Time Slot Allocated',
      `Farmer: ${farmerData.farmerName}\nGeofence: ${farmerData.geofenceName}\nDay: ${selectedDay}\nStart: ${formatTime12Hour(startTime)}\nEnd: ${formatTime12Hour(endTime)}`,
      [{ text: 'OK', onPress: () => setModalVisible(false) }]
    );
  };

  // Handle Processing - Main API Call
  const handleProcessing = async () => {
    if (!videoUri) {
      Alert.alert('No Video', 'Please upload a video first');
      return;
    }

    // Validate time slot
    const startTotal = startTime.hour * 60 + startTime.minute;
    const endTotal = endTime.hour * 60 + endTime.minute;
    if (startTotal >= endTotal) {
      Alert.alert('Invalid Time', 'Start time must be before end time');
      return;
    }

    // Get current date for video day
    const today = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const videoDay = days[today.getDay()];

    // Get admin ID from navigation params
    const adminID = navigationParams.adminId || 3037;

    setIsProcessing(true);
    setProcessingProgress(0);

    try {
      console.log('Processing with data:', {
        farmerID: farmerData.farmerID,
        farmerName: farmerData.farmerName,
        geofenceID: farmerData.geofenceID,
        geofenceName: farmerData.geofenceName,
        adminID: adminID,
      });

      // Call the API with data from navigation params
      const response = await detectWaterTheft({
        videoFile: videoUri,
        videoDay: videoDay,
        videoStart: formatTime24Hour(startTime),
        videoEnd: formatTime24Hour(endTime),
        allowedDay: selectedDay,
        allowedStart: formatTime24Hour(startTime),
        allowedEnd: formatTime24Hour(endTime),
        farmerID: farmerData.farmerID,
        geofenceID: farmerData.geofenceID,
        farmerName: farmerData.farmerName,
        geofenceName: farmerData.geofenceName,
        adminID: adminID,
        onProcessingProgress: (progress) => {
          setProcessingProgress(progress);
        },
      });
      
      setIsProcessing(false);
      setProcessingProgress(0);

      // Handle successful response
      Alert.alert(
        'Processing Complete',
        `✅ Water detection completed successfully!\n\nDetection Results:\n• Status: ${response.status || 'Completed'}\n• Message: ${response.message || 'Analysis finished'}\n• Detection: ${response.detection_result || 'Analyzed'}`,
        [
          { 
            text: 'View Details', 
            onPress: () => showDetailedResults(response)
          },
          { text: 'OK', style: 'default' }
        ]
      );

    } catch (error) {
      setIsProcessing(false);
      setProcessingProgress(0);
      
      console.error('Processing Error:', error);
      
      Alert.alert(
        '⚠️ Processing Failed',
        error.message || 'An error occurred during processing. Please try again.'
      );
    }
  };

  // Show detailed results
  const showDetailedResults = (response) => {
    const details = `
Status: ${response.status || 'N/A'}
Message: ${response.message || 'N/A'}
Detection Result: ${response.detection_result || 'N/A'}
Confidence: ${response.confidence || 'N/A'}
Timestamp: ${response.timestamp || new Date().toLocaleString()}
    `.trim();
    
    Alert.alert(
      '📋 Detailed Results',
      details,
      [{ text: 'Close', style: 'cancel' }]
    );
  };

  // Format progress percentage
  const formatProgress = (progress) => {
    return Math.round(progress * 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          {/* <Icon name="water-damage" size={32} color="#2A9D8F" /> */}
          <Text style={styles.headerTitle}>Water Theft Detection</Text>
          <Text style={styles.headerSubtitle}>Allocate monitoring time slots</Text>
        </View>

        {/* Task Details Card */}
        {/* <View style={styles.card}>
          <Text style={styles.cardTitle}>
            <Icon name="info" size={20} color="#333" /> Task Details
          </Text>
          
          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Icon name="person" size={18} color="#4A90E2" />
              <Text style={styles.detailText}>Farmer: {farmerData.farmerName}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Icon name="fence" size={18} color="#4A90E2" />
              <Text style={styles.detailText}>Geofence: {farmerData.geofenceName}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Icon name="calendar-today" size={18} color="#4A90E2" />
              <Text style={styles.detailText}>Scheduled Day: {farmerData.scheduleDay}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Icon name="schedule" size={18} color="#4A90E2" />
              <Text style={styles.detailText}>Scheduled Time: {farmerData.scheduleStartTime} - {farmerData.scheduleEndTime}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Icon name="task-alt" size={18} color="#4A90E2" />
              <Text style={styles.detailText}>Task Type: Water Theft Detection</Text>
            </View>
          </View>
        </View> */}

        {/* Video Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            <Icon name="videocam" size={20} color="#333" /> Upload Video
          </Text>
          <TouchableOpacity style={styles.uploadButton} onPress={pickVideo}>
            <Icon name="cloud-upload" size={24} color="#fff" />
            <Text style={styles.uploadButtonText}>Pick Video File</Text>
          </TouchableOpacity>
          
          {videoUri && (
            <View style={styles.videoContainer}>
              <Video 
                source={{ uri: videoUri }} 
                style={styles.video} 
                controls 
                resizeMode="contain" 
              />
              <View style={styles.videoInfo}>
                <Icon name="play-circle-filled" size={20} color="#2A9D8F" />
                <Text style={styles.videoInfoText}>
                  {videoFileName} • {formatTime12Hour(startTime)} - {formatTime12Hour(endTime)}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Processing Button Section */}
        <View style={styles.card}>
          {/* <Text style={styles.cardTitle}>
            <Icon name="settings" size={20} color="#333" /> Video Analysis
          </Text>
           */}
          {/* <Text style={styles.processingDescription}>
            Analyze the uploaded video for water theft detection during the allocated time slot.
          </Text> */}
          
          <TouchableOpacity 
            style={[
              styles.processingButton,
              (!videoUri || isProcessing) && styles.disabledButton,
            ]} 
            onPress={handleProcessing}
            disabled={!videoUri || isProcessing}
          >
            {isProcessing ? (
              <View style={styles.processingContent}>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={styles.processingButtonText}>
                  Processing... {formatProgress(processingProgress)}%
                </Text>
              </View>
            ) : (
              <View style={styles.processingContent}>
                <Icon name="play-arrow" size={24} color="#fff" />
                <Text style={styles.processingButtonText}>Start Water Theft Detection</Text>
              </View>
            )}
          </TouchableOpacity>
          
          {/* Progress Bar */}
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
                Uploading and analyzing video... {formatProgress(processingProgress)}%
              </Text>
            </View>
          )}
          
          {/* Processing Status */}
          {isProcessing && (
            <View style={styles.processingStatus}>
              <ActivityIndicator size="small" color="#2A9D8F" />
              <Text style={styles.processingStatusText}>
                Analyzing video for {farmerData.farmerName}'s {farmerData.geofenceName}
              </Text>
            </View>
          )}
        </View>

        {/* Time Allocation Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            <Icon name="schedule" size={20} color="#333" /> Time Slot Allocation
          </Text>
          
          <View style={styles.currentAllocation}>
            {/* <View style={styles.allocationItem}>
              <Icon name="person" size={18} color="#666" />
              <Text style={styles.allocationText}>Farmer: {farmerData.farmerName}</Text>
            </View>
            
            <View style={styles.allocationItem}>
              <Icon name="fence" size={18} color="#666" />
              <Text style={styles.allocationText}>Geofence: {farmerData.geofenceName}</Text>
            </View>
             */}
            <View style={styles.allocationItem}>
              <Icon name="calendar-today" size={18} color="#666" />
              <Text style={styles.allocationText}>Day: {selectedDay}</Text>
            </View>
            <View style={styles.allocationItem}>
              <Icon name="play-arrow" size={18} color="#666" />
              <Text style={styles.allocationText}>Start: {formatTime12Hour(startTime)}</Text>
            </View>
            <View style={styles.allocationItem}>
              <Icon name="stop" size={18} color="#666" />
              <Text style={styles.allocationText}>End: {formatTime12Hour(endTime)}</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.allocateButton} 
            onPress={() => setModalVisible(true)}
          >
            <Icon name="edit" size={22} color="#fff" />
            <Text style={styles.allocateButtonText}>Adjust Time Slot</Text>
          </TouchableOpacity>
        </View>

        {/* Allocation Modal */}
        <Modal visible={isModalVisible} transparent animationType="slide">
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Icon name="schedule" size={28} color="#2A9D8F" />
                <Text style={styles.modalTitle}>Adjust Time Slot</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Icon name="close" size={28} color="#666" />
                </TouchableOpacity>
              </View>

              {/* Current Selection Info */}
              {/* <View style={styles.selectionDisplay}>
                <View style={styles.selectionDisplayItem}>
                  <Icon name="person" size={16} color="#2A9D8F" />
                  <Text style={styles.selectionDisplayText}>
                    Farmer: {farmerData.farmerName}
                  </Text>
                </View>
                <View style={styles.selectionDisplayItem}>
                  <Icon name="fence" size={16} color="#2A9D8F" />
                  <Text style={styles.selectionDisplayText}>
                    Geofence: {farmerData.geofenceName}
                  </Text>
                </View>
              </View> */}

              {/* Day Selection */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>
                  <Icon name="calendar-today" size={18} color="#333" /> Select Day
                </Text>
                <View style={styles.dropdownContainer}>
                  <RNPickerSelect
                    onValueChange={(value) => setSelectedDay(value)}
                    items={daysOfWeek}
                    value={selectedDay}
                    style={pickerSelectStyles}
                    Icon={() => <Icon name="arrow-drop-down" size={24} color="#666" />}
                  />
                </View>
              </View>

              {/* Time Selection */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>
                  <Icon name="access-time" size={18} color="#333" /> Set Time Range
                </Text>
                
                <View style={styles.timeRow}>
                  <View style={styles.timeColumn}>
                    <Text style={styles.timeLabel}>Start Time</Text>
                    <TouchableOpacity 
                      style={styles.timePickerButton}
                      onPress={() => setEditing('start')}
                    >
                      <Icon name="schedule" size={20} color="#2A9D8F" />
                      <Text style={styles.timeDisplay}>{formatTime12Hour(startTime)}</Text>
                      <Icon name="edit" size={18} color="#666" />
                    </TouchableOpacity>
                  </View>
                  
                  <Icon name="arrow-forward" size={24} color="#666" style={styles.timeArrow} />
                  
                  <View style={styles.timeColumn}>
                    <Text style={styles.timeLabel}>End Time</Text>
                    <TouchableOpacity 
                      style={styles.timePickerButton}
                      onPress={() => setEditing('end')}
                    >
                      <Icon name="schedule" size={20} color="#E76F51" />
                      <Text style={styles.timeDisplay}>{formatTime12Hour(endTime)}</Text>
                      <Icon name="edit" size={18} color="#666" />
                    </TouchableOpacity>
                  </View>
                </View>
                
                <Text style={styles.timeHint}>Tap to edit time</Text>
              </View>

              {/* Duration Display */}
              <View style={styles.durationContainer}>
                <Text style={styles.durationLabel}>Duration:</Text>
                <Text style={styles.durationValue}>
                  {Math.floor((endTime.hour * 60 + endTime.minute - startTime.hour * 60 - startTime.minute) / 60)}h 
                  {(endTime.hour * 60 + endTime.minute - startTime.hour * 60 - startTime.minute) % 60}m
                </Text>
              </View>

              {/* Modal Buttons */}
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={confirmAllocation}
                >
                  <Icon name="check" size={20} color="#fff" />
                  <Text style={styles.confirmButtonText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Time Picker Modal (simplified) */}
        <Modal visible={editing !== null} transparent animationType="slide">
          <View style={styles.modalBackground}>
            <View style={styles.timePickerModal}>
              <View style={styles.timePickerHeader}>
                <Text style={styles.timePickerTitle}>
                  {editing === 'start' ? 'Select Start Time' : 'Select End Time'}
                </Text>
              </View>
              
              <View style={styles.timePickerBody}>
                <View style={styles.timeColumnPicker}>
                  <Text style={styles.timeColumnLabel}>Hour</Text>
                  <ScrollView style={styles.timeScroll} showsVerticalScrollIndicator={false}>
                    {Array.from({ length: 24 }, (_, i) => (
                      <TouchableOpacity
                        key={`hour-${i}`}
                        style={[
                          styles.timeOption,
                          (editing === 'start' ? startTime.hour : endTime.hour) === i && styles.timeOptionSelected
                        ]}
                        onPress={() => editing === 'start' 
                          ? setStartTime({...startTime, hour: i})
                          : setEndTime({...endTime, hour: i})
                        }
                      >
                        <Text style={[
                          styles.timeOptionText,
                          (editing === 'start' ? startTime.hour : endTime.hour) === i && styles.timeOptionTextSelected
                        ]}>
                          {i.toString().padStart(2, '0')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                
                <Text style={styles.timeSeparator}>:</Text>
                
                <View style={styles.timeColumnPicker}>
                  <Text style={styles.timeColumnLabel}>Minute</Text>
                  <ScrollView style={styles.timeScroll} showsVerticalScrollIndicator={false}>
                    {Array.from({ length: 60 }, (_, i) => (
                      <TouchableOpacity
                        key={`minute-${i}`}
                        style={[
                          styles.timeOption,
                          (editing === 'start' ? startTime.minute : endTime.minute) === i && styles.timeOptionSelected
                        ]}
                        onPress={() => editing === 'start' 
                          ? setStartTime({...startTime, minute: i})
                          : setEndTime({...endTime, minute: i})
                        }
                      >
                        <Text style={[
                          styles.timeOptionText,
                          (editing === 'start' ? startTime.minute : endTime.minute) === i && styles.timeOptionTextSelected
                        ]}>
                          {i.toString().padStart(2, '0')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
              
              <View style={styles.timePickerButtons}>
                <TouchableOpacity 
                  style={styles.timePickerCancelButton}
                  onPress={() => setEditing(null)}
                >
                  <Text style={styles.timePickerCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.timePickerConfirmButton}
                  onPress={() => setEditing(null)}
                >
                  <Icon name="check" size={20} color="#fff" />
                  <Text style={styles.timePickerConfirmText}>Set Time</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  content: { padding: 20, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#264653', marginTop: 10 },
  headerSubtitle: { fontSize: 14, color: '#666', marginTop: 5 },
  
  // Card styles
  card: { 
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
  cardTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#333', 
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  // Details container
  detailsContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginLeft: 10,
    flex: 1,
  },
  
  // Upload section
  uploadButton: {
    backgroundColor: '#2A9D8F',
    borderRadius: 10,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  uploadButtonText: { color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 10 },
  videoContainer: { marginTop: 15 },
  video: { width: '100%', height: 200, borderRadius: 8 },
  videoInfo: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 8,
    paddingHorizontal: 5,
  },
  videoInfoText: { color: '#2A9D8F', fontSize: 14, flex: 1, marginLeft: 8 },
  
  // Processing section
  processingDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  processingButton: {
    backgroundColor: '#4A90E2',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
    opacity: 0.7,
  },
  processingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  processingButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 10,
  },
  
  // Progress bar
  progressContainer: {
    marginTop: 15,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4A90E2',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  
  processingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    padding: 12,
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4A90E2',
  },
  processingStatusText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    marginLeft: 10,
  },
  
  // Current allocation
  currentAllocation: { 
    backgroundColor: '#f8f9fa', 
    borderRadius: 8, 
    padding: 15, 
    marginBottom: 20,
  },
  allocationItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 8,
  },
  allocationText: { fontSize: 16, color: '#444', marginLeft: 10 },
  
  allocateButton: {
    backgroundColor: '#E76F51',
    borderRadius: 10,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  allocateButtonText: { color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 10 },
  
  // Modal styles
  modalBackground: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: 'rgba(0,0,0,0.5)' 
  },
  modalContainer: { 
    width: '90%', 
    backgroundColor: '#fff', 
    borderRadius: 16, 
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#264653', flex: 1, textAlign: 'center' },
  
  selectionDisplay: {
    backgroundColor: '#F0F8FF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },
  selectionDisplayItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  selectionDisplayText: {
    fontSize: 14,
    color: '#2A5CA0',
    fontWeight: '500',
    marginLeft: 8,
  },
  
  modalSection: { marginBottom: 25 },
  modalSectionTitle: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#333', 
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  dropdownContainer: { 
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    backgroundColor: '#f8f9fa',
  },
  
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  timeColumn: { flex: 1 },
  timeLabel: { fontSize: 14, color: '#666', marginBottom: 8 },
  timePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
  },
  timeDisplay: { fontSize: 18, fontWeight: '500', color: '#333' },
  timeArrow: { marginHorizontal: 15 },
  timeHint: { fontSize: 12, color: '#888', marginTop: 8, textAlign: 'center' },
  
  durationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e9f5f3',
    borderRadius: 10,
    padding: 15,
    marginVertical: 15,
  },
  durationLabel: { fontSize: 16, color: '#264653', fontWeight: '500', marginRight: 10 },
  durationValue: { fontSize: 20, color: '#2A9D8F', fontWeight: 'bold' },
  
  modalButtons: { flexDirection: 'row', marginTop: 10 },
  modalButton: { 
    flex: 1, 
    padding: 16, 
    borderRadius: 10, 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  cancelButton: { backgroundColor: '#f0f0f0' },
  cancelButtonText: { color: '#666', fontSize: 16, fontWeight: '600' },
  confirmButton: { backgroundColor: '#2A9D8F' },
  confirmButtonText: { color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 8 },
  
  // Time Picker Modal
  timePickerModal: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  timePickerHeader: { alignItems: 'center', marginBottom: 20 },
  timePickerTitle: { fontSize: 18, fontWeight: 'bold', color: '#264653' },
  
  timePickerBody: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    height: 250,
  },
  timeColumnPicker: { flex: 1, alignItems: 'center' },
  timeColumnLabel: { fontSize: 14, color: '#666', marginBottom: 10 },
  timeScroll: { width: '100%' },
  timeSeparator: { fontSize: 24, color: '#333', marginHorizontal: 10, marginTop: 40 },
  
  timeOption: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeOptionSelected: {
    backgroundColor: '#2A9D8F',
    borderRadius: 8,
    marginHorizontal: 10,
  },
  timeOptionText: { fontSize: 18, color: '#333' },
  timeOptionTextSelected: { color: '#fff', fontWeight: 'bold' },
  
  timePickerButtons: { flexDirection: 'row', marginTop: 20 },
  timePickerCancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    marginRight: 10,
  },
  timePickerCancelText: { color: '#666', fontSize: 16, fontWeight: '600' },
  timePickerConfirmButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#2A9D8F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  timePickerConfirmText: { color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 8 },
});

const pickerSelectStyles = StyleSheet.create({
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    color: '#333',
  },
  inputAndroid: {
    fontSize: 16,
    paddingVertical: 8,
    paddingHorizontal: 10,
    color: '#333',
  },
  iconContainer: {
    top: 10,
    right: 10,
  },
});

export default WaterTheft;