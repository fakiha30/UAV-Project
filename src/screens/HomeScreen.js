// import React, { useState, useEffect, useCallback, useContext } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   SafeAreaView,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   RefreshControl,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { getWaterTheftHistory } from '../api/api'; // Water theft API
// import { getPestHistory } from '../api/pestApi'; // Pest API
// import { getStressHistory } from '../api/waterStressApi'; // Water Stress API
// import { AuthContext } from '../../App';
// import { useFocusEffect } from '@react-navigation/native';

// const HomeScreen = ({ navigation }) => {
//   const { adminId } = useContext(AuthContext);
//   const [waterTheftData, setWaterTheftData] = useState([]);
//   const [pestData, setPestData] = useState([]);
//   const [stressData, setStressData] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [waterTheftLoading, setWaterTheftLoading] = useState(false);
//   const [pestLoading, setPestLoading] = useState(false);
//   const [stressLoading, setStressLoading] = useState(false);

//   // Fetch latest 3 water theft records
// // Fetch latest 3 water theft records
// const fetchWaterTheftData = useCallback(async () => {
//   if (!adminId) return;

//   setWaterTheftLoading(true);
//   try {
//     const response = await getWaterTheftHistory(adminId);
//     console.log('Water Theft API Response:', response);
    
//     let data = [];
//     if (Array.isArray(response)) {
//       data = response;
//     } else if (response && response.success && Array.isArray(response.data)) {
//       data = response.data;
//     } else if (response && Array.isArray(response)) {
//       data = response;
//     }
    
//     if (data && data.length > 0) {
//       const sortedData = data.sort((a, b) => {
//         try {
//           const idA = a.id || 0;
//           const idB = b.id || 0;
//           return idB - idA; // Highest ID first
//         } catch (e) {
//           return 0;
//         }
//       });
//       const latestThree = sortedData.slice(0, 3);
//       setWaterTheftData(latestThree);
//     } else {
//       setWaterTheftData([]);
//     }
//   } catch (err) {
//     console.error('Fetch water theft error:', err);
//   } finally {
//     setWaterTheftLoading(false);
//   }
// }, [adminId]);
//   // Fetch latest 3 pest records
// // Fetch latest 3 pest records
// const fetchPestData = useCallback(async () => {
//   if (!adminId) return;
  
//   setPestLoading(true);
//   try {
//     const response = await getPestHistory(adminId);
//     console.log('Pest API Response:', response);
    
//     let data = [];
//     if (Array.isArray(response)) {
//       data = response;
//     }
    
//     if (data && data.length > 0) {
//       const sortedData = data.sort((a, b) => {
//         try {
//           const idA = a.id || 0;
//           const idB = b.id || 0;
//           return idB - idA; // Highest ID first
//         } catch (e) {
//           return 0;
//         }
//       });
//       const latestThree = sortedData.slice(0, 3);
//       setPestData(latestThree);
//     } else {
//       setPestData([]);
//     }
//   } catch (err) {
//     console.error('Fetch pest error:', err);
//   } finally {
//     setPestLoading(false);
//   }
// }, [adminId]);

//   // Fetch latest 3 water stress records
// // Fetch latest 3 water stress records
// const fetchStressData = useCallback(async () => {
//   if (!adminId) return;
  
//   setStressLoading(true);
//   try {
//     const response = await getStressHistory(adminId);
//     console.log('Stress API Response:', response);
    
//     let data = [];
//     if (Array.isArray(response)) {
//       data = response;
//     }
    
//     if (data && data.length > 0) {
//       const sortedData = data.sort((a, b) => {
//         try {
//           const idA = a.id || 0;
//           const idB = b.id || 0;
//           return idB - idA; // Highest ID first
//         } catch (e) {
//           return 0;
//         }
//       });
//       const latestThree = sortedData.slice(0, 3);
//       setStressData(latestThree);
//     } else {
//       setStressData([]);
//     }
//   } catch (err) {
//     console.error('Fetch stress error:', err);
//   } finally {
//     setStressLoading(false);
//   }
// }, [adminId]);

