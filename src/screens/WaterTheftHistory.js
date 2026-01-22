// import React, { useState, useEffect, useCallback, useContext} from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   ActivityIndicator,
//   TouchableOpacity,
//   RefreshControl,
//   SafeAreaView,
//   Alert,
// } from 'react-native';
// import { useFocusEffect } from '@react-navigation/native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { getWaterTheftHistory } from '../api/api';
// import { AuthContext } from '../../App';

// const WaterTheftHistory = ({ navigation }) => {
//   const { adminId } = useContext(AuthContext);
//   const [historyData, setHistoryData] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // Fetch water theft history
// const fetchHistory = useCallback(async (showLoader = true) => {
//   if (!adminId) {
//     Alert.alert('Error', 'Admin ID not found. Please login again.');
//     setLoading(false);
//     return;
//   }

//   if (showLoader) {
//     setLoading(true);
//   }

//   try {
//     const response = await getWaterTheftHistory(adminId);
//     console.log('API Response:', response);
    
//     let data = [];
//     if (Array.isArray(response)) {
//       data = response;
//     } else if (response && response.success && Array.isArray(response.data)) {
//       data = response.data;
//     } else if (response && Array.isArray(response)) {
//       data = response;
//     }
    
//     if (data && data.length > 0) {
//       // CHANGED: Sort by ID (highest ID first)
//       const sortedData = data.sort((a, b) => {
//         try {
//           const idA = a.id || 0;
//           const idB = b.id || 0;
//           return idB - idA; // Highest ID first (latest)
//         } catch (e) {
//           return 0;
//         }
//       });
//       setHistoryData(sortedData);
//     } else {
//       setHistoryData([]);
//     }
//   } catch (err) {
//     console.error('Fetch error:', err);
//     Alert.alert('Error', 'Network error. Please check your internet connection.');
//   } finally {
//     setLoading(false);
//     setRefreshing(false);
//   }
// }, [adminId]);

//   // Load data when screen comes into focus
//   useFocusEffect(
//     useCallback(() => {
//       fetchHistory();
//     }, [fetchHistory])
//   );

//   // Pull to refresh
//   const onRefresh = useCallback(() => {
//     setRefreshing(true);
//     fetchHistory(false);
//   }, [fetchHistory]);

//   // Go back to dashboard
//   const goBackToDashboard = () => {
//     navigation.goBack();
//   };

//   // Handle card touch
//   const handleCardTouch = (item) => {
//     if (!item) return;
    
//     const theftFound = item.isTheftFound === 1;
//     const farmerName = item.FarmerName || item.farmerName || 'Unknown Farmer';
//     const date = item.date || 'N/A';
//     const geofenceName = item.GeofenceName || item.geofenceName || 'Unknown';
    
//     Alert.alert(
//       theftFound ? '🚨 Theft Detected!' : '✅ No Theft Detected',
//       `Farm: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}`,
//       [{ text: 'OK', style: 'default' }]
//     );
//   };

//   // Render card - Row-wise with icons
//   const renderCard = ({ item, index }) => {
//     const theftFound = item.isTheftFound === 1;
//     const farmerName = item.FarmerName || item.farmerName || 'Unknown Farmer';
//     const geofenceName = item.GeofenceName || item.geofenceName || 'Unknown';
//     const date = item.date || 'N/A';
    
//     return (
//       <TouchableOpacity
//         style={[
//           styles.card,
//           theftFound ? styles.theftCard : styles.noTheftCard
//         ]}
//         onPress={() => handleCardTouch(item)}
//         activeOpacity={0.9}
//       >
//         <View style={styles.cardContent}>
//           {/* Icon */}
//           <View style={[
//             styles.iconContainer,
//             theftFound ? styles.theftIconBg : styles.noTheftIconBg
//           ]}>
//             {theftFound ? (
//               <Icon name="warning" size={24} color="#D32F2F" />
//             ) : (
//               <Icon name="check-circle" size={24} color="#4CAF50" />
//             )}
//           </View>
          
