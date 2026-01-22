

import React, { useState, useEffect,useContext } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl
} from 'react-native';


import Icon from 'react-native-vector-icons/FontAwesome';
import { deleteGeofence, assignDrone, unassignDrone } from '../api/api';

import { Picker } from '@react-native-picker/picker';
import { AuthContext } from '../../App';

// const BASE_URL = 'http://10.227.107.101:5000';
const BASE_URL="http://10.31.65.101:5000";

const Geofence = ({ route, navigation }) => {
    const { farmer: initialFarmer } = route.params;
  const [geofenceList, setGeofenceList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

   // ✅ STATE VARIABLES
  const [farmer, setFarmer] = useState(initialFarmer);
  const [droneId, setDroneId] = useState('');
  const [drones, setDrones] = useState([]);
  const [loadingDrones, setLoadingDrones] = useState(true);
  const [assignLoading, setAssignLoading] = useState(false);

  const { adminId } = useContext(AuthContext);




  // ✅ Check if farmer has drone assigned
  const isDroneAssigned = farmer.drone_id && farmer.drone_id !== 0 && farmer.drone_id !== null;

  // ✅ Fetch unassigned drones for admin + get drone name
  const getDronesByAdminId = async (adminId) => {
    try {
      const response = await fetch(`${BASE_URL}/getDrones/${adminId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error('Failed to fetch drones');
    }
  };

  // ✅ Get drone name from ID
  const getDroneNameById = async (droneId) => {
    try {
      const allDrones = await getDronesByAdminId(adminId);
      const drone = allDrones.find(d => d.id === droneId);
      return drone ? drone.name : 'Unknown Drone';
    } catch (error) {
      console.error('Error getting drone name:', error);
      return 'Unknown Drone';
    }
  };

  useEffect(() => {
    const fetchDronesAndUpdate = async () => {
      if (!adminId) return;

      try {
        setLoadingDrones(true);
        const allDrones = await getDronesByAdminId(adminId);

        // ✅ Filter unassigned drones
        const unassigned = allDrones.filter((drone) => !drone.isAssigned);
        setDrones(unassigned);
        
        // ✅ If farmer has drone assigned, get its name
        if (isDroneAssigned) {
          const assignedDrone = allDrones.find(d => d.id === farmer.drone_id);
          if (assignedDrone) {
            // Update farmer state with drone name
            setFarmer(prev => ({
              ...prev,
              drone_name: assignedDrone.name
            }));
            setDroneId(assignedDrone.id.toString());
          }
        } else if (unassigned.length > 0) {
          setDroneId(unassigned[0].id.toString());
        }
      } catch (err) {
        console.error('Error fetching drones:', err);
      } finally {
        setLoadingDrones(false);
      }
    };

    fetchDronesAndUpdate();
  }, [adminId, farmer.drone_id]);

  // ✅ Handle Assign Drone
  const handleAssignDrone = async () => {
    if (!droneId) {
      Alert.alert('Error', 'Please select a drone to assign.');
      return;
    }

    const selectedDrone = drones.find(d => d.id.toString() === droneId);
    if (!selectedDrone) {
      Alert.alert('Error', 'Selected drone not found.');
      return;
    }

    Alert.alert(
      'Assign Drone',
      `Are you sure you want to assign "${selectedDrone.name}" to ${farmer.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Assign',
          onPress: async () => {
            try {
              setAssignLoading(true);
              const result = await assignDrone(parseInt(droneId), farmer.id);
              
              if (result.success) {
                Alert.alert('Success', result.message || 'Drone assigned successfully!');
                
                // ✅ IMMEDIATE UI UPDATE
                const updatedFarmer = {
                  ...farmer,
                  drone_id: parseInt(droneId),
                  drone_name: selectedDrone.name
                };
                setFarmer(updatedFarmer);
                
                // ✅ Refresh drones list (the assigned drone should disappear)
                const allDrones = await getDronesByAdminId(adminId);
                const unassigned = allDrones.filter((drone) => !drone.isAssigned);
                setDrones(unassigned);
                
                // ✅ Reset dropdown selection if no drones available
                if (unassigned.length > 0) {
                  setDroneId(unassigned[0].id.toString());
                }
              } else {
                Alert.alert('Error', result.message || 'Failed to assign drone.');
              }
            } catch (error) {
              Alert.alert('Error', error.message || 'Failed to assign drone.');
              console.error(error);
            } finally {
              setAssignLoading(false);
            }
          }
        }
      ]
    );
  };

  // ✅ Handle Unassign Drone
  const handleUnassignDrone = async () => {
    if (!isDroneAssigned) {
      Alert.alert('Error', 'No drone assigned to unassign.');
      return;
    }

    Alert.alert(
      'Unassign Drone',
      `Are you sure you want to unassign "${farmer.drone_name}" from ${farmer.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unassign',
          style: 'destructive',
          onPress: async () => {
            try {
              setAssignLoading(true);
              const result = await unassignDrone(farmer.drone_id, farmer.id);
              
              if (result.success) {
                Alert.alert('Success', result.message || 'Drone unassigned successfully!');
                
                // ✅ IMMEDIATE UI UPDATE
                const updatedFarmer = {
                  ...farmer,
                  drone_id: null,
                  drone_name: null
                };
                setFarmer(updatedFarmer);
                
                // ✅ Refresh drones list (the unassigned drone should appear)
                const allDrones = await getDronesByAdminId(adminId);
                const unassigned = allDrones.filter((drone) => !drone.isAssigned);
                setDrones(unassigned);
                
                // ✅ Set dropdown to first available drone
                if (unassigned.length > 0) {
                  setDroneId(unassigned[0].id.toString());
                }
              } else {
                Alert.alert('Error', result.message || 'Failed to unassign drone.');
              }
            } catch (error) {
              Alert.alert('Error', error.message || 'Failed to unassign drone.');
              console.error(error);
            } finally {
              setAssignLoading(false);
            }
          }
        }
      ]
    );
  };

  // ✅ Handle Submit (Assign/Unassign)
  const handleDroneSubmit = () => {
    if (isDroneAssigned) {
      handleUnassignDrone();
    } else {
      handleAssignDrone();
    }
  };

  

  // Fetch geofences from API - IMPROVED VERSION
  const fetchGeofences = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      setRefreshing(true);
      setError(null);
      
      console.log('📡 Fetching geofences for farmer ID:', farmer.id);
      console.log('🌐 API URL:', `${BASE_URL}/getGeofence/${farmer.id}`);
      
      const response = await fetch(`${BASE_URL}/getGeofence/${farmer.id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 10000 // 10 seconds timeout
      });
      
      console.log('📊 Response Status:', response.status);
      console.log('📊 Response OK:', response.ok);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Full API Response:', JSON.stringify(result, null, 2));
      
      // ========== HANDLE DIFFERENT RESPONSE FORMATS ==========
      let geofences = [];
      
      if (Array.isArray(result)) {
        // Format 1: Direct array
        geofences = result;
        console.log('📦 Format 1: Direct array received');
      } 
      else if (result && Array.isArray(result.geofences)) {
        // Format 2: Object with geofences property
        geofences = result.geofences;
        console.log('📦 Format 2: Object.geofences array received');
      }
      else if (result && Array.isArray(result.data)) {
        // Format 3: Object with data property
        geofences = result.data;
        console.log('📦 Format 3: Object.data array received');
      }
      else if (result && result.message) {
        // Format 4: Message property
        console.log('📦 Format 4: Message received:', result.message);
        if (result.geofences && Array.isArray(result.geofences)) {
          geofences = result.geofences;
        }
      }
      else {
        console.warn('⚠️ Unknown response format:', result);
      }
      
      console.log(`📊 Processed ${geofences.length} geofences`);
      
      // Set the geofence list
      setGeofenceList(geofences);
      
      // If empty array, show appropriate message
      if (geofences.length === 0) {
        console.log('📭 No geofences found for this farmer');
      }
      
    } catch (error) {
      console.error('❌ Error fetching geofences:', error);
      setError(error.message);
      
      // Show user-friendly error message
      let errorMessage = 'Failed to load geofences. ';
      if (error.message.includes('Network request failed')) {
        errorMessage += 'Please check your internet connection and ensure backend server is running.';
      } else if (error.message.includes('timeout')) {
        errorMessage += 'Server is taking too long to respond.';
      } else {
        errorMessage += error.message;
      }
      
      Alert.alert('Connection Error', errorMessage);
      
    } finally {
      if (showLoading) setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch on component mount
  useEffect(() => {
    fetchGeofences();
    
    // Add focus listener to refresh when screen comes back
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔄 Screen focused, refreshing geofences...');
      fetchGeofences(false); // Don't show loading on focus
    });
    
    return unsubscribe;
  }, [navigation]);



const handleDeleteGeofence = (geofenceId, geofenceName) => {
    Alert.alert(
        'Delete Geofence',
        `Are you sure you want to delete "${geofenceName}"?`,
        [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        setRefreshing(true);
                        const result = await deleteGeofence(geofenceId);
                        
                        Alert.alert('✅ Success', result.message || 'Geofence deleted successfully!');
                        
                        // ✅ CORRECTED: Use geofenceList instead of geofences
                        setGeofenceList(prev => prev.filter(g => g.id !== geofenceId));
                        
                    } catch (error) {
                        Alert.alert('❌ Error', error.message || 'Failed to delete geofence.');
                        console.error(error);
                    } finally {
                        setRefreshing(false);
                    }
                },
            },
        ],
        { cancelable: false }
    );
};


  // Navigate to Map screen for new geofence
  const handleAllocateLocation = () => {
    navigation.navigate('MapScreen', { farmer });
  };

  // Handle geofence press
  const handleGeofencePress = (geofence) => {
    console.log('📍 Geofence clicked:', geofence.name);
    
    // Navigate to GeofenceMapView or show details
    navigation.navigate('GeofenceMapView', { 
      farmer,
      geofence 
    });
  };

  // Test function to check API manually
  const testAPI = async () => {
    Alert.alert(
      'Test API Connection',
      'Check if backend is responding?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Test', 
          onPress: async () => {
            try {
              const testResponse = await fetch(`${BASE_URL}/`);
              const testResult = await testResponse.text();
              Alert.alert('Backend Test', `Status: ${testResponse.status}\nResponse: ${testResult.substring(0, 100)}...`);
            } catch (err) {
              Alert.alert('Test Failed', err.message);
            }
          }
        }
      ]
    );
  };

  // Render loading state
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Loading Geofences...</Text>
          <TouchableOpacity style={styles.testButton} onPress={testAPI}>
            <Text style={styles.testButtonText}>Test Backend Connection</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      
     {/* Farmer Details Card */}
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.farmerName}>{farmer.name}</Text>
          {/* <View style={styles.farmerIdBadge}>
            <Text style={styles.farmerIdText}>ID: {farmer.id}</Text>
          </View> */}
        </View>
        
        <View style={styles.row}>
          <Icon name="calendar" size={16} color="#666" style={styles.rowIcon} />
          <Text style={styles.rowText}>
            Registered: {farmer.date_registered}
          </Text>
        </View>


         <View style={styles.row}>
          <Text style={styles.rowText}>
            
            Farmer ID: {farmer.id}
          </Text>
        </View>

        {/* Drone Status Row */}
        {/* <View style={styles.row}>
          <Icon name="drone" size={16} color="#666" style={styles.rowIcon} />
          <Text style={styles.rowText}>
            Drone: {farmer.drone_name || 'Not Assigned'}
            {farmer.drone_id && ` (ID: ${farmer.drone_id})`}
          </Text>
        </View> */}

        {/* <View style={styles.statusContainer}>
          <View style={[
            styles.statusDot, 
            { backgroundColor: isDroneAssigned ? '#4CAF50' : '#FF9800' }
          ]} />
          <Text style={[
            styles.statusText,
            { color: isDroneAssigned ? '#4CAF50' : '#FF9800' }
          ]}>
            {isDroneAssigned ? 'Drone Assigned' : 'No Drone Assigned'}
          </Text>
        </View> */}

        {/* Drone Assignment Section - DYNAMIC */}
        {!isDroneAssigned && drones.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Assign New Drone</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={droneId}
                onValueChange={(itemValue) => setDroneId(itemValue)}
                style={styles.picker}
                dropdownIconColor="#666"
              >
                {drones.map((drone) => (
                  <Picker.Item
                    key={drone.id}
                    label={`${drone.name} (ID: ${drone.id})`}
                    value={drone.id.toString()}
                  />
                ))}
              </Picker>
            </View>
          </>
        )}

        {isDroneAssigned && farmer.drone_name && (
          <View style={styles.assignedDroneInfo}>
            <Icon name="check-circle" size={20} color="#4CAF50" />
            <Text style={styles.assignedDroneText}>
              Currently assigned: {farmer.drone_name} (ID: {farmer.drone_id})
            </Text>
          </View>
        )}

        {/* ✅ Assign/Unassign Button - ALWAYS VISIBLE */}
        <TouchableOpacity
          style={[
            styles.droneButton,
            isDroneAssigned ? styles.unassignButton : styles.assignButton,
            (assignLoading || (!isDroneAssigned && drones.length === 0)) && styles.disabledButton
          ]}
          onPress={handleDroneSubmit}
          disabled={assignLoading || (!isDroneAssigned && drones.length === 0)}
        >
          {assignLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Icon 
                name={isDroneAssigned ? "times-circle" : "check-circle"} 
                size={18} 
                color="#fff" 
                style={styles.buttonIcon}
              />
              <Text style={styles.droneButtonText}>
                {isDroneAssigned ? 'Unassign Drone' : 'Assign Drone'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* ✅ Message when no drones available */}
        {!isDroneAssigned && drones.length === 0 && (
          <View style={styles.noDronesMessage}>
            <Icon name="exclamation-triangle" size={16} color="#FF9800" />
            <Text style={styles.noDronesText}>
              No drones available to assign
            </Text>
          </View>
        )}
      </View>

      {/* Geofences Header with Refresh */}
      <View style={styles.headerContainer}>
        <Text style={styles.heading}>Geofences</Text>
        <TouchableOpacity 
          style={styles.refreshButtonSmall} 
          onPress={() => fetchGeofences(false)}
          disabled={refreshing}
        >
          <Text style={styles.refreshButtonText}>
            {refreshing ? '🔄' : '🔄'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Geofence List with Pull to Refresh */}
      <ScrollView 
        style={styles.geofenceList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchGeofences(false)}
            colors={['#2196F3']}
            tintColor="#2196F3"
          />
        }
      >
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ Connection Error</Text>
            <Text style={styles.errorMessage}>{error}</Text>
            <View style={styles.errorButtons}>
              <TouchableOpacity style={styles.retryButton} onPress={() => fetchGeofences()}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
             
            </View>
          </View>
        ) : geofenceList.length === 0 ? (
          <View style={styles.noGeofences}>
            <Text style={styles.noGeofencesIcon}>🗺️</Text>
            <Text style={styles.noGeofencesText}>No geofences yet</Text>
            <Text style={styles.noGeofencesSubText}>
              Tap "Allocate Location" to create your first geofence
            </Text>
          </View>
        ) : (
          geofenceList.map((geofence, index) => (
            <TouchableOpacity 
              key={geofence.id || index}
              style={[
                styles.geofenceCard,
                { 
                  borderLeftColor: geofence.schedules && geofence.schedules.length > 0 
                    ? '#4CAF50' 
                    : '#2196F3' 
                }
              ]}
              onPress={() => handleGeofencePress(geofence)}
              activeOpacity={0.7}
            >
              <View style={styles.cardContent}>
                <View style={styles.geofenceInfo}>
                  <Text style={styles.geofenceName}>
                    {geofence.name || `Geofence ${index + 1}`}
                  </Text>
                  
                  <View style={styles.geofenceDetails}>
                    {geofence.pointCount && (
                      <Text style={styles.detailText}>
                        📍 {geofence.pointCount} points
                      </Text>
                    )}
                    
                    {geofence.created_at && (
                      <Text style={styles.detailText}>
                        📅 {new Date(geofence.created_at).toLocaleDateString()}
                      </Text>
                    )}
                    
                    {geofence.schedules && geofence.schedules.length > 0 ? (
                      <View style={styles.scheduleContainer}>
                        <Text style={styles.scheduleText}>
                          ⏰ {geofence.schedules.length} schedule(s)
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.noScheduleText}>No schedule assigned</Text>
                    )}
                  </View>
                </View>
               

               <TouchableOpacity 
                style={styles.deleteButton}
                onPress={() => handleDeleteGeofence(
                    geofence.id, 
                    geofence.name || `Geofence #${geofence.id || index + 1}`
                )}
            >
                <Icon name="trash" size={20} color="#D32F2F" />
            </TouchableOpacity>

                <Text style={styles.arrowIcon}>›</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Action Button */}
      <TouchableOpacity 
        style={styles.actionButton} 
        onPress={handleAllocateLocation}
        activeOpacity={0.8}
      >
        <Text style={styles.actionButtonText}>+ Allocate Location</Text>
      </TouchableOpacity>
      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  testButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 15,
  },
  testButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  farmerName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  farmerIdBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  farmerIdText: {
    fontSize: 12,
    color: '#1976D2',
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rowIcon: {
    marginRight: 10,
    width: 20,
  },
  rowText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  assignedDroneInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  assignedDroneText: {
    fontSize: 14,
    color: '#2E7D32',
    marginLeft: 10,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
    marginBottom: 20,
  },
  picker: {
    color: '#333',
    height: 50,
  },
  noDronesMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF8E1',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  noDronesText: {
    fontSize: 14,
    color: '#FF9800',
    marginLeft: 10,
  },
  droneButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  assignButton: {
    backgroundColor: '#4CAF50',
  },
  unassignButton: {
    backgroundColor: '#F44336',
  },
  disabledButton: {
    backgroundColor: '#BDBDBD',
  },
  buttonIcon: {
    marginRight: 8,
  },
  droneButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },

  deleteButton: {
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        width: 40,
        height: 40,
        marginLeft: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1,
        elevation: 2,
    },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  farmerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  refreshButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  refreshButtonText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    marginTop: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    width: 100,
  },
  value: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  refreshButtonSmall: {
    backgroundColor: '#f0f0f0',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  geofenceList: {
    flex: 1,
    marginBottom: 15,
  },
  geofenceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    borderLeftWidth: 4,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  geofenceInfo: {
    flex: 1,
  },
  geofenceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  geofenceDetails: {
    marginTop: 4,
  },
  detailText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 3,
  },
  scheduleContainer: {
    marginTop: 6,
  },
  scheduleText: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '500',
  },
  noScheduleText: {
    fontSize: 13,
    color: '#ff9800',
    fontStyle: 'italic',
  },
  arrowIcon: {
    fontSize: 24,
    color: '#999',
    fontWeight: 'bold',
    marginLeft: 10,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#ff4444',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  errorButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  retryButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  testButtonSmall: {
    backgroundColor: '#6c757d',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  noGeofences: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  noGeofencesIcon: {
    fontSize: 60,
    marginBottom: 15,
    opacity: 0.3,
  },
  noGeofencesText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
    fontWeight: '600',
  },
  noGeofencesSubText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
  },
  createButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 10,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  actionButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default Geofence;