//   // Fetch all data
//   const fetchAllData = useCallback(async (showLoader = true) => {
//     if (!adminId) {
//       Alert.alert('Error', 'Admin ID not found. Please login again.');
//       setLoading(false);
//       return;
//     }

//     if (showLoader) {
//       setLoading(true);
//     }

//     try {
//       await Promise.all([
//         fetchWaterTheftData(),
//         fetchPestData(),
//         fetchStressData()
//       ]);
//     } catch (err) {
//       console.error('Fetch all data error:', err);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [adminId, fetchWaterTheftData, fetchPestData, fetchStressData]);

//   // Load all data
//   useFocusEffect(
//     useCallback(() => {
//       fetchAllData();
//     }, [fetchAllData])
//   );

//   // Refresh
//   const onRefresh = useCallback(() => {
//     setRefreshing(true);
//     fetchAllData(false);
//   }, [fetchAllData]);

//   // Handle card touch - Water Theft
//   const handleWaterTheftTouch = (item) => {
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

//   // Handle card touch - Pest
//   const handlePestTouch = (item) => {
//     if (!item) return;
    
//     const pestDetected = item.isPestDetected === 1 || item.isPestDetected === true;
//     const farmerName = item.farmerName || 'Unknown Farmer';
//     const date = item.date || 'N/A';
//     const geofenceName = item.geofenceName || 'Unknown';
//     const affectedPercentage = item.affected_percentage || 'N/A';
    
//     Alert.alert(
//       pestDetected ? '🐛 Pest Detected!' : '✅ No Pest Detected',
//       `Farm: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}`,
//       [{ text: 'OK', style: 'default' }]
//     );
//   };

//   // Handle card touch - Water Stress
//   const handleStressTouch = (item) => {
//     if (!item) return;
    
//     const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
//     const farmerName = item.farmerName || 'Unknown Farmer';
//     const date = item.date || 'N/A';
//     const geofenceName = item.geofenceName || 'Unknown';
    
//     Alert.alert(
//       stressDetected ? '💧 Water Stress Detected!' : '✅ No Water Stress',
//       `Farm: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}`,
//       [{ text: 'OK', style: 'default' }]
//     );
//   };

//   // Render row-wise card for water theft
//   const renderWaterTheftCard = (item, index) => {
//     if (!item) return null;
    
//     const theftFound = item.isTheftFound === 1;
//     const farmerName = item.FarmerName || item.farmerName || 'Unknown Farmer';
//     const geofenceName = item.GeofenceName || item.geofenceName || 'Unknown';
//     const date = item.date || 'N/A';
    
//     return (
//       <TouchableOpacity
//         key={`water-theft-${index}`}
//         style={[
//           styles.card,
//           theftFound ? styles.theftCard : styles.noTheftCard
//         ]}
//         onPress={() => handleWaterTheftTouch(item)}
//         activeOpacity={0.9}
//       >
//         <View style={styles.cardContent}>
//           {/* Icon */}
//           <View style={styles.iconContainer}>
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
//         </View>
//       </TouchableOpacity>
//     );
//   };

// // Render row-wise card for pest
// const renderPestCard = (item, index) => {
//   if (!item) return null;
  
//   const pestDetected = item.isPestDetected === 1 || item.isPestDetected === true;
//   const farmerName = item.farmerName || 'Unknown Farmer';
//   const geofenceName = item.geofenceName || 'Unknown';
//   const date = item.date || 'N/A';
  
//   return (
//     <TouchableOpacity
//       key={`pest-${index}`}
//       style={[
//         styles.card,
//         pestDetected ? styles.pestCard : styles.noPestCard
//       ]}
//       onPress={() => handlePestTouch(item)}
//       activeOpacity={0.9}
//     >
//       <View style={styles.cardContent}>
//         {/* Icon */}
//         <View style={styles.iconContainer}>
//           {pestDetected ? (
//             <Icon name="bug-report" size={24} color="#D32F2F" />
//           ) : (
//             <Icon name="check-circle" size={24} color="#4CAF50" />
//           )}
//         </View>
        
