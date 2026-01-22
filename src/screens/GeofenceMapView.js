// GeofenceMapView.js (With Better Modal Design)
import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Text,
  ActivityIndicator,
  Modal,
  ScrollView,
  Alert,
  Platform,
  Dimensions
} from 'react-native';
import { WebView } from 'react-native-webview';
import Icon from 'react-native-vector-icons/FontAwesome';

const { width, height } = Dimensions.get('window');
const GeofenceMapView = ({ route, navigation }) => {
  const { geofence, farmer } = route.params;
  const [mapLoaded, setMapLoaded] = useState(false);
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [startTime, setStartTime] = useState('06:27 PM');
  const [endTime, setEndTime] = useState('07:27 PM');
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [isAllocating, setIsAllocating] = useState(false);
  const webViewRef = useRef(null);
  
  // STATES FOR SCHEDULE SELECTION
  const [selectedScheduleIndex, setSelectedScheduleIndex] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [showDayPicker, setShowDayPicker] = useState(false);

  // Extract points from geofence
  const points = geofence.geofencePoints || [];

  // Initialize schedules from geofence data
  useEffect(() => {
    if (geofence.schedules && geofence.schedules.length > 0) {
      const formattedSchedules = geofence.schedules.map((sched, index) => ({
        id: String(index + 1),
        day: sched.day,
        startTime: convertTo12h(sched.startTime),
        endTime: convertTo12h(sched.endTime),
        rawStart: sched.startTime,
        rawEnd: sched.endTime
      }));
      setSchedules(formattedSchedules);
      
      if (formattedSchedules.length > 0) {
        setSelectedScheduleIndex(0);
      }
    } else {
      setSchedules([]);
      setSelectedScheduleIndex(null);
    }
  }, [geofence]);

  // Convert 24-hour to 12-hour (AM/PM) format
  const convertTo12h = (time24h) => {
    if (!time24h) return time24h;
    
    // Check if already in 12-hour format
    if (time24h.toLowerCase().includes('am') || time24h.toLowerCase().includes('pm')) {
      return time24h;
    }
    
    // Parse 24-hour format
    const [hours, minutes] = time24h.split(':');
    const hour = parseInt(hours);
    const minute = minutes || '00';
    
    if (hour === 0) {
      return `12:${minute} AM`;
    } else if (hour === 12) {
      return `12:${minute} PM`;
    } else if (hour > 12) {
      return `${hour - 12}:${minute} PM`;
    } else {
      return `${hour}:${minute} AM`;
    }
  };

  // Convert 12-hour to 24-hour format for backend
  const convertTo24h = (time12h) => {
    if (!time12h) return time12h;
    
    // Check if already in 24-hour format
    if (time12h.includes(':') && !time12h.toLowerCase().includes('am') && !time12h.toLowerCase().includes('pm')) {
      return time12h;
    }
    
    const time = time12h.toLowerCase();
    const [timePart, modifier] = time.split(/(am|pm)/);
    if (!timePart || !modifier) return time12h;
    
    let [hours, minutes] = timePart.split(':');
    hours = parseInt(hours);
    
    if (hours === 12) {
      hours = 0;
    }
    
    if (modifier === 'pm') {
      hours = hours + 12;
    }
    
    return `${hours.toString().padStart(2, '0')}:${(minutes || '00').padStart(2, '0')}`;
  };

  // Check if schedule is assigned
  const isScheduleAssigned = schedules.length > 0;

  // Handle schedule selection
  const handleScheduleSelect = (index) => {
    setSelectedScheduleIndex(index);
  };

  // Handle Perform Task button press
  const handlePerformTask = () => {
    if (selectedScheduleIndex === null) {
      Alert.alert('Error', 'Please select a schedule first');
      return;
    }
    
    const selectedSchedule = schedules[selectedScheduleIndex];
    
    navigation.navigate('Tasks', {
      geofence: geofence,
      farmer: farmer,
      selectedSchedule: selectedSchedule,
      schedules: schedules,
      selectedScheduleIndex: selectedScheduleIndex,
      convertTo24h: convertTo24h
    });
  };

  // Days array for dropdown
  const days = [
    'Monday', 'Tuesday', 'Wednesday', 
    'Thursday', 'Friday', 'Saturday', 'Sunday'
  ];

  // AM/PM Time Picker Variables
  const hours12 = Array.from({ length: 12 }, (_, i) => 
    (i + 1).toString().padStart(2, '0')
  );
  
  const minutes = Array.from({ length: 60 }, (_, i) => 
    i.toString().padStart(2, '0')
  );
  
  const amPmOptions = ['AM', 'PM'];

  // Initialize time states for AM/PM picker
  const [startHour12, setStartHour12] = useState('06');
  const [startMinute, setStartMinute] = useState('27');
  const [startAmPm, setStartAmPm] = useState('PM');
  
  const [endHour12, setEndHour12] = useState('07');
  const [endMinute, setEndMinute] = useState('27');
  const [endAmPm, setEndAmPm] = useState('PM');

  // Handle Start Time Selection (AM/PM)
  const handleStartTimeSet = () => {
    const time = `${startHour12}:${startMinute} ${startAmPm}`;
    setStartTime(time);
    setShowStartTimePicker(false);
  };

  // Handle End Time Selection (AM/PM)
  const handleEndTimeSet = () => {
    const time = `${endHour12}:${endMinute} ${endAmPm}`;
    setEndTime(time);
    setShowEndTimePicker(false);
  };

  // API Call: Save Schedule
  const saveScheduleAPI = async (scheduleData) => {
    try {
      console.log('🚀 Saving schedule to backend:', scheduleData);
      
      const API_URL = 'http://10.31.65.101:5000/insertSchedule';
      
      // Format data as per your backend (send in 24-hour format)
      const payload = {
        startTime: convertTo24h(scheduleData.startTime),
        endTime: convertTo24h(scheduleData.endTime),
        day: scheduleData.day.toLowerCase(),
        geofence_id: scheduleData.geofence_id
      };

      console.log('📦 Payload for API:', payload);
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      console.log('📊 Response Status:', response.status);
      
      const responseText = await response.text();
      console.log('📨 Raw Response:', responseText.substring(0, 200));

      // Check if response is HTML error page
      if (responseText.includes('<!DOCTYPE') || responseText.includes('<html')) {
        throw new Error('Server error - Check if backend is running properly');
      }

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        console.log('❌ JSON Parse Failed - Response:', responseText);
        throw new Error('Invalid JSON response from server');
      }
      
      if (response.ok) {
        return { success: true, data: result };
      } else {
        throw new Error(result.message || 'Failed to save schedule');
      }
      
    } catch (error) {
      console.log('❌ Save Schedule Error:', error.message);
      throw new Error(`Failed to save schedule: ${error.message}`);
    }
  };

  // Handle Allocate button press
  const handleAllocate = async () => {
    if (startTime === 'Not Set Yet' || endTime === 'Not Set Yet') {
      Alert.alert('Error', 'Please set both start and end times');
      return;
    }

    // Validate time format (AM/PM)
    const timeFormat = /^(0?[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/i;
    if (!timeFormat.test(startTime) || !timeFormat.test(endTime)) {
      Alert.alert('Error', 'Please select valid time in HH:MM AM/PM format');
      return;
    }

    setIsAllocating(true);

    try {
      const scheduleData = {
        geofence_id: geofence.id,
        startTime: startTime,
        endTime: endTime,
        day: selectedDay.toLowerCase(),
        farmer_id: farmer.id
      };

      console.log('📍 Sending schedule data:', scheduleData);

      // Call API to save schedule
      const result = await saveScheduleAPI(scheduleData);
      
      // Add new schedule to list
      const newSchedule = {
        id: String(schedules.length + 1),
        day: selectedDay,
        startTime: startTime,
        endTime: endTime,
        rawStart: convertTo24h(startTime),
        rawEnd: convertTo24h(endTime)
      };
      
      const updatedSchedules = [...schedules, newSchedule];
      setSchedules(updatedSchedules);
      setSelectedScheduleIndex(updatedSchedules.length - 1);
      
      Alert.alert(
        'Success! 🎉',
        `Schedule allocated successfully!\n\n` +
        `Day: ${selectedDay}\n` +
        `Time: ${startTime} - ${endTime}`,
        [
          {
            text: 'OK',
            onPress: () => {
              setShowAllocateModal(false);
            }
          }
        ]
      );

    } catch (error) {
      console.log('❌ Allocation Error:', error);
      Alert.alert(
        'API Error',
        `${error.message}\n\n` +
        `Please ensure:\n` +
        `• Backend server is running\n` +
        `• URL: http://10.146.18.101:5000\n` +
        `• APIs are accessible`
      );
    } finally {
      setIsAllocating(false);
    }
  };

  // Generate HTML for map with polygon
// Generate HTML for map with polygon - SATELLITE VERSION
const mapHtml = `
<!DOCTYPE html>
<html>
<head>
    <title>Geofence Map</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css" />
    <style>
        body { margin: 0; padding: 0; }
        #map { height: 100vh; width: 100%; }
        
        /* Custom marker styles */
        .geofence-point-marker {
            background-color: #FF0000;
            color: white;
            border: 2px solid white;
            border-radius: 50%;
            width: 22px;
            height: 22px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 12px;
            box-shadow: 0 0 8px rgba(0,0,0,0.5);
        }
        
        .area-info-control {
            background: white;
            padding: 10px;
            border-radius: 5px;
            box-shadow: 0 0 10px rgba(0,0,0,0.3);
            font-size: 12px;
            min-width: 150px;
        }
    </style>
</head>
<body>
    <div id="map"></div>
    
    <script src="https://unpkg.com/leaflet@1.7.1/dist/leaflet.js"></script>
    <script>
        // Initialize map
        var map = L.map('map').setView([${points[0]?.lat || 31.63128133854717}, ${points[0]?.lng || 71.1607804838128}], 13);
        
        // Add ESRI WORLD IMAGERY (SATELLITE VIEW)
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
            maxZoom: 18
        }).addTo(map);
        
        // Optional: Add OpenStreetMap as an alternative layer
        var streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 15
        });
        
        // Add layer control for switching between satellite and street view
        var baseLayers = {
            "Satellite View": L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Esri World Imagery',
                maxZoom: 15
            }),
            "Street Map": streetLayer
        };
        
        // Add the layer control to map
        L.control.layers(baseLayers).addTo(map);
        
        // Draw polygon from points
        var latlngs = ${JSON.stringify(points.map(p => [p.lat, p.lng]))};
        
        if (latlngs.length > 0) {
            // Add polygon with better styling
            var polygon = L.polygon(latlngs, {
                color: '#FF0000',
                fillColor: '#FF0000',
                fillOpacity: 0.3,
                weight: 3,
                opacity: 0.8
            }).addTo(map);
            
            // Fit bounds to polygon with padding
            map.fitBounds(polygon.getBounds(), {
                padding: [50, 50]
            });
            
            // Add markers for each point with custom styling
            latlngs.forEach(function(latlng, index) {
                // Create custom marker with number
                var customIcon = L.divIcon({
                    className: 'geofence-point-marker',
                    html: '<div style="background-color: #FF0000; color: white; border: 2px solid white; border-radius: 50%; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px; box-shadow: 0 0 8px rgba(0,0,0,0.5);">' + (index + 1) + '</div>',
                    iconSize: [22, 22],
                    iconAnchor: [11, 11]
                });
                
                L.marker(latlng, {icon: customIcon})
                    .addTo(map)
                    .bindPopup(
                        '<div style="font-weight: bold; color: #FF0000;">Point ' + (index + 1) + '</div>' +
                        '<div>Latitude: ' + latlng[0].toFixed(6) + '</div>' +
                        '<div>Longitude: ' + latlng[1].toFixed(6) + '</div>'
                    );
            });
            
            // Calculate area if GeometryUtil is available
            if (L.GeometryUtil && L.GeometryUtil.geodesicArea) {
                var area = L.GeometryUtil.geodesicArea(latlngs);
                var areaInAcres = area * 0.000247105;
                var areaInHectares = area * 0.0001;
                
                // Create a custom control for area information
                var areaControl = L.control({position: 'topright'});
                areaControl.onAdd = function(map) {
                    var div = L.DomUtil.create('div', 'area-info-control');
                    div.innerHTML = 
                        '<div style="font-weight: bold; color: #FF0000; margin-bottom: 5px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">📏 Geofence Area</div>' +
                        '<div><strong>Points:</strong> ' + latlngs.length + '</div>' +
                        '<div><strong>Area:</strong> ' + areaInAcres.toFixed(2) + ' acres</div>' +
                        '<div><strong>Area:</strong> ' + areaInHectares.toFixed(2) + ' hectares</div>';
                    return div;
                };
                areaControl.addTo(map);
            }
        }
        
        // Add scale control
        L.control.scale({imperial: false, metric: true}).addTo(map);
        
        // Disable map interactions to prevent adding new points
        map.dragging.disable();
        map.touchZoom.disable();
        map.doubleClickZoom.disable();
        map.scrollWheelZoom.disable();
        map.boxZoom.disable();
        map.keyboard.disable();
        
        // Map loaded
        map.whenReady(function() {
            console.log('Geofence Map loaded successfully');
            if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'mapLoaded',
                    status: 'success',
                    pointsCount: ${points.length}
                }));
            }
        });
    </script>
</body>
</html>
`;

  // Handle messages from WebView
  const onMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'mapLoaded') {
        setMapLoaded(true);
      }
    } catch (error) {
      console.log('Error parsing message:', error);
    }
  };

  // Render Day Picker Modal
  const renderDayPickerModal = () => (
    <Modal
      visible={showDayPicker}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowDayPicker(false)}
    >
      <View style={styles.dayPickerContainer}>
        <View style={styles.dayPickerCard}>
          <Text style={styles.dayPickerTitle}>Select Day</Text>
          
          <ScrollView 
            style={styles.dayPickerList}
            showsVerticalScrollIndicator={false}
          >
            {days.map((day) => (
              <TouchableOpacity
                key={day}
                style={[
                  styles.dayOption,
                  selectedDay === day && styles.selectedDayOption
                ]}
                onPress={() => {
                  setSelectedDay(day);
                  setShowDayPicker(false);
                }}
              >
                <Text style={[
                  styles.dayOptionText,
                  selectedDay === day && styles.selectedDayOptionText
                ]}>
                  {day}
                </Text>
                {selectedDay === day && (
                  <Icon name="check" size={20} color="#fff" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <TouchableOpacity 
            style={styles.dayPickerCancel}
            onPress={() => setShowDayPicker(false)}
          >
            <Text style={styles.dayPickerCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      {/* MAP VIEW */}
      <View style={styles.mapContainer}>
        <WebView
          ref={webViewRef}
          source={{ html: mapHtml }}
          style={styles.webview}
          onMessage={onMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2196F3" />
              <Text style={styles.loadingText}>Loading Map...</Text>
            </View>
          )}
        />
        
        {/* Loading Overlay */}
        {!mapLoaded && (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.overlayText}>Loading Geofence Area...</Text>
          </View>
        )}
      </View>

      {/* BOTTOM OVERLAY SECTION */}
      <View style={styles.bottomOverlay}>
        {/* SCHEDULE SELECTOR */}
        {isScheduleAssigned ? (
          <View style={styles.scheduleSelectorContainer}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.scheduleScrollView}
              contentContainerStyle={styles.scheduleScrollContent}
            >
              {schedules.map((schedule, index) => (
                <TouchableOpacity
                  key={schedule.id}
                  style={[
                    styles.scheduleChip,
                    selectedScheduleIndex === index && styles.selectedScheduleChip
                  ]}
                  onPress={() => handleScheduleSelect(index)}
                >
                  
                  <Text style={[
                    styles.scheduleChipText,
                    selectedScheduleIndex === index && styles.selectedScheduleChipText
                  ]}>
                    {schedule.day} | {schedule.startTime}-{schedule.endTime}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ) : (
          <View style={styles.noScheduleContainer}>
            
            <Text style={styles.noScheduleText}>No schedule assigned</Text>
          </View>
        )}

        {/* ACTION BUTTONS */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity 
            style={styles.allocateButton}
            onPress={() => setShowAllocateModal(true)}
          >
           
            <Text style={styles.allocateButtonText}>Allocate Date</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.performTaskButton,
              selectedScheduleIndex === null && styles.disabledButton
            ]}
            onPress={handlePerformTask}
            disabled={selectedScheduleIndex === null}
          >
            
            <Text style={styles.performTaskButtonText}>Perform Task</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* MAIN ALLOCATE MODAL - BEAUTIFUL DESIGN */}
      <Modal
        visible={showAllocateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAllocateModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalCard}>
            
            {/* Modal Header */}
            <View style={styles.modalHeader}>
     
              <Text style={styles.modalTitle}>Allocate Time Slot</Text>
              <TouchableOpacity 
                style={styles.modalCloseButton}
                onPress={() => setShowAllocateModal(false)}
              >
                
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.modalContent}
              showsVerticalScrollIndicator={false}
            >

              {/* Day Selection */}
              <View style={styles.formSection}>
                
                <TouchableOpacity 
                  style={styles.daySelector}
                  onPress={() => setShowDayPicker(true)}
                >
                  <Text style={styles.daySelectorText}>{selectedDay}</Text>
                  <Icon name="chevron-down" size={18} color="#666" />
                </TouchableOpacity>
              </View>

              {/* Time Selection */}
              <View style={styles.formSection}>
              
                
                {/* Start Time */}
                <View style={styles.timeCard}>
                  <View style={styles.timeCardHeader}>
                    
                    <Text style={styles.timeCardTitle}>Start Time</Text>
                  </View>
                  <View style={styles.timeCardBody}>
                    <Text style={styles.timeDisplay}>{startTime}</Text>
                    <TouchableOpacity
                      style={styles.timeEditBtn}
                      onPress={() => setShowStartTimePicker(true)}
                    >
                      <Icon name="pencil" size={16} color="#2196F3" />
                      <Text style={styles.timeEditBtnText}>Edit</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* End Time */}
                <View style={styles.timeCard}>
                  <View style={styles.timeCardHeader}>
                    
                    <Text style={styles.timeCardTitle}>End Time</Text>
                  </View>
                  <View style={styles.timeCardBody}>
                    <Text style={styles.timeDisplay}>{endTime}</Text>
                    <TouchableOpacity
                      style={styles.timeEditBtn}
                      onPress={() => setShowEndTimePicker(true)}
                    >
                      <Icon name="pencil" size={16} color="#2196F3" />
                      <Text style={styles.timeEditBtnText}>Edit</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>


              {/* Action Buttons */}
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.cancelButton}
                  onPress={() => setShowAllocateModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[
                    styles.confirmButton,
                    isAllocating && styles.disabledButton
                  ]}
                  onPress={handleAllocate}
                  disabled={isAllocating}
                >
                  {isAllocating ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      
                      <Text style={styles.confirmButtonText}>Confirm Allocation</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* DAY PICKER MODAL */}
      {renderDayPickerModal()}

      {/* TIME PICKER MODALS - Clean Design */}
      <Modal
        visible={showStartTimePicker}
        transparent={true}
        animationType="fade"
      >
        <TimePickerModal
          title="Select Start Time"
          hour={startHour12}
          minute={startMinute}
          amPm={startAmPm}
          onHourChange={setStartHour12}
          onMinuteChange={setStartMinute}
          onAmPmChange={setStartAmPm}
          onConfirm={handleStartTimeSet}
          onCancel={() => setShowStartTimePicker(false)}
        />
      </Modal>

      <Modal
        visible={showEndTimePicker}
        transparent={true}
        animationType="fade"
      >
        <TimePickerModal
          title="Select End Time"
          hour={endHour12}
          minute={endMinute}
          amPm={endAmPm}
          onHourChange={setEndHour12}
          onMinuteChange={setEndMinute}
          onAmPmChange={setEndAmPm}
          onConfirm={handleEndTimeSet}
          onCancel={() => setShowEndTimePicker(false)}
        />
      </Modal>
    </View>
  );
};

