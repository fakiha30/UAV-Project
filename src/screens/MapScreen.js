import React, { useState, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Text, 
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  StatusBar
} from 'react-native';
import { WebView } from 'react-native-webview';
import { GeofenceService, generateUUID } from '../api/GeofenceService';

const MapScreen = ({ route, navigation }) => {
  const { farmer } = route.params;
  const [selectedPoints, setSelectedPoints] = useState([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [geofenceName, setGeofenceName] = useState('');
  const [showNameModal, setShowNameModal] = useState(false);
  const webViewRef = useRef(null);
  const [isSaving, setIsSaving] = useState(false);


const mapHtml = `
<!DOCTYPE html>
<html>
<head>
    <title>OpenStreetMap</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <style>
        * { margin: 0; padding: 0; }
        body { overflow: hidden; }
        #map { 
            height: 100vh; 
            width: 100vw;
            cursor: crosshair;
        }
        .point-marker {
            background-color: #ff0000;
            border: 3px solid white;
            border-radius: 50%;
            width: 20px;
            height: 20px;
            box-shadow: 0 0 10px rgba(0,0,0,0.5);
        }
        .point-number {
            color: white;
            font-size: 10px;
            font-weight: bold;
            text-align: center;
            line-height: 20px;
        }
    </style>
</head>
<body>
    <div id="map"></div>
    
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script>
        // YOUR SPECIFIED COORDINATES
        var initialLat = 31.63128133854717;
        var initialLng = 71.1607804838128;
        
        // Initialize map with your coordinates
        var map = L.map('map').setView([initialLat, initialLng], 18);
        
        // OPTION 1: ESRI World Imagery (Satellite)
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
            maxZoom: 50
        }).addTo(map);
        
        // OPTION 2: Google Satellite (requires API key)
        // L.tileLayer('http://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
        //     maxZoom: 30,
        //     subdomains: ['mt0','mt1','mt2','mt3']
        // }).addTo(map);
        
        var points = [];
        var markers = [];
        var polygon = null;
        var polyline = null;
        var pointNumber = 1;
        
        // Click event to add points
        map.on('click', function(e) {
            console.log('Map clicked at:', e.latlng);
            
            // Create custom red marker with number
            var customIcon = L.divIcon({
                className: 'point-marker',
                html: '<div class="point-number">' + pointNumber + '</div>',
                iconSize: [20, 20],
                iconAnchor: [10, 10]
            });
            
            // Add marker with custom icon
            var marker = L.marker(e.latlng, {icon: customIcon}).addTo(map);
            markers.push(marker);
            
            // Add point to array
            points.push(e.latlng);
            pointNumber++;
            
            // Update points in React Native
            if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'pointAdded',
                    point: {
                        lat: e.latlng.lat,
                        lng: e.latlng.lng,
                        id: Date.now()
                    },
                    totalPoints: points.length
                }));
            }
            
            // Draw connecting lines
            drawConnectingLines();
            
            // Draw/Update polygon if we have 3 or more points
            if (points.length >= 3) {
                drawPolygon();
            }
        });
        
        // Draw connecting lines between points
        function drawConnectingLines() {
            if (points.length < 2) return;
            
            // Remove existing line
            if (polyline) {
                map.removeLayer(polyline);
            }
            
            // Create new line
            polyline = L.polyline(points, {
                color: '#ff0000',
                weight: 3,
                dashArray: '10, 5',
                opacity: 0.8
            }).addTo(map);
        }
        
        // Draw polygon
        function drawPolygon() {
            // Remove existing polygon
            if (polygon) {
                map.removeLayer(polygon);
            }
            
            // Create polygon
            polygon = L.polygon(points, {
                color: '#2196F3',
                fillColor: '#2196F3',
                fillOpacity: 0.3,
                weight: 3
            }).addTo(map);
            
            // Fit map to show polygon
            map.fitBounds(polygon.getBounds());
            
            // Send polygon created message
            if (window.ReactNativeWebView && points.length >= 3) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'polygonReady',
                    totalPoints: points.length
                }));
            }
        }
        
        // Clear all points
        window.clearPoints = function() {
            console.log('Clearing all points');
            
            // Clear points array
            points = [];
            pointNumber = 1;
            
            // Remove polygon
            if (polygon) {
                map.removeLayer(polygon);
                polygon = null;
            }
            
            // Remove polyline
            if (polyline) {
                map.removeLayer(polyline);
                polyline = null;
            }
            
            // Remove all markers
            markers.forEach(function(marker) {
                map.removeLayer(marker);
            });
            markers = [];
            
            // Reset map view to your initial coordinates
            map.setView([initialLat, initialLng], 13);
            
            // Notify React Native
            if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'pointsCleared'
                }));
            }
        };
        
        // Map loaded
        map.whenReady(function() {
            console.log('Map loaded successfully at:', initialLat, initialLng);
            if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'mapLoaded',
                    status: 'success',
                    initialCoords: {
                        lat: initialLat,
                        lng: initialLng
                    }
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
      console.log('📨 WebView Message:', data.type);
      
      if (data.type === 'pointAdded') {
        setSelectedPoints(prev => [...prev, data.point]);
      } else if (data.type === 'mapLoaded') {
        setMapLoaded(true);
      } else if (data.type === 'polygonReady') {
        console.log(`✅ Polygon ready with ${data.totalPoints} points`);
      } else if (data.type === 'pointsCleared') {
        setSelectedPoints([]);
      }
    } catch (error) {
      console.log('Error parsing message:', error);
    }
  };

  // Clear all points from map
  const clearPoints = () => {
    if (selectedPoints.length === 0) {
      Alert.alert('Info', 'No points to clear');
      return;
    }
    
    Alert.alert(
      'Clear Points',
      'Are you sure you want to clear all points?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: () => {
            if (webViewRef.current) {
              webViewRef.current.injectJavaScript('window.clearPoints();');
              setSelectedPoints([]);
            }
          }
        }
      ]
    );
  };

  // Show save modal
  const showSaveModal = () => {
    if (selectedPoints.length < 3) {
      Alert.alert('Minimum Points Required', 'Please select at least 3 points on map to create a polygon');
      return;
    }
    setShowNameModal(true);
  };

  // ✅ UPDATED: Save geofence using createGeofenceWithPoints method
  const handleSaveGeofence = async () => {
    if (!geofenceName.trim()) {
      Alert.alert('Error', 'Please enter geofence name');
      return;
    }

    setIsSaving(true);

    try {
      console.log('🎯 Starting geofence creation process...');
      
      // Use the combined method from GeofenceService
      const result = await GeofenceService.createGeofenceWithPoints(
        geofenceName.trim(),
        farmer.id || farmer.farmer_id,
        selectedPoints
      );

      if (!result.success) {
        throw new Error('Geofence creation failed');
      }

      console.log('✅ Geofence creation complete:', result.data);

      // Success
      Alert.alert(
        'Success! 🎉',
        `Geofence "${geofenceName}" created successfully!\n\n` +
        `Points: ${selectedPoints.length}\n` +
        `Farmer: ${farmer.username}\n` +
        `ID: ${result.data.geofenceId}`,
        [
          {
            text: 'OK',
            onPress: () => {
              setShowNameModal(false);
              setSelectedPoints([]);
              setGeofenceName('');
              navigation.goBack();
            }
          }
        ]
      );

    } catch (error) {
      console.log('❌ Geofence creation error:', error);
      
      // Check error type and show appropriate message
      let errorMessage = error.message;
      
      if (error.message.includes('Network error') || error.message.includes('Failed to fetch')) {
        errorMessage = 'Cannot connect to server. Please check:\n\n' +
                      '1. Backend server is running\n' +
                      '2. IP address: http://10.146.18.101:5000\n' +
                      '3. Port 5000 is accessible';
      } else if (error.message.includes('points')) {
        errorMessage = 'Geofence created but points could not be saved.\n\n' +
                      'Error: ' + error.message;
      }
      
      Alert.alert(
        'Save Failed',
        errorMessage,
        [{ text: 'OK' }]
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Manual save (alternative method)
  const handleManualSave = async () => {
    if (!geofenceName.trim()) {
      Alert.alert('Error', 'Please enter geofence name');
      return;
    }

    setIsSaving(true);

    try {
      console.log('🔄 Using manual save process...');
      
      // Step 1: Generate UUID
      const geofenceId = generateUUID();
      const formattedGeofenceId = geofenceId.toUpperCase();
      
      console.log('🆔 Generated Geofence ID:', formattedGeofenceId);
      
      // Step 2: Create geofence entry
      const geofenceData = {
        id: formattedGeofenceId,
        name: geofenceName.trim(),
        farmer_id: farmer.id || farmer.farmer_id
      };
      
      console.log('📡 Calling createGeofence API...');
      const createResponse = await GeofenceService.createGeofence(geofenceData);
      
      if (!createResponse.success) {
        throw new Error('Failed to create geofence entry');
      }
      
      console.log('✅ Geofence entry created');
      
      // Step 3: Save points
      console.log('💾 Saving points...');
      const pointsResponse = await GeofenceService.saveGeofencePoints(formattedGeofenceId, selectedPoints);
      
      if (!pointsResponse.success) {
        throw new Error('Failed to save geofence points');
      }
      
      console.log('✅ Points saved successfully');
      
      // Success
      Alert.alert(
        'Success! 🎉',
        `Geofence "${geofenceName}" saved successfully!`,
        [
          {
            text: 'OK',
            onPress: () => {
              setShowNameModal(false);
              setSelectedPoints([]);
              setGeofenceName('');
              navigation.goBack();
            }
          }
        ]
      );

    } catch (error) {
      console.log('❌ Manual save error:', error);
      Alert.alert('Save Failed', error.message || 'Could not save geofence');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#2196F3" barStyle="light-content" />
      
      {/* Map Container */}
      <View style={styles.mapContainer}>
        <WebView
          ref={webViewRef}
          source={{ html: mapHtml }}
          style={styles.webview}
          onMessage={onMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          mixedContentMode="always"
          originWhitelist={['*']}
          onLoadEnd={() => console.log('✅ WebView loaded')}
          onError={(e) => console.log('❌ WebView error:', e.nativeEvent)}
        />
        
        {/* Loading Overlay */}
        {!mapLoaded && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.loadingText}>Loading Map...</Text>
          </View>
        )}
        
        {/* Points Counter Overlay */}
        {selectedPoints.length > 0 && (
          <View style={styles.counterOverlay}>
            <View style={styles.counterBadge}>
              <Text style={styles.counterText}>
                📍 {selectedPoints.length} {selectedPoints.length === 1 ? 'Point' : 'Points'}
              </Text>
              {selectedPoints.length >= 3 && (
                <Text style={styles.polygonReadyText}>✓ Polygon Ready</Text>
              )}
            </View>
          </View>
        )}
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[
              styles.button, 
              styles.saveButton,
              selectedPoints.length < 3 && styles.buttonDisabled
            ]} 
            onPress={showSaveModal}
            disabled={selectedPoints.length < 3}
          >
            <Text style={styles.buttonText}>
              + Add Geofence
            </Text>
            <Text style={styles.buttonSubtext}>
              {selectedPoints.length >= 3 ? '✓ Ready' : `${selectedPoints.length}/3 points`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.button, 
              styles.clearButton,
              selectedPoints.length === 0 && styles.buttonDisabled
            ]} 
            onPress={clearPoints}
            disabled={selectedPoints.length === 0}
          >
            <Text style={styles.buttonText}>🗑️ Clear</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Instruction Overlay */}
      <View style={styles.instructionOverlay}>
        <Text style={styles.instructionText}>
          👆 Tap on map to add points. Points will auto-connect.
        </Text>
      </View>

      {/* Save Geofence Modal */}
      <Modal 
        visible={showNameModal} 
        transparent 
        animationType="slide"
        onRequestClose={() => !isSaving && setShowNameModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Save Geofence</Text>
            
            <View style={styles.infoContainer}>
              <Text style={styles.infoText}>
                Farmer: <Text style={styles.infoValue}>{farmer.username}</Text>
              </Text>
              <Text style={styles.infoText}>
                Points Selected: <Text style={styles.infoValue}>{selectedPoints.length}</Text>
              </Text>
            </View>
            
            <TextInput
              style={styles.nameInput}
              placeholder="Enter geofence name (e.g., North Field)"
              value={geofenceName}
              onChangeText={setGeofenceName}
              autoFocus={true}
              placeholderTextColor="#999"
              editable={!isSaving}
            />

            {isSaving && (
              <View style={styles.savingContainer}>
                <ActivityIndicator size="small" color="#2196F3" />
                <Text style={styles.savingText}>Saving to database...</Text>
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => !isSaving && setShowNameModal(false)}
                disabled={isSaving}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.modalButton, 
                  styles.confirmButton,
                  (!geofenceName.trim() || isSaving) && styles.buttonDisabled
                ]}
                onPress={handleSaveGeofence}
                disabled={!geofenceName.trim() || isSaving}
              >
                <Text style={styles.modalButtonText}>
                  {isSaving ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    position: 'relative',
  },
  webview: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  counterOverlay: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 900,
  },
  counterBadge: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  counterText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 10,
  },
  polygonReadyText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    zIndex: 800,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  saveButton: {
    backgroundColor: '#2196F3',
  },
  clearButton: {
    backgroundColor: '#ff4444',
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  buttonSubtext: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 2,
  },
  instructionOverlay: {
    position: 'absolute',
    top: 70,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignItems: 'center',
    zIndex: 700,
  },
  instructionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  infoContainer: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  infoValue: {
    fontWeight: 'bold',
    color: '#2196F3',
  },
  nameInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  savingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    padding: 10,
    backgroundColor: '#f0f8ff',
    borderRadius: 10,
  },
  savingText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#6c757d',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default MapScreen;