//         {/* Text Content */}
//         <View style={styles.textContent}>
//           <Text style={styles.farmerName} numberOfLines={1}>
//             {farmerName}
//           </Text>
//           <Text style={styles.farmType} numberOfLines={1}>
//             {geofenceName}
//           </Text>
//           <Text style={styles.dateText}>
//             Date: {date}
//           </Text>

//           {/* ✅ CHANGED: Show affected percentage ONLY when pests are detected */}
//           {pestDetected && item.affected_percentage && item.affected_percentage !== 'N/A' ? (
//             <Text style={[
//               styles.affectedText,
//               { color: '#D32F2F' } // Always red when pests detected
//             ]}>
//               Affected: {item.affected_percentage}%
//             </Text>
//           ) : (
//             /* ✅ Show "No Pests Detected" when no pests */
//             !pestDetected && (
//               <Text style={[styles.affectedText, { color: '#388E3C' }]}>
//                 ✅ No pests detected
//               </Text>
//             )
//           )}
//         </View>
//       </View>
//     </TouchableOpacity>
//   );
// };

//   // Render row-wise card for water stress
//   const renderStressCard = (item, index) => {
//     if (!item) return null;
    
//     const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
//     const farmerName = item.farmerName || 'Unknown Farmer';
//     const geofenceName = item.geofenceName || 'Unknown';
//     const date = item.date || 'N/A';
    
//     return (
//       <TouchableOpacity
//         key={`stress-${index}`}
//         style={[
//           styles.card,
//           stressDetected ? styles.stressCard : styles.noStressCard
//         ]}
//         onPress={() => handleStressTouch(item)}
//         activeOpacity={0.9}
//       >
//         <View style={styles.cardContent}>
//           {/* Icon */}
//           <View style={styles.iconContainer}>
//             {stressDetected ? (
//               <Icon name="water-drop" size={24} color="#1976D2" />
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
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // Navigate to Water Theft History
//   const navigateToWaterTheftHistory = () => {
//     navigation.navigate('WaterTheftHistory');
//   };

//   // Navigate to Crop Pest History
//   const navigateToCropPestHistory = () => {
//     navigation.navigate('CropPestHistory');
//   };

//   // Navigate to Water Stress History
//   const navigateToWaterStressHistory = () => {
//     navigation.navigate('WaterStressHistory');
//   };

//   // Render loading for individual sections
//   const renderSectionLoading = () => (
//     <View style={styles.sectionLoading}>
//       <ActivityIndicator size="small" color="#4CAF50" />
//       <Text style={styles.sectionLoadingText}>Loading...</Text>
//     </View>
//   );

//   // Render loading
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={styles.safeArea}>
//         <View style={styles.loadingContainer}>
//           <ActivityIndicator size="large" color="#4CAF50" />
//           <Text style={styles.loadingText}>Loading dashboard...</Text>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <ScrollView 
//         style={styles.container}
//         refreshControl={
//           <RefreshControl
//             refreshing={refreshing}
//             onRefresh={onRefresh}
//             colors={['#4CAF50']}
//           />
//         }
//         showsVerticalScrollIndicator={false}
//       >
//         {/* Dashboard Title */}
       

//         {/* Water Thefts Section */}
//         <View style={styles.section}>
//           <View style={styles.sectionHeader}>
//             <Text style={styles.sectionTitle}>Water Thefts</Text>
//             <TouchableOpacity 
//               style={styles.viewAllButton}
//               onPress={navigateToWaterTheftHistory}
//             >
//               <Text style={styles.viewAllText}>View All</Text>
//             </TouchableOpacity>
//           </View>
          