//           {/* Text Content */}
//           <View style={styles.textContent}>
//             <Text style={styles.farmerName} numberOfLines={1}>
//               {farmerName}
//             </Text>
//             <Text style={styles.farmType} numberOfLines={1}>
//               {geofenceName}
//             </Text>
//             <Text style={styles.dateText}>
//               Date: {date}
//             </Text>
//           </View>
          
//           {/* Status */}
//           <View style={styles.statusContainer}>
//             <Text style={[
//               styles.statusText,
//               theftFound ? styles.theftStatusText : styles.noTheftStatusText
//             ]}>
//               {theftFound ? 'Theft' : 'No Theft'}
//             </Text>
//           </View>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // Render loading
//   const renderLoading = () => (
//     <View style={styles.loadingContainer}>
//       <ActivityIndicator size="large" color="#4CAF50" />
//       <Text style={styles.loadingText}>Loading water theft history...</Text>
//     </View>
//   );

//   // Render empty state
//   const renderEmptyState = () => (
//     <View style={styles.emptyContainer}>
//       <Icon name="water-damage" size={80} color="#BDBDBD" />
//       <Text style={styles.emptyTitle}>No Water Theft History</Text>
//       <Text style={styles.emptyText}>
//         No water theft records found for your account.
//       </Text>
//       <TouchableOpacity 
//         style={styles.retryButton}
//         onPress={() => fetchHistory(true)}
//       >
//         <Text style={styles.retryButtonText}>Refresh</Text>
//       </TouchableOpacity>
//     </View>
//   );

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       {/* Header with "Water Thefts" heading */}
//       <View style={styles.header}>
        
        
        
//           <Text style={styles.heading}>Water Thefts</Text>
         
//         </View>
      

//       {/* Main Content */}
//       <View style={styles.container}>
//         {loading && !refreshing ? (
//           renderLoading()
//         ) : historyData.length === 0 ? (
//           renderEmptyState()
//         ) : (
//           <FlatList
//             data={historyData}
//             renderItem={renderCard}
//             keyExtractor={(item, index) => 
//               item.id ? item.id.toString() : `item-${index}`
//             }
//             contentContainerStyle={styles.listContainer}
//             showsVerticalScrollIndicator={false}
//             refreshControl={
//               <RefreshControl
//                 refreshing={refreshing}
//                 onRefresh={onRefresh}
//                 colors={['#4CAF50']}
//               />
//             }
//             // ListHeaderComponent={() => (
//             //   <View style={styles.statsContainer}>
//             //     <View style={styles.statItem}>
//             //       <Text style={styles.statNumber}>{historyData.length}</Text>
//             //       <Text style={styles.statLabel}>Total Records</Text>
//             //     </View>
                
//             //     <View style={styles.statDivider} />
                
//             //     <View style={styles.statItem}>
//             //       <Text style={styles.statNumber}>
//             //         {historyData.filter(item => item.isTheftFound === 1).length}
//             //       </Text>
//             //       <Text style={styles.statLabel}>Theft Cases</Text>
//             //     </View>
                
//             //     <View style={styles.statDivider} />
                