// Time Picker Modal Component
const TimePickerModal = ({ 
  title, 
  hour, 
  minute, 
  amPm, 
  onHourChange, 
  onMinuteChange, 
  onAmPmChange,
  onConfirm,
  onCancel 
}) => {
  const hours12 = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));
  const amPmOptions = ['AM', 'PM'];

  return (
    <View style={styles.timePickerContainer}>
      <View style={styles.timePickerCard}>
        {/* Header */}
        <View style={styles.timePickerHeader}>
          <Text style={styles.timePickerTitle}>{title}</Text>
          <TouchableOpacity onPress={onCancel}>
            <Icon name="times" size={22} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Current Selection */}
        <View style={styles.currentTimeDisplay}>
          <Text style={styles.currentTimeText}>
            {hour}:{minute} {amPm}
          </Text>
        </View>

        {/* Pickers */}
        <View style={styles.pickersContainer}>
          {/* Hour Picker */}
          <View style={styles.pickerWrapper}>
            <Text style={styles.pickerLabel}>Hour</Text>
            <ScrollView style={styles.pickerList}>
              {hours12.map((h) => (
                <TouchableOpacity
                  key={h}
                  style={[
                    styles.pickerItem,
                    hour === h && styles.selectedPickerItem
                  ]}
                  onPress={() => onHourChange(h)}
                >
                  <Text style={[
                    styles.pickerItemText,
                    hour === h && styles.selectedPickerItemText
                  ]}>
                    {h}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Minute Picker */}
          <View style={styles.pickerWrapper}>
            <Text style={styles.pickerLabel}>Minute</Text>
            <ScrollView style={styles.pickerList}>
              {minutes.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[
                    styles.pickerItem,
                    minute === m && styles.selectedPickerItem
                  ]}
                  onPress={() => onMinuteChange(m)}
                >
                  <Text style={[
                    styles.pickerItemText,
                    minute === m && styles.selectedPickerItemText
                  ]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* AM/PM Picker */}
          <View style={styles.pickerWrapper}>
            <Text style={styles.pickerLabel}>AM/PM</Text>
            <ScrollView style={styles.pickerList}>
              {amPmOptions.map((ap) => (
                <TouchableOpacity
                  key={ap}
                  style={[
                    styles.pickerItem,
                    amPm === ap && styles.selectedPickerItem
                  ]}
                  onPress={() => onAmPmChange(ap)}
                >
                  <Text style={[
                    styles.pickerItemText,
                    amPm === ap && styles.selectedPickerItemText
                  ]}>
                    {ap}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.timePickerActions}>
          <TouchableOpacity style={styles.timePickerCancelBtn} onPress={onCancel}>
            <Text style={styles.timePickerCancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.timePickerConfirmBtn} onPress={onConfirm}>
            <Text style={styles.timePickerConfirmText}>Set Time</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  mapContainer: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  overlayText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  // Bottom Overlay
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  scheduleSelectorContainer: {
    marginBottom: 20,
  },
  scheduleScrollView: {
    maxHeight: 50,
  },
  scheduleScrollContent: {
    paddingVertical: 5,
  },
  scheduleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedScheduleChip: {
    backgroundColor: '#2196F3',
    borderColor: '#1976D2',
  },
  scheduleIcon: {
    marginRight: 8,
  },
  scheduleChipText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  selectedScheduleChipText: {
    color: '#FFF',
    fontWeight: '600',
  },
  noScheduleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    marginBottom: 10,
  },
  noScheduleText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 8,
    fontStyle: 'italic',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  allocateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  allocateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginLeft: 8,
  },
  performTaskButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  disabledButton: {
    backgroundColor: '#BDBDBD',
    shadowOpacity: 0,
  },
  performTaskButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginLeft: 8,
  },
  // Main Modal
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    maxHeight: height * 0.85,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  modalTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCloseButton: {
    padding: 5,
  },
  modalContent: {
    padding: 20,
  },
  geofenceInfo: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  geofenceInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  geofenceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 10,
  },
  farmerName: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
  },
  formSection: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  daySelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
  },
  daySelectorText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  timeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 15,
    overflow: 'hidden',
  },
  timeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  timeCardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginLeft: 10,
  },
  timeCardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  timeDisplay: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  timeEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  timeEditBtnText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
    marginLeft: 6,
  },
  summaryCard: {
    backgroundColor: '#F0F7FF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
    marginRight: 8,
    width: 80,
  },
  summaryValue: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
  // Day Picker Modal
  dayPickerContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  dayPickerCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    maxHeight: height * 0.6,
  },
  dayPickerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dayPickerList: {
    maxHeight: height * 0.4,
  },
  dayOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  selectedDayOption: {
    backgroundColor: '#2196F3',
  },
  dayOptionText: {
    fontSize: 17,
    color: '#333',
  },
  selectedDayOptionText: {
    color: '#fff',
    fontWeight: '600',
  },
  dayPickerCancel: {
    paddingVertical: 16,
    backgroundColor: '#f5f5f5',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    alignItems: 'center',
  },
  dayPickerCancelText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  // Time Picker Modal
  timePickerContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  timePickerCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    maxHeight: height * 0.7,
  },
  timePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  timePickerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  currentTimeDisplay: {
    alignItems: 'center',
    paddingVertical: 15,
    backgroundColor: '#F5F7FA',
  },
  currentTimeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  pickersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingTop: 20,
  },
  pickerWrapper: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 10,
  },
  pickerList: {
    maxHeight: 180,
    width: '100%',
  },
  pickerItem: {
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  selectedPickerItem: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  pickerItemText: {
    fontSize: 16,
    color: '#333',
  },
  selectedPickerItemText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  timePickerActions: {
    flexDirection: 'row',
    padding: 20,
    paddingTop: 30,
    gap: 12,
  },
  timePickerCancelBtn: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  timePickerCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  timePickerConfirmBtn: {
    flex: 1,
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  timePickerConfirmText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});

export default GeofenceMapView;