//           {/* Cards Container - Row-wise */}
//           <View style={styles.cardsContainer}>
//             {waterTheftLoading ? (
//               renderSectionLoading()
//             ) : waterTheftData.length > 0 ? (
//               waterTheftData.map((item, index) => renderWaterTheftCard(item, index))
//             ) : (
//               <View style={styles.emptyState}>
//                 <Icon name="water-damage" size={40} color="#BDBDBD" />
//                 <Text style={styles.emptyText}>No water theft records found</Text>
//               </View>
//             )}
//           </View>
//         </View>

//         {/* Crop Pests Section */}
//         <View style={styles.section}>
//           <View style={styles.sectionHeader}>
//             <Text style={styles.sectionTitle}>Crop Pests</Text>
//             <TouchableOpacity 
//               style={[styles.viewAllButton, styles.pestViewAllButton]}
//               onPress={navigateToCropPestHistory}
//             >
//               <Text style={styles.viewAllText}>View All</Text>
//             </TouchableOpacity>
//           </View>
          
//           {/* Cards Container - Row-wise for Pest */}
//           <View style={styles.cardsContainer}>
//             {pestLoading ? (
//               renderSectionLoading()
//             ) : pestData.length > 0 ? (
//               pestData.map((item, index) => renderPestCard(item, index))
//             ) : (
//               <View style={styles.emptyState}>
//                 <Icon name="bug-report" size={40} color="#BDBDBD" />
//                 <Text style={styles.emptyText}>No pest records found</Text>
//               </View>
//             )}
//           </View>
//         </View>

//         {/* Water Stress Section */}
//         <View style={styles.section}>
//           <View style={styles.sectionHeader}>
//             <Text style={styles.sectionTitle}>Water Stress</Text>
//             <TouchableOpacity 
//               style={[styles.viewAllButton, styles.stressViewAllButton]}
//               onPress={navigateToWaterStressHistory}
//             >
//               <Text style={styles.viewAllText}>View All</Text>
//             </TouchableOpacity>
//           </View>
          
//           {/* Cards Container - Row-wise for Stress */}
//           <View style={styles.cardsContainer}>
//             {stressLoading ? (
//               renderSectionLoading()
//             ) : stressData.length > 0 ? (
//               stressData.map((item, index) => renderStressCard(item, index))
//             ) : (
//               <View style={styles.emptyState}>
//                 <Icon name="water-drop" size={40} color="#BDBDBD" />
//                 <Text style={styles.emptyText}>No water stress records found</Text>
//               </View>
//             )}
//           </View>
//         </View>

//         {/* Bottom Spacing */}
//         <View style={styles.bottomSpacing} />
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },

//   affectedText: {
//   fontSize: 11,
//   fontWeight: '600',
//   marginTop: 2,
// },
//   container: {
//     flex: 1,
//     backgroundColor: '#F8F9FA',
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   loadingText: {
//     marginTop: 12,
//     fontSize: 16,
//     color: '#666',
//   },
//   header: {
//     backgroundColor: '#FFFFFF',
//     paddingHorizontal: 20,
//     paddingVertical: 24,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
//   },
//   headerTitle: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     color: '#333333',
//   },
//   section: {
//     backgroundColor: '#FFFFFF',
//     marginTop: 16,
//     marginHorizontal: 16,
//     borderRadius: 12,
//     padding: 20,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 1,
//   },
//   sectionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: '600',
//     color: '#333333',
//   },
//   viewAllButton: {
//     backgroundColor: '#4CAF50',
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 6,
//   },
//   pestViewAllButton: {
//     backgroundColor: '#FF9800',
//   },
//   stressViewAllButton: {
//     backgroundColor: '#1976D2',
//   },
//   viewAllText: {
//     color: '#FFFFFF',
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   cardsContainer: {
//     // Row-wise layout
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
//   pestCard: {
//     borderLeftWidth: 4,
//     borderLeftColor: '#FF9800',
//   },
//   noPestCard: {
//     borderLeftWidth: 4,
//     borderLeftColor: '#4CAF50',
//   },
//   stressCard: {
//     borderLeftWidth: 4,
//     borderLeftColor: '#1976D2',
//   },
//   noStressCard: {
//     borderLeftWidth: 4,
//     borderLeftColor: '#4CAF50',
//   },
//   cardContent: {
//     flexDirection: 'row',
//     flex: 1,
//     alignItems: 'center',
//   },
//   iconContainer: {
//     marginRight: 16,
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
//   emptyState: {
//     alignItems: 'center',
//     paddingVertical: 30,
//   },
//   emptyText: {
//     fontSize: 14,
//     color: '#9E9E9E',
//     marginTop: 8,
//   },
//   sectionLoading: {
//     alignItems: 'center',
//     paddingVertical: 30,
//   },
//   sectionLoadingText: {
//     fontSize: 14,
//     color: '#666',
//     marginTop: 8,
//   },
//   bottomSpacing: {
//     height: 30,
//   },
// });

// export default HomeScreen;



import React, { useState, useEffect, useCallback, useContext, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { getWaterTheftHistory } from '../api/api';
import { getPestHistory } from '../api/pestApi';
import { getStressHistory } from '../api/waterStressApi';
import { AuthContext } from '../../App';
import { useFocusEffect } from '@react-navigation/native';

const HomeScreen = ({ navigation }) => {
  const { adminId } = useContext(AuthContext);
  const [waterTheftData, setWaterTheftData] = useState([]);
  const [pestData, setPestData] = useState([]);
  const [stressData, setStressData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [waterTheftLoading, setWaterTheftLoading] = useState(false);
  const [pestLoading, setPestLoading] = useState(false);
  const [stressLoading, setStressLoading] = useState(false);

  // ✅ EXACT SAME HEADER AS FARMERS SCREEN - LINE BY LINE COPY
useLayoutEffect(() => {
  navigation.setOptions({
    headerTitle: () => (
      <View style={styles.headerTitleContainer}>
        <Text style={styles.headerTitle}>Dashboard</Text>
      </View>
    ),
    headerStyle: {
      backgroundColor: '#f8f8f8',
      shadowColor: 'transparent',
      elevation: 0,
    },
    headerLeft: () => (
      <TouchableOpacity 
        style={styles.menuButtonContainer} // ✅ Changed style
        onPress={() => navigation.navigate('Profile')}
      >
        <Icon name="bars" size={24} style={styles.headerIcon} />
      </TouchableOpacity>
    ),
    headerRight: () => (
                   <TouchableOpacity 
                       style={styles.iconContainer} 
                       onPress={handleRefresh}
                   >
                        <Icon name="refresh" size={24} style={styles.headerIcon} />
                   </TouchableOpacity>
               ),
           });
  
}, [navigation, adminId]);

  // ✅ Refresh function for header button
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAllData(false);
  }, []);

  // ✅ REMOVE THE BIG "Dashboard" HEADING FROM INSIDE THE SCREEN
  // Yeh jo aap ke code mein tha:
  // <View style={styles.header}>
  //   <Text style={styles.headerTitle}>Dashboard</Text>
  // </View>
  // Isko COMMENT OUT ya DELETE karna hai

  // Baaki sab code EXACTLY SAME rahega...
  // Fetch latest 3 water theft records
  const fetchWaterTheftData = useCallback(async () => {
    if (!adminId) return;

    setWaterTheftLoading(true);
    try {
      const response = await getWaterTheftHistory(adminId);
      console.log('Water Theft API Response:', response);
      
      let data = [];
      if (Array.isArray(response)) {
        data = response;
      } else if (response && response.success && Array.isArray(response.data)) {
        data = response.data;
      } else if (response && Array.isArray(response)) {
        data = response;
      }
      
      if (data && data.length > 0) {
        const sortedData = data.sort((a, b) => {
          try {
            const idA = a.id || 0;
            const idB = b.id || 0;
            return idB - idA;
          } catch (e) {
            return 0;
          }
        });
        const latestThree = sortedData.slice(0, 3);
        setWaterTheftData(latestThree);
      } else {
        setWaterTheftData([]);
      }
    } catch (err) {
      console.error('Fetch water theft error:', err);
    } finally {
      setWaterTheftLoading(false);
    }
  }, [adminId]);

  // Fetch latest 3 pest records
  const fetchPestData = useCallback(async () => {
    if (!adminId) return;
    
    setPestLoading(true);
    try {
      const response = await getPestHistory(adminId);
      console.log('Pest API Response:', response);
      
      let data = [];
      if (Array.isArray(response)) {
        data = response;
      }
      
      if (data && data.length > 0) {
        const sortedData = data.sort((a, b) => {
          try {
            const idA = a.id || 0;
            const idB = b.id || 0;
            return idB - idA;
          } catch (e) {
            return 0;
          }
        });
        const latestThree = sortedData.slice(0, 3);
        setPestData(latestThree);
      } else {
        setPestData([]);
      }
    } catch (err) {
      console.error('Fetch pest error:', err);
    } finally {
      setPestLoading(false);
    }
  }, [adminId]);

  // Fetch latest 3 water stress records
  const fetchStressData = useCallback(async () => {
    if (!adminId) return;
    
    setStressLoading(true);
    try {
      const response = await getStressHistory(adminId);
      console.log('Stress API Response:', response);
      
      let data = [];
      if (Array.isArray(response)) {
        data = response;
      }
      
      if (data && data.length > 0) {
        const sortedData = data.sort((a, b) => {
          try {
            const idA = a.id || 0;
            const idB = b.id || 0;
            return idB - idA;
          } catch (e) {
            return 0;
          }
        });
        const latestThree = sortedData.slice(0, 3);
        setStressData(latestThree);
      } else {
        setStressData([]);
      }
    } catch (err) {
      console.error('Fetch stress error:', err);
    } finally {
      setStressLoading(false);
    }
  }, [adminId]);

  // Fetch all data
  const fetchAllData = useCallback(async (showLoader = true) => {
    if (!adminId) {
      Alert.alert('Error', 'Admin ID not found. Please login again.');
      setLoading(false);
      return;
    }

    if (showLoader) {
      setLoading(true);
    }

    try {
      await Promise.all([
        fetchWaterTheftData(),
        fetchPestData(),
        fetchStressData()
      ]);
    } catch (err) {
      console.error('Fetch all data error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [adminId, fetchWaterTheftData, fetchPestData, fetchStressData]);

  // Load all data
  useFocusEffect(
    useCallback(() => {
      fetchAllData();
    }, [fetchAllData])
  );

  // Handle card touch - Water Theft
  const handleWaterTheftTouch = (item) => {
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

  // Handle card touch - Pest
  const handlePestTouch = (item) => {
    if (!item) return;
    
    const pestDetected = item.isPestDetected === 1 || item.isPestDetected === true;
    const farmerName = item.farmerName || 'Unknown Farmer';
    const date = item.date || 'N/A';
    const geofenceName = item.geofenceName || 'Unknown';
    const affectedPercentage = item.affected_percentage || 'N/A';
    
    Alert.alert(
      pestDetected ? '🐛 Pest Detected!' : '✅ No Pest Detected',
      `Farm: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}`,
      [{ text: 'OK', style: 'default' }]
    );
  };

  // Handle card touch - Water Stress
  const handleStressTouch = (item) => {
    if (!item) return;
    
    const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
    const farmerName = item.farmerName || 'Unknown Farmer';
    const date = item.date || 'N/A';
    const geofenceName = item.geofenceName || 'Unknown';
    
    Alert.alert(
      stressDetected ? '💧 Water Stress Detected!' : '✅ No Water Stress',
      `Farm: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}`,
      [{ text: 'OK', style: 'default' }]
    );
  };

  // Render row-wise card for water theft
  const renderWaterTheftCard = (item, index) => {
    if (!item) return null;
    
    const theftFound = item.isTheftFound === 1;
    const farmerName = item.FarmerName || item.farmerName || 'Unknown Farmer';
    const geofenceName = item.GeofenceName || item.geofenceName || 'Unknown';
    const date = item.date || 'N/A';
    
    return (
      <TouchableOpacity
        key={`water-theft-${index}`}
        style={[
          styles.card,
          theftFound ? styles.theftCard : styles.noTheftCard
        ]}
        onPress={() => handleWaterTheftTouch(item)}
        activeOpacity={0.9}
      >
        <View style={styles.cardContent}>
          {/* Icon */}
          <View style={styles.iconContainer}>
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
        </View>
      </TouchableOpacity>
    );
  };

  // Render row-wise card for pest
  const renderPestCard = (item, index) => {
    if (!item) return null;
    
    const pestDetected = item.isPestDetected === 1 || item.isPestDetected === true;
    const farmerName = item.farmerName || 'Unknown Farmer';
    const geofenceName = item.geofenceName || 'Unknown';
    const date = item.date || 'N/A';
    
    return (
      <TouchableOpacity
        key={`pest-${index}`}
        style={[
          styles.card,
          pestDetected ? styles.pestCard : styles.noPestCard
        ]}
        onPress={() => handlePestTouch(item)}
        activeOpacity={0.9}
      >
        <View style={styles.cardContent}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            {pestDetected ? (
              <Icon name="bug" size={24} color="#D32F2F" />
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

            {/* ✅ CHANGED: Show affected percentage ONLY when pests are detected */}
            {pestDetected && item.affected_percentage && item.affected_percentage !== 'N/A' ? (
              <Text style={[
                styles.affectedText,
                { color: '#D32F2F' }
              ]}>
                Affected: {item.affected_percentage}%
              </Text>
            ) : (
              /* ✅ Show "No Pests Detected" when no pests */
              !pestDetected && (
                <Text style={[styles.affectedText, { color: '#388E3C' }]}>
                  ✅ No pests detected
                </Text>
              )
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // Render row-wise card for water stress
  const renderStressCard = (item, index) => {
    if (!item) return null;
    
    const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
    const farmerName = item.farmerName || 'Unknown Farmer';
    const geofenceName = item.geofenceName || 'Unknown';
    const date = item.date || 'N/A';
    
    return (
      <TouchableOpacity
        key={`stress-${index}`}
        style={[
          styles.card,
          stressDetected ? styles.stressCard : styles.noStressCard
        ]}
        onPress={() => handleStressTouch(item)}
        activeOpacity={0.9}
      >
        <View style={styles.cardContent}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            {stressDetected ? (
              <Icon name="tint" size={24} color="#1976D2" />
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
        </View>
      </TouchableOpacity>
    );
  };

  // Navigate to Water Theft History
  const navigateToWaterTheftHistory = () => {
    navigation.navigate('WaterTheftHistory');
  };

  // Navigate to Crop Pest History
  const navigateToCropPestHistory = () => {
    navigation.navigate('CropPestHistory');
  };

  // Navigate to Water Stress History
  const navigateToWaterStressHistory = () => {
    navigation.navigate('WaterStressHistory');
  };

  // Render loading for individual sections
  const renderSectionLoading = () => (
    <View style={styles.sectionLoading}>
      <ActivityIndicator size="small" color="#4CAF50" />
      <Text style={styles.sectionLoadingText}>Loading...</Text>
    </View>
  );

  // Render loading
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#4CAF50']}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* ❌ YEH HEADER COMMENT OUT KARNA HAI - Navigation header se "Dashboard" show hoga */}
        {/* <View style={styles.header}>
          <Text style={styles.headerTitle}>Dashboard</Text>
        </View> */}

        {/* Water Thefts Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Water Thefts</Text>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={navigateToWaterTheftHistory}
            >
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {/* Cards Container - Row-wise */}
          <View style={styles.cardsContainer}>
            {waterTheftLoading ? (
              renderSectionLoading()
            ) : waterTheftData.length > 0 ? (
              waterTheftData.map((item, index) => renderWaterTheftCard(item, index))
            ) : (
              <View style={styles.emptyState}>
                <Icon name="exclamation-triangle" size={40} color="#BDBDBD" />
                <Text style={styles.emptyText}>No water theft records found</Text>
              </View>
            )}
          </View>
        </View>

        {/* Crop Pests Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Crop Pests</Text>
            <TouchableOpacity 
              style={[styles.viewAllButton, styles.pestViewAllButton]}
              onPress={navigateToCropPestHistory}
            >
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {/* Cards Container - Row-wise for Pest */}
          <View style={styles.cardsContainer}>
            {pestLoading ? (
              renderSectionLoading()
            ) : pestData.length > 0 ? (
              pestData.map((item, index) => renderPestCard(item, index))
            ) : (
              <View style={styles.emptyState}>
                <Icon name="bug" size={40} color="#BDBDBD" />
                <Text style={styles.emptyText}>No pest records found</Text>
              </View>
            )}
          </View>
        </View>

        {/* Water Stress Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Water Stress</Text>
            <TouchableOpacity 
              style={[styles.viewAllButton, styles.stressViewAllButton]}
              onPress={navigateToWaterStressHistory}
            >
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {/* Cards Container - Row-wise for Stress */}
          <View style={styles.cardsContainer}>
            {stressLoading ? (
              renderSectionLoading()
            ) : stressData.length > 0 ? (
              stressData.map((item, index) => renderStressCard(item, index))
            ) : (
              <View style={styles.emptyState}>
                <Icon name="tint" size={40} color="#BDBDBD" />
                <Text style={styles.emptyText}>No water stress records found</Text>
              </View>
            )}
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
    backgroundColor: '#f0f4f7',
  },
  // ✅ EXACT SAME HEADER STYLES AS FARMERSSCREEN
  headerTitleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18, // ✅ Choti heading (FarmersScreen jaisi)
    fontWeight: 'bold',
    color: '#333',
  },
  iconContainer: {
    paddingHorizontal: 15, // ✅ FarmersScreen jaisi padding (thoda adjust)
    paddingVertical: 15,
  },
  headerIcon: {
    color: '#333',
  },
  
  affectedText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  container: {
    flex: 1,
    backgroundColor: '#f0f4f7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  // ❌ YEH HEADER STYLES HATA NA HAI - Navigation header use karna hai
  // header: {
  //   backgroundColor: '#FFFFFF',
  //   paddingHorizontal: 20,
  //   paddingVertical: 24,
  //   borderBottomWidth: 1,
  //   borderBottomColor: '#E0E0E0',
  // },
  // headerTitle: {
  //   fontSize: 28,
  //   fontWeight: 'bold',
  //   color: '#333333',
  // },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },

  headerTitleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  menuButtonContainer: {
    paddingLeft: 20, // ✅ Left side extra spacing (screenshot jaisa)
    paddingRight: 12,
    paddingVertical: 8,
  },
  headerIcon: {
    color: '#333',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333333',
  },
  viewAllButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  pestViewAllButton: {
    backgroundColor: '#FF9800',
  },
  stressViewAllButton: {
    backgroundColor: '#1976D2',
  },
  viewAllText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  cardsContainer: {
    // Row-wise layout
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
  pestCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  noPestCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  stressCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#1976D2',
  },
  noStressCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  cardContent: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: 16,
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    fontSize: 14,
    color: '#9E9E9E',
    marginTop: 8,
  },
  sectionLoading: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  sectionLoadingText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  bottomSpacing: {
    height: 30,
  },
});

export default HomeScreen;