//             //     <View style={styles.statItem}>
//             //       <Text style={styles.statNumber}>
//             //         {historyData.filter(item => item.isTheftFound === 0).length}
//             //       </Text>
//             //       <Text style={styles.statLabel}>Clean Cases</Text>
//             //     </View>
//             //   </View>
//             // )}
//             ListFooterComponent={() => (
//               <View style={styles.bottomSpacing} />
//             )}
//           />
//         )}
//       </View>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#FFFFFF',
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
//     elevation: 2,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 1,
//   },
//   backButton: {
//     padding: 8,
//     marginRight: 12,
//   },
//   headerTitleContainer: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#333333',
//   },
//   headerSubtitle: {
//     fontSize: 14,
//     color: '#666666',
//     marginTop: 2,
//   },
//   container: {
//     flex: 1,
//     backgroundColor: '#F8F9FA',
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 40,
//   },
//   loadingText: {
//     marginTop: 15,
//     fontSize: 16,
//     color: '#666',
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 40,
//   },
//   emptyTitle: {
//     fontSize: 20,
//     fontWeight: '600',
//     color: '#757575',
//     marginTop: 15,
//     marginBottom: 8,
//   },
//   emptyText: {
//     fontSize: 14,
//     color: '#9E9E9E',
//     textAlign: 'center',
//     marginBottom: 24,
//   },
//   retryButton: {
//     backgroundColor: '#4CAF50',
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 6,
//   },
//   retryButtonText: {
//     color: '#FFFFFF',
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   statsContainer: {
//     flexDirection: 'row',
//     backgroundColor: '#FFFFFF',
//     margin: 16,
//     borderRadius: 12,
//     padding: 20,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 1,
//   },
//   statItem: {
//     flex: 1,
//     alignItems: 'center',
//   },
//   statNumber: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     color: '#4CAF50',
//   },
//   statLabel: {
//     fontSize: 12,
//     color: '#666666',
//     marginTop: 4,
//   },
//   statDivider: {
//     width: 1,
//     height: 40,
//     backgroundColor: '#E0E0E0',
//   },
//   listContainer: {
//     paddingHorizontal: 16,
//     paddingBottom: 20,
//   },
//   card: {
//     flexDirection: 'row',
//     backgroundColor: '#FFFFFF',
//     borderRadius: 8,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//     marginBottom: 12,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 1,
//   },
//   theftCard: {
//     borderLeftWidth: 4,
//     borderLeftColor: '#FF5252',
//   },
//   noTheftCard: {
//     borderLeftWidth: 4,
//     borderLeftColor: '#4CAF50',
//   },
//   cardContent: {
//     flexDirection: 'row',
//     flex: 1,
//     alignItems: 'center',
//   },
//   iconContainer: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 16,
//   },
//   theftIconBg: {
//     backgroundColor: '#FFEBEE',
//   },
//   noTheftIconBg: {
//     backgroundColor: '#E8F5E9',
//   },
//   textContent: {
//     flex: 1,
//   },
//   farmerName: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#333333',
//     marginBottom: 4,
//   },
//   farmType: {
//     fontSize: 14,
//     color: '#666666',
//     marginBottom: 4,
//   },
//   dateText: {
//     fontSize: 12,
//     color: '#888888',
//   },
//   statusContainer: {
//     marginLeft: 8,
//   },
//   statusText: {
//     fontSize: 12,
//     fontWeight: '600',
//     paddingHorizontal: 10,
//     paddingVertical: 5,
//     borderRadius: 12,
//   },
//   theftStatusText: {
//     color: '#D32F2F',
//     backgroundColor: '#FFEBEE',
//   },
//   noTheftStatusText: {
//     color: '#388E3C',
//     backgroundColor: '#E8F5E9',
//   },
//   bottomSpacing: {
//     height: 30,
//   },
//    heading: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#333',
//   },
// });

// export default WaterTheftHistory;

import React, { useState, useEffect, useCallback, useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getWaterTheftHistory } from '../api/api';
import { AuthContext } from '../../App';
import { Picker } from '@react-native-picker/picker'; // Picker import karo

const WaterTheftHistory = ({ navigation }) => {
  const { adminId } = useContext(AuthContext);
  const [historyData, setHistoryData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFarmer, setSelectedFarmer] = useState('all'); // State for selected farmer
  const [farmerNames, setFarmerNames] = useState([]); // State for unique farmer names

  // Fetch water theft history
  const fetchHistory = useCallback(async (showLoader = true) => {
    if (!adminId) {
      Alert.alert('Error', 'Admin ID not found. Please login again.');
      setLoading(false);
      return;
    }

    if (showLoader) {
      setLoading(true);
    }

    try {
      const response = await getWaterTheftHistory(adminId);
      console.log('API Response:', response);
      
      let data = [];
      if (Array.isArray(response)) {
        data = response;
      } else if (response && response.success && Array.isArray(response.data)) {
        data = response.data;
      } else if (response && Array.isArray(response)) {
        data = response;
      }
      
      if (data && data.length > 0) {
        // CHANGED: Sort by ID (highest ID first)
        const sortedData = data.sort((a, b) => {
          try {
            const idA = a.id || 0;
            const idB = b.id || 0;
            return idB - idA; // Highest ID first (latest)
          } catch (e) {
            return 0;
          }
        });
        setHistoryData(sortedData);
        setFilteredData(sortedData);
        
        // Extract unique farmer names
        const uniqueFarmers = extractUniqueFarmers(sortedData);
        setFarmerNames(uniqueFarmers);
      } else {
        setHistoryData([]);
        setFilteredData([]);
        setFarmerNames([]);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      Alert.alert('Error', 'Network error. Please check your internet connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [adminId]);

  // Extract unique farmer names from data
  const extractUniqueFarmers = (data) => {
    if (!data || data.length === 0) return [];
    
    const farmersSet = new Set();
    data.forEach(item => {
      const farmerName = item.FarmerName || item.farmerName || 'Unknown Farmer';
      if (farmerName && farmerName.trim() !== '') {
        farmersSet.add(farmerName);
      }
    });
    
    // Convert Set to Array and sort alphabetically
    const farmersArray = Array.from(farmersSet).sort((a, b) => a.localeCompare(b));
    
    return farmersArray;
  };

  // Filter data based on selected farmer
  const filterDataByFarmer = useCallback(() => {
    if (selectedFarmer === 'all') {
      setFilteredData(historyData);
    } else {
      const filtered = historyData.filter(item => {
        const farmerName = item.FarmerName || item.farmerName || 'Unknown Farmer';
        return farmerName === selectedFarmer;
      });
      setFilteredData(filtered);
    }
  }, [selectedFarmer, historyData]);

  // Handle farmer selection
  const handleFarmerSelect = (farmerName) => {
    setSelectedFarmer(farmerName);
  };

  // Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [fetchHistory])
  );

  // Filter data when selectedFarmer changes
  useEffect(() => {
    if (historyData.length > 0) {
      filterDataByFarmer();
    }
  }, [selectedFarmer, filterDataByFarmer]);

  // Pull to refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setSelectedFarmer('all'); // Reset to all farmers on refresh
    fetchHistory(false);
  }, [fetchHistory]);

  // Handle card touch
  const handleCardTouch = (item) => {
    if (!item) return;
    
    const theftFound = item.isTheftFound === 1;
    const farmerName = item.FarmerName || item.farmerName || 'Unknown Farmer';
    const date = item.date || 'N/A';
    const geofenceName = item.GeofenceName || item.geofenceName || 'Unknown';
    
    Alert.alert(
      theftFound ? '🚨 Theft Detected!' : '✅ No Theft Detected',
      `Farm: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}`,
      [{ text: 'OK', style: 'default' }]
    );
  };

  // Render card - Row-wise with icons
  const renderCard = ({ item, index }) => {
    const theftFound = item.isTheftFound === 1;
    const farmerName = item.FarmerName || item.farmerName || 'Unknown Farmer';
    const geofenceName = item.GeofenceName || item.geofenceName || 'Unknown';
    const date = item.date || 'N/A';
    
    return (
      <TouchableOpacity
        style={[
          styles.card,
          theftFound ? styles.theftCard : styles.noTheftCard
        ]}
        onPress={() => handleCardTouch(item)}
        activeOpacity={0.9}
      >
        <View style={styles.cardContent}>
          {/* Icon */}
          <View style={[
            styles.iconContainer,
            theftFound ? styles.theftIconBg : styles.noTheftIconBg
          ]}>
            {theftFound ? (
              <Icon name="warning" size={24} color="#D32F2F" />
            ) : (
              <Icon name="check-circle" size={24} color="#4CAF50" />
            )}
          </View>
          
          {/* Text Content */}
          <View style={styles.textContent}>
            <Text style={styles.farmerName} numberOfLines={1}>
              {farmerName}
            </Text>
            <Text style={styles.farmType} numberOfLines={1}>
              {geofenceName}
            </Text>
            <Text style={styles.dateText}>
              Date: {date}
            </Text>
          </View>
          
          {/* Status */}
          <View style={styles.statusContainer}>
            <Text style={[
              styles.statusText,
              theftFound ? styles.theftStatusText : styles.noTheftStatusText
            ]}>
              {theftFound ? 'Theft' : 'No Theft'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // Render loading
  const renderLoading = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#4CAF50" />
      <Text style={styles.loadingText}>Loading water theft history...</Text>
    </View>
  );

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="water-damage" size={80} color="#BDBDBD" />
      <Text style={styles.emptyTitle}>No Water Theft History</Text>
      <Text style={styles.emptyText}>
        {selectedFarmer === 'all' 
          ? 'No water theft records found for your account.'
          : `No water theft records found for ${selectedFarmer}.`
        }
      </Text>
      <TouchableOpacity 
        style={styles.retryButton}
        onPress={() => fetchHistory(true)}
      >
        <Text style={styles.retryButtonText}>Refresh</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header with "Water Thefts" heading */}
      <View style={styles.header}>
        <Text style={styles.heading}>Water Thefts</Text>
      </View>

      {/* Farmer Filter Dropdown */}
      <View style={styles.dropdownContainer}>
        {/* <Text style={styles.dropdownLabel}>Filter by Farmer:</Text> */}
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedFarmer}
            onValueChange={(itemValue) => handleFarmerSelect(itemValue)}
            style={styles.picker}
            dropdownIconColor="#4CAF50"
          >
            <Picker.Item label="All Farmers" value="all" />
            {farmerNames.map((farmer, index) => (
              <Picker.Item key={index} label={farmer} value={farmer} />
            ))}
          </Picker>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.container}>
        {loading && !refreshing ? (
          renderLoading()
        ) : filteredData.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={filteredData}
            renderItem={renderCard}
            keyExtractor={(item, index) => 
              item.id ? item.id.toString() : `item-${index}`
            }
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#4CAF50']}
              />
            }
            // ListHeaderComponent={() => (
            //   <View style={styles.statsContainer}>
            //     <View style={styles.statItem}>
            //       <Text style={styles.statNumber}>{filteredData.length}</Text>
            //       <Text style={styles.statLabel}>Total Records</Text>
            //     </View>
                
            //     <View style={styles.statDivider} />
                
            //     <View style={styles.statItem}>
            //       <Text style={styles.statNumber}>
            //         {filteredData.filter(item => item.isTheftFound === 1).length}
            //       </Text>
            //       <Text style={styles.statLabel}>Theft Cases</Text>
            //     </View>
                
            //     <View style={styles.statDivider} />
                
            //     <View style={styles.statItem}>
            //       <Text style={styles.statNumber}>
            //         {filteredData.filter(item => item.isTheftFound === 0).length}
            //       </Text>
            //       <Text style={styles.statLabel}>Clean Cases</Text>
            //     </View>
            //   </View>
            // )}
            ListFooterComponent={() => (
              <View style={styles.bottomSpacing} />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  // Dropdown Styles
  dropdownContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  dropdownLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
    color: '#333333',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#757575',
    marginTop: 15,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#9E9E9E',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E0E0E0',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  theftCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF5252',
  },
  noTheftCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  cardContent: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  theftIconBg: {
    backgroundColor: '#FFEBEE',
  },
  noTheftIconBg: {
    backgroundColor: '#E8F5E9',
  },
  textContent: {
    flex: 1,
  },
  farmerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  farmType: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#888888',
  },
  statusContainer: {
    marginLeft: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  theftStatusText: {
    color: '#D32F2F',
    backgroundColor: '#FFEBEE',
  },
  noTheftStatusText: {
    color: '#388E3C',
    backgroundColor: '#E8F5E9',
  },
  bottomSpacing: {
    height: 30,
  },
});

export default WaterTheftHistory;