// // // import React, { useState, useEffect, useCallback, useContext } from 'react';
// // // import {
// // //   View,
// // //   Text,
// // //   StyleSheet,
// // //   FlatList,
// // //   ActivityIndicator,
// // //   TouchableOpacity,
// // //   RefreshControl,
// // //   SafeAreaView,
// // //   Alert,
// // // } from 'react-native';
// // // import { useFocusEffect } from '@react-navigation/native';
// // // import Icon from 'react-native-vector-icons/MaterialIcons';
// // // import { getStressHistory } from '../api/waterStressApi';
// // // import { AuthContext } from '../../App';

// // // const WaterStressHistory = ({ navigation }) => {
// // //   const { adminId } = useContext(AuthContext);
// // //   const [stressData, setStressData] = useState([]);
// // //   const [loading, setLoading] = useState(true);
// // //   const [refreshing, setRefreshing] = useState(false);

// // //   // Fetch water stress history
// // // // Fetch water stress history
// // // const fetchStressHistory = useCallback(async (showLoader = true) => {
// // //   if (!adminId) {
// // //     Alert.alert('Error', 'Admin ID not found. Please login again.');
// // //     setLoading(false);
// // //     return;
// // //   }

// // //   if (showLoader) {
// // //     setLoading(true);
// // //   }

// // //   try {
// // //     const response = await getStressHistory(adminId);
// // //     console.log('Stress History API Response:', response);
    
// // //     let data = [];
// // //     if (Array.isArray(response)) {
// // //       data = response;
// // //     } else if (response && Array.isArray(response)) {
// // //       data = response;
// // //     }
    
// // //     console.log('Processed Stress Data:', data);
    
// // //     if (data && data.length > 0) {
// // //       // CHANGED: Sort by ID (highest ID first)
// // //       const sortedData = data.sort((a, b) => {
// // //         try {
// // //           const idA = a.id || 0;
// // //           const idB = b.id || 0;
// // //           return idB - idA; // Highest ID first (latest)
// // //         } catch (e) {
// // //           return 0;
// // //         }
// // //       });
// // //       setStressData(sortedData);
// // //     } else {
// // //       setStressData([]);
// // //     }
// // //   } catch (err) {
// // //     console.error('Fetch error:', err);
// // //     Alert.alert('Error', 'Failed to fetch water stress history. Please try again.');
// // //   } finally {
// // //     setLoading(false);
// // //     setRefreshing(false);
// // //   }
// // // }, [adminId]);

// // //   // Load data when screen comes into focus
// // //   useFocusEffect(
// // //     useCallback(() => {
// // //       fetchStressHistory();
// // //     }, [fetchStressHistory])
// // //   );

// // //   // Pull to refresh
// // //   const onRefresh = useCallback(() => {
// // //     setRefreshing(true);
// // //     fetchStressHistory(false);
// // //   }, [fetchStressHistory]);

// // //   // Go back to dashboard
// // //   const goBackToDashboard = () => {
// // //     navigation.goBack();
// // //   };

// // //   // Navigate to details screen
// // //   const goToDetails = (item) => {
// // //     navigation.navigate('WaterStressDetails', { 
// // //       stressData: item 
// // //     });
// // //   };

// // //   // Render card
// // //   const renderCard = ({ item, index }) => {
// // //     const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
// // //     const farmerName = item.farmerName || 'Unknown Farmer';
// // //     const geofenceName = item.geofenceName || 'Unknown';
// // //     const date = item.date || 'N/A';
    
// // //     return (
// // //       <TouchableOpacity
// // //         style={[
// // //           styles.card,
// // //           stressDetected ? styles.stressCard : styles.noStressCard
// // //         ]}
// // //         onPress={() => goToDetails(item)}
// // //         activeOpacity={0.9}
// // //       >
// // //         <View style={styles.cardContent}>
// // //           {/* Icon */}
// // //           <View style={[
// // //             styles.iconContainer,
// // //             stressDetected ? styles.stressIconBg : styles.noStressIconBg
// // //           ]}>
// // //             {stressDetected ? (
// // //               <Icon name="water-drop" size={24} color="#1976D2" />
// // //             ) : (
// // //               <Icon name="check-circle" size={24} color="#4CAF50" />
// // //             )}
// // //           </View>
          
// // //           {/* Text Content */}
// // //           <View style={styles.textContent}>
// // //             <Text style={styles.farmerName} numberOfLines={1}>
// // //               {farmerName}
// // //             </Text>
// // //             <Text style={styles.farmType} numberOfLines={1}>
// // //               {geofenceName}
// // //             </Text>
// // //             <Text style={styles.dateText}>
// // //               Date: {date}
// // //             </Text>
// // //           </View>
          
// // //           {/* Status */}
// // //           <View style={styles.statusContainer}>
// // //             <Text style={[
// // //               styles.statusText,
// // //               stressDetected ? styles.stressStatusText : styles.noStressStatusText
// // //             ]}>
// // //               {stressDetected ? 'Stress' : 'No Stress'}
// // //             </Text>
// // //           </View>
// // //         </View>
// // //       </TouchableOpacity>
// // //     );
// // //   };

// // //   // Render loading
// // //   const renderLoading = () => (
// // //     <View style={styles.loadingContainer}>
// // //       <ActivityIndicator size="large" color="#1976D2" />
// // //       <Text style={styles.loadingText}>Loading water stress history...</Text>
// // //     </View>
// // //   );

// // //   // Render empty state
// // //   const renderEmptyState = () => (
// // //     <View style={styles.emptyContainer}>
// // //       <Icon name="water-drop" size={80} color="#BDBDBD" />
// // //       <Text style={styles.emptyTitle}>No Water Stress History</Text>
// // //       <Text style={styles.emptyText}>
// // //         No water stress records found for your account.
// // //       </Text>
// // //       <TouchableOpacity 
// // //         style={styles.retryButton}
// // //         onPress={() => fetchStressHistory(true)}
// // //       >
// // //         <Text style={styles.retryButtonText}>Refresh</Text>
// // //       </TouchableOpacity>
// // //     </View>
// // //   );

// // //   return (
// // //     <SafeAreaView style={styles.safeArea}>
// // //       {/* Header */}
// // //       <View style={styles.header}>
// // //         <TouchableOpacity 
// // //           style={styles.backButton}
// // //           onPress={goBackToDashboard}
// // //         >
// // //           <Icon name="arrow-back" size={24} color="#333333" />
// // //         </TouchableOpacity>
        
// // //         <View style={styles.headerTitleContainer}>
// // //           <Text style={styles.headerTitle}>Water Stress</Text>
// // //           <Text style={styles.headerSubtitle}>All detection records</Text>
// // //         </View>
// // //       </View>

// // //       {/* Main Content */}
// // //       <View style={styles.container}>
// // //         {loading && !refreshing ? (
// // //           renderLoading()
// // //         ) : stressData.length === 0 ? (
// // //           renderEmptyState()
// // //         ) : (
// // //           <FlatList
// // //             data={stressData}
// // //             renderItem={renderCard}
// // //             keyExtractor={(item, index) => 
// // //               item.id ? item.id.toString() : `item-${index}`
// // //             }
// // //             contentContainerStyle={styles.listContainer}
// // //             showsVerticalScrollIndicator={false}
// // //             refreshControl={
// // //               <RefreshControl
// // //                 refreshing={refreshing}
// // //                 onRefresh={onRefresh}
// // //                 colors={['#1976D2']}
// // //               />
// // //             }
// // //             ListFooterComponent={() => (
// // //               <View style={styles.bottomSpacing} />
// // //             )}
// // //           />
// // //         )}
// // //       </View>
// // //     </SafeAreaView>
// // //   );
// // // };

// // // const styles = StyleSheet.create({
// // //   safeArea: {
// // //     flex: 1,
// // //     backgroundColor: '#FFFFFF',
// // //   },
// // //   header: {
// // //     flexDirection: 'row',
// // //     alignItems: 'center',
// // //     backgroundColor: '#FFFFFF',
// // //     paddingHorizontal: 20,
// // //     paddingVertical: 16,
// // //     borderBottomWidth: 1,
// // //     borderBottomColor: '#E0E0E0',
// // //   },
// // //   backButton: {
// // //     padding: 8,
// // //     marginRight: 12,
// // //   },
// // //   headerTitleContainer: {
// // //     flex: 1,
// // //   },
// // //   headerTitle: {
// // //     fontSize: 24,
// // //     fontWeight: 'bold',
// // //     color: '#333333',
// // //   },
// // //   headerSubtitle: {
// // //     fontSize: 14,
// // //     color: '#666666',
// // //     marginTop: 2,
// // //   },
// // //   container: {
// // //     flex: 1,
// // //     backgroundColor: '#F8F9FA',
// // //   },
// // //   loadingContainer: {
// // //     flex: 1,
// // //     justifyContent: 'center',
// // //     alignItems: 'center',
// // //     padding: 40,
// // //   },
// // //   loadingText: {
// // //     marginTop: 15,
// // //     fontSize: 16,
// // //     color: '#666',
// // //   },
// // //   emptyContainer: {
// // //     flex: 1,
// // //     justifyContent: 'center',
// // //     alignItems: 'center',
// // //     padding: 40,
// // //   },
// // //   emptyTitle: {
// // //     fontSize: 20,
// // //     fontWeight: '600',
// // //     color: '#757575',
// // //     marginTop: 15,
// // //     marginBottom: 8,
// // //   },
// // //   emptyText: {
// // //     fontSize: 14,
// // //     color: '#9E9E9E',
// // //     textAlign: 'center',
// // //     marginBottom: 24,
// // //   },
// // //   retryButton: {
// // //     backgroundColor: '#1976D2',
// // //     paddingHorizontal: 24,
// // //     paddingVertical: 12,
// // //     borderRadius: 6,
// // //   },
// // //   retryButtonText: {
// // //     color: '#FFFFFF',
// // //     fontSize: 14,
// // //     fontWeight: '600',
// // //   },
// // //   listContainer: {
// // //     paddingHorizontal: 16,
// // //     paddingBottom: 20,
// // //   },
// // //   card: {
// // //     flexDirection: 'row',
// // //     backgroundColor: '#FFFFFF',
// // //     borderRadius: 8,
// // //     padding: 16,
// // //     borderWidth: 1,
// // //     borderColor: '#E0E0E0',
// // //     marginBottom: 12,
// // //     shadowColor: '#000',
// // //     shadowOffset: { width: 0, height: 1 },
// // //     shadowOpacity: 0.05,
// // //     shadowRadius: 2,
// // //     elevation: 1,
// // //   },
// // //   stressCard: {
// // //     borderLeftWidth: 4,
// // //     borderLeftColor: '#1976D2',
// // //   },
// // //   noStressCard: {
// // //     borderLeftWidth: 4,
// // //     borderLeftColor: '#4CAF50',
// // //   },
// // //   cardContent: {
// // //     flexDirection: 'row',
// // //     flex: 1,
// // //     alignItems: 'center',
// // //   },
// // //   iconContainer: {
// // //     width: 48,
// // //     height: 48,
// // //     borderRadius: 24,
// // //     justifyContent: 'center',
// // //     alignItems: 'center',
// // //     marginRight: 16,
// // //   },
// // //   stressIconBg: {
// // //     backgroundColor: '#E3F2FD',
// // //   },
// // //   noStressIconBg: {
// // //     backgroundColor: '#E8F5E9',
// // //   },
// // //   textContent: {
// // //     flex: 1,
// // //   },
// // //   farmerName: {
// // //     fontSize: 16,
// // //     fontWeight: 'bold',
// // //     color: '#333333',
// // //     marginBottom: 2,
// // //   },
// // //   farmType: {
// // //     fontSize: 14,
// // //     color: '#666666',
// // //     marginBottom: 4,
// // //   },
// // //   dateText: {
// // //     fontSize: 12,
// // //     color: '#888888',
// // //   },
// // //   statusContainer: {
// // //     marginLeft: 8,
// // //   },
// // //   statusText: {
// // //     fontSize: 12,
// // //     fontWeight: '600',
// // //     paddingHorizontal: 10,
// // //     paddingVertical: 5,
// // //     borderRadius: 12,
// // //   },
// // //   stressStatusText: {
// // //     color: '#1976D2',
// // //     backgroundColor: '#E3F2FD',
// // //   },
// // //   noStressStatusText: {
// // //     color: '#388E3C',
// // //     backgroundColor: '#E8F5E9',
// // //   },
// // //   bottomSpacing: {
// // //     height: 30,
// // //   },
// // // });

// // // export default WaterStressHistory;




// // import React, { useState, useEffect, useCallback, useContext } from 'react';
// // import {
// //   View,
// //   Text,
// //   StyleSheet,
// //   FlatList,
// //   ActivityIndicator,
// //   TouchableOpacity,
// //   RefreshControl,
// //   SafeAreaView,
// //   Alert,
// // } from 'react-native';
// // import { useFocusEffect } from '@react-navigation/native';
// // import Icon from 'react-native-vector-icons/MaterialIcons';
// // import { getStressHistory } from '../api/waterStressApi';
// // import { AuthContext } from '../../App';

// // const WaterStressHistory = ({ navigation }) => {
// //   const { adminId } = useContext(AuthContext);
// //   const [stressData, setStressData] = useState([]);
// //   const [loading, setLoading] = useState(true);
// //   const [refreshing, setRefreshing] = useState(false);

// //   // Fetch water stress history
// //   const fetchStressHistory = useCallback(async (showLoader = true) => {
// //     if (!adminId) {
// //       Alert.alert('Error', 'Admin ID not found. Please login again.');
// //       setLoading(false);
// //       return;
// //     }

// //     if (showLoader) {
// //       setLoading(true);
// //     }

// //     try {
// //       const response = await getStressHistory(adminId);
// //       console.log('Stress History API Response:', response);
      
// //       let data = [];
// //       if (Array.isArray(response)) {
// //         data = response;
// //       } else if (response && Array.isArray(response)) {
// //         data = response;
// //       }
      
// //       console.log('Processed Stress Data:', data);
      
// //       if (data && data.length > 0) {
// //         // Sort by ID (highest ID first)
// //         const sortedData = data.sort((a, b) => {
// //           try {
// //             const idA = a.id || 0;
// //             const idB = b.id || 0;
// //             return idB - idA; // Highest ID first (latest)
// //           } catch (e) {
// //             return 0;
// //           }
// //         });
// //         setStressData(sortedData);
// //       } else {
// //         setStressData([]);
// //       }
// //     } catch (err) {
// //       console.error('Fetch error:', err);
// //       Alert.alert('Error', 'Failed to fetch water stress history. Please try again.');
// //     } finally {
// //       setLoading(false);
// //       setRefreshing(false);
// //     }
// //   }, [adminId]);

// //   // Load data when screen comes into focus
// //   useFocusEffect(
// //     useCallback(() => {
// //       fetchStressHistory();
// //     }, [fetchStressHistory])
// //   );

// //   // Pull to refresh
// //   const onRefresh = useCallback(() => {
// //     setRefreshing(true);
// //     fetchStressHistory(false);
// //   }, [fetchStressHistory]);

// //   // Go back to dashboard
// //   const goBackToDashboard = () => {
// //     navigation.goBack();
// //   };

// //   // ✅ SMART NAVIGATION FUNCTION (Like Pest History)
// //   const handleCardPress = (item) => {
// //     const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
    
// //     const farmerName = item.farmerName || 'Unknown Farmer';
// //     const geofenceName = item.geofenceName || 'Unknown';
// //     const date = item.date || 'N/A';
    
// //     // ✅ CASE 1: Stress Detected → Navigate to Details
// //     if (stressDetected) {
// //       console.log('Water stress detected, navigating to details');
// //       navigation.navigate('WaterStressDetails', { 
// //         stressData: item 
// //       });
// //     }
// //     // ✅ CASE 2: No Stress → Show Alert
// //     else {
// //       console.log('No water stress, showing alert');
      
// //       Alert.alert(
// //         '✅ No Water Stress Detected',
// //         `Farmer: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}\n\nNo water stress was detected in this scan. Plants are well-hydrated.`,
// //         [{ text: 'OK', style: 'default' }]
// //       );
// //     }
// //   };

// //   // ✅ Render card with smart navigation
// //   const renderCard = ({ item, index }) => {
// //     const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
// //     const farmerName = item.farmerName || 'Unknown Farmer';
// //     const geofenceName = item.geofenceName || 'Unknown';
// //     const date = item.date || 'N/A';
    
// //     return (
// //       <TouchableOpacity
// //         style={[
// //           styles.card,
// //           stressDetected ? styles.stressCard : styles.noStressCard,
// //           // ✅ Add visual indicator for clickable vs non-clickable
// //           stressDetected ? styles.clickableCard : styles.nonClickableCard
// //         ]}
// //         onPress={() => handleCardPress(item)}
// //         activeOpacity={0.9}
// //       >
// //         <View style={styles.cardContent}>
// //           {/* Icon */}
// //           <View style={[
// //             styles.iconContainer,
// //             stressDetected ? styles.stressIconBg : styles.noStressIconBg
// //           ]}>
// //             {stressDetected ? (
// //               <Icon name="water-drop" size={24} color="#1976D2" />
// //             ) : (
// //               <Icon name="check-circle" size={24} color="#4CAF50" />
// //             )}
// //           </View>
          
// //           {/* Text Content */}
// //           <View style={styles.textContent}>
// //             <Text style={styles.farmerName} numberOfLines={1}>
// //               {farmerName}
// //             </Text>
// //             <Text style={styles.farmType} numberOfLines={1}>
// //               {geofenceName}
// //             </Text>
// //             <Text style={styles.dateText}>
// //               Date: {date}
// //             </Text>
            
// //             {/* ✅ Show message based on status */}
// //             {/* {stressDetected ? (
// //               <View style={styles.detectedInfo}>
// //                 <Icon name="info" size={14} color="#1976D2" />
// //                 <Text style={styles.detectedText}>
// //                   Water stress detected - Tap for details
// //                 </Text>
// //               </View>
// //             ) : (
// //               <View style={styles.noStressInfo}>
// //                 <Icon name="check" size={14} color="#4CAF50" />
// //                 <Text style={styles.noStressText}>
// //                   No water stress - Tap for info
// //                 </Text>
// //               </View>
// //             )} */}
// //           </View>
          
// //           {/* Status Indicator */}
// //           <View style={styles.statusContainer}>
// //             <Text style={[
// //               styles.statusText,
// //               stressDetected ? styles.stressStatusText : styles.noStressStatusText
// //             ]}>
// //               {stressDetected ? 'Stress' : 'No Stress'}
// //             </Text>
            
// //             {/* Navigation Arrow (only for stress detected) */}
// //             {/* {stressDetected && (
// //               <Icon name="chevron-right" size={20} color="#1976D2" style={styles.navArrow} />
// //             )} */}
// //           </View>
// //         </View>
// //       </TouchableOpacity>
// //     );
// //   };

// //   // Render loading
// //   const renderLoading = () => (
// //     <View style={styles.loadingContainer}>
// //       <ActivityIndicator size="large" color="#1976D2" />
// //       <Text style={styles.loadingText}>Loading water stress history...</Text>
// //     </View>
// //   );

// //   // Render empty state
// //   const renderEmptyState = () => (
// //     <View style={styles.emptyContainer}>
// //       <Icon name="water-drop" size={80} color="#BDBDBD" />
// //       <Text style={styles.emptyTitle}>No Water Stress History</Text>
// //       <Text style={styles.emptyText}>
// //         No water stress records found for your account.
// //       </Text>
// //       <TouchableOpacity 
// //         style={styles.retryButton}
// //         onPress={() => fetchStressHistory(true)}
// //       >
// //         <Text style={styles.retryButtonText}>Refresh</Text>
// //       </TouchableOpacity>
// //     </View>
// //   );

// //   return (
// //     <SafeAreaView style={styles.safeArea}>
// //       {/* Header */}
// //       <View style={styles.header}>
// //         <TouchableOpacity 
// //           style={styles.backButton}
// //           onPress={goBackToDashboard}
// //         >
// //           <Icon name="arrow-back" size={24} color="#333333" />
// //         </TouchableOpacity>
        
// //         <View style={styles.headerTitleContainer}>
// //           <Text style={styles.headerTitle}>Water Stress History</Text>
// //           {/* <Text style={styles.headerSubtitle}>
// //             ✅ Stress detected = Details screen | ✅ No stress = Info alert
// //           </Text> */}
// //         </View>
// //       </View>


// //       {/* Instructions Card */}
// //       {/* <View style={styles.instructionsCard}>
// //         <View style={styles.instructionRow}>
// //           <Icon name="info" size={18} color="#1976D2" />
// //           <Text style={styles.instructionText}>
// //             <Text style={styles.boldText}>Stress Detected:</Text> Tap to view detailed analysis
// //           </Text>
// //         </View>
// //         <View style={styles.instructionRow}>
// //           <Icon name="info" size={18} color="#4CAF50" />
// //           <Text style={styles.instructionText}>
// //             <Text style={styles.boldText}>No Stress:</Text> Tap to view scan information
// //           </Text>
// //         </View>
// //       </View> */}

// //       {/* Main Content */}
// //       <View style={styles.container}>
// //         {loading && !refreshing ? (
// //           renderLoading()
// //         ) : stressData.length === 0 ? (
// //           renderEmptyState()
// //         ) : (
// //           <FlatList
// //             data={stressData}
// //             renderItem={renderCard}
// //             keyExtractor={(item, index) => 
// //               item.id ? item.id.toString() : `item-${index}`
// //             }
// //             contentContainerStyle={styles.listContainer}
// //             showsVerticalScrollIndicator={false}
// //             refreshControl={
// //               <RefreshControl
// //                 refreshing={refreshing}
// //                 onRefresh={onRefresh}
// //                 colors={['#1976D2']}
// //               />
// //             }
// //             // ListHeaderComponent={() => (
// //             //   <View style={styles.resultsHeader}>
// //             //     <Text style={styles.resultsTitle}>
// //             //       Total Records: {stressData.length}
// //             //     </Text>
// //             //   </View>
// //             // )}
// //             ListFooterComponent={() => (
// //               <View style={styles.bottomSpacing} />
// //             )}
// //           />
// //         )}
// //       </View>
// //     </SafeAreaView>
// //   );
// // };

// // const styles = StyleSheet.create({
// //   safeArea: {
// //     flex: 1,
// //     backgroundColor: '#FFFFFF',
// //   },
// //   header: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     backgroundColor: '#FFFFFF',
// //     paddingHorizontal: 20,
// //     paddingVertical: 16,
// //     borderBottomWidth: 1,
// //     borderBottomColor: '#E0E0E0',
// //   },
// //   backButton: {
// //     padding: 8,
// //     marginRight: 12,
// //   },
// //   headerTitleContainer: {
// //     flex: 1,
// //   },
// //   headerTitle: {
// //     fontSize: 24,
// //     fontWeight: 'bold',
// //     color: '#333333',
// //   },
// //   headerSubtitle: {
// //     fontSize: 12,
// //     color: '#666666',
// //     marginTop: 4,
// //     fontStyle: 'italic',
// //   },
// //   // Instructions Card
// //   instructionsCard: {
// //     backgroundColor: '#F0F7FF',
// //     padding: 16,
// //     marginHorizontal: 20,
// //     marginTop: 12,
// //     marginBottom: 12,
// //     borderRadius: 10,
// //     borderWidth: 1,
// //     borderColor: '#BBDEFB',
// //   },
// //   instructionRow: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     marginBottom: 8,
// //   },
// //   instructionText: {
// //     fontSize: 13,
// //     color: '#1976D2',
// //     marginLeft: 10,
// //     flex: 1,
// //   },
// //   boldText: {
// //     fontWeight: '600',
// //     color: '#0D47A1',
// //   },
// //   container: {
// //     flex: 1,
// //     backgroundColor: '#F8F9FA',
// //   },
// //   loadingContainer: {
// //     flex: 1,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     padding: 40,
// //   },
// //   loadingText: {
// //     marginTop: 15,
// //     fontSize: 16,
// //     color: '#666',
// //   },
// //   emptyContainer: {
// //     flex: 1,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     padding: 40,
// //   },
// //   emptyTitle: {
// //     fontSize: 20,
// //     fontWeight: '600',
// //     color: '#757575',
// //     marginTop: 15,
// //     marginBottom: 8,
// //   },
// //   emptyText: {
// //     fontSize: 14,
// //     color: '#9E9E9E',
// //     textAlign: 'center',
// //     marginBottom: 24,
// //   },
// //   retryButton: {
// //     backgroundColor: '#1976D2',
// //     paddingHorizontal: 24,
// //     paddingVertical: 12,
// //     borderRadius: 6,
// //   },
// //   retryButtonText: {
// //     color: '#FFFFFF',
// //     fontSize: 14,
// //     fontWeight: '600',
// //   },
// //   resultsHeader: {
// //     paddingVertical: 12,
// //     marginBottom: 8,
// //   },
// //   resultsTitle: {
// //     fontSize: 14,
// //     fontWeight: '600',
// //     color: '#666',
// //     textAlign: 'center',
// //   },
// //   listContainer: {
// //     paddingHorizontal: 16,
// //     paddingBottom: 20,
// //   },
// //   card: {
// //     flexDirection: 'row',
// //     backgroundColor: '#FFFFFF',
// //     borderRadius: 8,
// //     padding: 16,
// //     borderWidth: 1,
// //     borderColor: '#E0E0E0',
// //     marginBottom: 12,
// //     shadowColor: '#000',
// //     shadowOffset: { width: 0, height: 1 },
// //     shadowOpacity: 0.05,
// //     shadowRadius: 2,
// //     elevation: 1,
// //   },
// //   clickableCard: {
// //     borderLeftWidth: 4,
// //   },
// //   nonClickableCard: {
// //     borderLeftWidth: 4,
// //     opacity: 0.9,
// //   },
// //   stressCard: {
// //     borderLeftColor: '#1976D2',
// //   },
// //   noStressCard: {
// //     borderLeftColor: '#4CAF50',
// //   },
// //   cardContent: {
// //     flexDirection: 'row',
// //     flex: 1,
// //     alignItems: 'center',
// //   },
// //   iconContainer: {
// //     width: 48,
// //     height: 48,
// //     borderRadius: 24,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     marginRight: 16,
// //   },
// //   stressIconBg: {
// //     backgroundColor: '#E3F2FD',
// //   },
// //   noStressIconBg: {
// //     backgroundColor: '#E8F5E9',
// //   },
// //   textContent: {
// //     flex: 1,
// //   },
// //   farmerName: {
// //     fontSize: 16,
// //     fontWeight: 'bold',
// //     color: '#333333',
// //     marginBottom: 2,
// //   },
// //   farmType: {
// //     fontSize: 14,
// //     color: '#666666',
// //     marginBottom: 2,
// //   },
// //   dateText: {
// //     fontSize: 12,
// //     color: '#888888',
// //     marginBottom: 6,
// //   },
// //   detectedInfo: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     marginTop: 4,
// //   },
// //   detectedText: {
// //     fontSize: 11,
// //     color: '#1976D2',
// //     fontWeight: '500',
// //     marginLeft: 4,
// //     fontStyle: 'italic',
// //   },
// //   noStressInfo: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     marginTop: 4,
// //   },
// //   noStressText: {
// //     fontSize: 11,
// //     color: '#4CAF50',
// //     fontWeight: '500',
// //     marginLeft: 4,
// //     fontStyle: 'italic',
// //   },
// //   statusContainer: {
// //     marginLeft: 8,
// //     alignItems: 'flex-end',
// //     minWidth: 70,
// //   },
// //   statusText: {
// //     fontSize: 12,
// //     fontWeight: '600',
// //     paddingHorizontal: 10,
// //     paddingVertical: 5,
// //     borderRadius: 12,
// //     textAlign: 'center',
// //   },
// //   stressStatusText: {
// //     color: '#1976D2',
// //     backgroundColor: '#E3F2FD',
// //   },
// //   noStressStatusText: {
// //     color: '#388E3C',
// //     backgroundColor: '#E8F5E9',
// //   },
// //   navArrow: {
// //     marginTop: 6,
// //   },
// //   bottomSpacing: {
// //     height: 30,
// //   },
// // });

// // export default WaterStressHistory;


// import React, { useState, useEffect, useCallback, useContext } from 'react';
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
//   TextInput,
// } from 'react-native';
// import { useFocusEffect } from '@react-navigation/native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { getStressHistory } from '../api/waterStressApi';
// import { AuthContext } from '../../App';

// const WaterStressHistory = ({ navigation }) => {
//   const { adminId } = useContext(AuthContext);
//   const [stressData, setStressData] = useState([]);
//   const [filteredData, setFilteredData] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');

//   // Fetch water stress history
//   const fetchStressHistory = useCallback(async (showLoader = true) => {
//     if (!adminId) {
//       Alert.alert('Error', 'Admin ID not found. Please login again.');
//       setLoading(false);
//       return;
//     }

//     if (showLoader) {
//       setLoading(true);
//     }

//     try {
//       const response = await getStressHistory(adminId);
//       console.log('Stress History API Response:', response);
      
//       let data = [];
//       if (Array.isArray(response)) {
//         data = response;
//       } else if (response && Array.isArray(response)) {
//         data = response;
//       }
      
//       console.log('Processed Stress Data:', data);
      
//       if (data && data.length > 0) {
//         // Sort by ID (highest ID first)
//         const sortedData = data.sort((a, b) => {
//           try {
//             const idA = a.id || 0;
//             const idB = b.id || 0;
//             return idB - idA; // Highest ID first (latest)
//           } catch (e) {
//             return 0;
//           }
//         });
//         setStressData(sortedData);
//         setFilteredData(sortedData);
//       } else {
//         setStressData([]);
//         setFilteredData([]);
//       }
//     } catch (err) {
//       console.error('Fetch error:', err);
//       Alert.alert('Error', 'Failed to fetch water stress history. Please try again.');
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [adminId]);

//   // ✅ Apply search filter
//   const applySearch = useCallback(() => {
//     if (!stressData.length) {
//       setFilteredData([]);
//       return;
//     }

//     if (!searchQuery.trim()) {
//       setFilteredData(stressData);
//       return;
//     }

//     const query = searchQuery.toLowerCase().trim();
    
//     const filtered = stressData.filter(item => {
//       const farmerName = (item.farmerName || '').toLowerCase();
//       const geofenceName = (item.geofenceName || '').toLowerCase();
//       const date = (item.date || '').toLowerCase();
      
//       // ✅ Search in farmer name, geofence name, and date
//       if (farmerName.includes(query) || 
//           geofenceName.includes(query) || 
//           date.includes(query)) {
//         return true;
//       }
      
//       // ✅ Temporarily commented - Uncomment when backend has percentage
//       /*
//       // Search by percentage if available
//       if (item.affected_percentage !== undefined) {
//         const percentString = item.affected_percentage.toString();
//         if (percentString.includes(query)) {
//           return true;
//         }
        
//         // Check for partial percentage matching
//         if (!isNaN(parseFloat(query))) {
//           const queryNum = parseFloat(query);
//           const itemPercent = parseFloat(item.affected_percentage) || 0;
//           if (Math.abs(itemPercent - queryNum) < 0.01) {
//             return true;
//           }
//         }
//       }
//       */
      
//       return false;
//     });

//     setFilteredData(filtered);
//   }, [stressData, searchQuery]);

//   // Apply search when data or query changes
//   useEffect(() => {
//     applySearch();
//   }, [applySearch]);

//   // Load data when screen comes into focus
//   useFocusEffect(
//     useCallback(() => {
//       fetchStressHistory();
//     }, [fetchStressHistory])
//   );

//   // Pull to refresh
//   const onRefresh = useCallback(() => {
//     setRefreshing(true);
//     fetchStressHistory(false);
//   }, [fetchStressHistory]);

//   // Handle search input
//   const handleSearch = (text) => {
//     setSearchQuery(text);
//   };

//   // Clear search
//   const clearSearch = () => {
//     setSearchQuery('');
//   };

//   // Go back to dashboard
//   const goBackToDashboard = () => {
//     navigation.goBack();
//   };

//   // ✅ SMART NAVIGATION FUNCTION (Like Pest History)
//   const handleCardPress = (item) => {
//     const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
    
//     const farmerName = item.farmerName || 'Unknown Farmer';
//     const geofenceName = item.geofenceName || 'Unknown';
//     const date = item.date || 'N/A';
    
//     // ✅ CASE 1: Stress Detected → Navigate to Details
//     if (stressDetected) {
//       console.log('Water stress detected, navigating to details');
//       navigation.navigate('WaterStressDetails', { 
//         stressData: item 
//       });
//     }
//     // ✅ CASE 2: No Stress → Show Alert
//     else {
//       console.log('No water stress, showing alert');
      
//       Alert.alert(
//         '✅ No Water Stress Detected',
//         `Farmer: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}\n\nNo water stress was detected in this scan. Plants are well-hydrated.`,
//         [{ text: 'OK', style: 'default' }]
//       );
//     }
//   };

//   // ✅ Render card with smart navigation
//   const renderCard = ({ item, index }) => {
//     const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
//     const farmerName = item.farmerName || 'Unknown Farmer';
//     const geofenceName = item.geofenceName || 'Unknown';
//     const date = item.date || 'N/A';
    
//     return (
//       <TouchableOpacity
//         style={[
//           styles.card,
//           stressDetected ? styles.stressCard : styles.noStressCard,
//           stressDetected ? styles.clickableCard : styles.nonClickableCard
//         ]}
//         onPress={() => handleCardPress(item)}
//         activeOpacity={0.9}
//       >
//         <View style={styles.cardContent}>
//           {/* Icon */}
//           <View style={[
//             styles.iconContainer,
//             stressDetected ? styles.stressIconBg : styles.noStressIconBg
//           ]}>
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
          
//           {/* Status Indicator */}
//           <View style={styles.statusContainer}>
//             <Text style={[
//               styles.statusText,
//               stressDetected ? styles.stressStatusText : styles.noStressStatusText
//             ]}>
//               {stressDetected ? 'Stress' : 'No Stress'}
//             </Text>
//           </View>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // Render loading
//   const renderLoading = () => (
//     <View style={styles.loadingContainer}>
//       <ActivityIndicator size="large" color="#1976D2" />
//       <Text style={styles.loadingText}>Loading water stress history...</Text>
//     </View>
//   );

//   // Render empty state
//   const renderEmptyState = () => (
//     <View style={styles.emptyContainer}>
//       <Icon name="water-drop" size={80} color="#BDBDBD" />
//       <Text style={styles.emptyTitle}>
//         {searchQuery ? 'No Matching Results' : 'No Water Stress History'}
//       </Text>
//       <Text style={styles.emptyText}>
//         {searchQuery 
//           ? 'Try a different search term'
//           : 'No water stress records found for your account.'}
//       </Text>
//       {searchQuery && (
//         <TouchableOpacity 
//           style={styles.clearButton}
//           onPress={clearSearch}
//         >
//           <Text style={styles.clearButtonText}>Clear Search</Text>
//         </TouchableOpacity>
//       )}
//     </View>
//   );

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity 
//           style={styles.backButton}
//           onPress={goBackToDashboard}
//         >
//           <Icon name="arrow-back" size={24} color="#333333" />
//         </TouchableOpacity>
        
//         <View style={styles.headerTitleContainer}>
//           <Text style={styles.headerTitle}>Water Stress History</Text>
//         </View>
//       </View>

//       {/* Search Bar */}
//       <View style={styles.searchContainer}>
//         <View style={styles.searchBar}>
//           <Icon name="search" size={20} color="#666" />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search by farmer name or field"
//             value={searchQuery}
//             onChangeText={handleSearch}
//             placeholderTextColor="#999"
//           />
//           {searchQuery ? (
//             <TouchableOpacity onPress={clearSearch}>
//               <Icon name="close" size={20} color="#666" />
//             </TouchableOpacity>
//           ) : null}
//         </View>
//       </View>

//       {/* Results Info */}
//       {!loading && stressData.length > 0 && (
//         <View style={styles.resultsInfo}>
//           <Text style={styles.resultsText}>
//             {searchQuery 
//               ? `Found ${filteredData.length} of ${stressData.length} records`
//               : `Total Records: ${stressData.length}`}
//           </Text>
//         </View>
//       )}

//       {/* Main Content */}
//       <View style={styles.container}>
//         {loading && !refreshing ? (
//           renderLoading()
//         ) : filteredData.length === 0 ? (
//           renderEmptyState()
//         ) : (
//           <FlatList
//             data={filteredData}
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
//                 colors={['#1976D2']}
//               />
//             }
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
//   // Search Bar
//   searchContainer: {
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     backgroundColor: '#fff',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
//   },
//   searchBar: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#F5F5F5',
//     borderRadius: 10,
//     paddingHorizontal: 15,
//     paddingVertical: 10,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 16,
//     color: '#333',
//     marginLeft: 10,
//     padding: 0,
//   },
//   // Results Info
//   resultsInfo: {
//     paddingHorizontal: 20,
//     paddingVertical: 8,
//     backgroundColor: '#F5F5F5',
//   },
//   resultsText: {
//     fontSize: 12,
//     color: '#666',
//     fontStyle: 'italic',
//     textAlign: 'center',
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
//   clearButton: {
//     backgroundColor: '#1976D2',
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 6,
//   },
//   clearButtonText: {
//     color: '#FFFFFF',
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   retryButton: {
//     backgroundColor: '#1976D2',
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 6,
//   },
//   retryButtonText: {
//     color: '#FFFFFF',
//     fontSize: 14,
//     fontWeight: '600',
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
//   clickableCard: {
//     borderLeftWidth: 4,
//   },
//   nonClickableCard: {
//     borderLeftWidth: 4,
//     opacity: 0.9,
//   },
//   stressCard: {
//     borderLeftColor: '#1976D2',
//   },
//   noStressCard: {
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
//   stressIconBg: {
//     backgroundColor: '#E3F2FD',
//   },
//   noStressIconBg: {
//     backgroundColor: '#E8F5E9',
//   },
//   textContent: {
//     flex: 1,
//   },
//   farmerName: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#333333',
//     marginBottom: 2,
//   },
//   farmType: {
//     fontSize: 14,
//     color: '#666666',
//     marginBottom: 2,
//   },
//   dateText: {
//     fontSize: 12,
//     color: '#888888',
//     marginBottom: 6,
//   },
//   statusContainer: {
//     marginLeft: 8,
//     alignItems: 'flex-end',
//     minWidth: 70,
//   },
//   statusText: {
//     fontSize: 12,
//     fontWeight: '600',
//     paddingHorizontal: 10,
//     paddingVertical: 5,
//     borderRadius: 12,
//     textAlign: 'center',
//   },
//   stressStatusText: {
//     color: '#1976D2',
//     backgroundColor: '#E3F2FD',
//   },
//   noStressStatusText: {
//     color: '#388E3C',
//     backgroundColor: '#E8F5E9',
//   },
//   bottomSpacing: {
//     height: 30,
//   },
// });

// export default WaterStressHistory;


import React, { useState, useEffect, useCallback, useContext } from 'react';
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
  TextInput,
  ScrollView,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getStressHistory } from '../api/waterStressApi';
import { AuthContext } from '../../App';

const WaterStressHistory = ({ navigation }) => {
  const { adminId } = useContext(AuthContext);
  const [stressData, setStressData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState({
    dateRange: null,
    stressStatus: null,
  });
  
  // Date range states
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Fetch water stress history
  const fetchStressHistory = useCallback(async (showLoader = true) => {
    if (!adminId) {
      Alert.alert('Error', 'Admin ID not found. Please login again.');
      setLoading(false);
      return;
    }

    if (showLoader) {
      setLoading(true);
    }

    try {
      const response = await getStressHistory(adminId);
      console.log('Stress History API Response:', response);
      
      let data = [];
      if (Array.isArray(response)) {
        data = response;
      } else if (response && Array.isArray(response)) {
        data = response;
      }
      
      console.log('Processed Stress Data:', data);
      
      if (data && data.length > 0) {
        // Sort by date (newest first)
        const sortedData = data.sort((a, b) => {
          try {
            const dateA = new Date(a.date || 0);
            const dateB = new Date(b.date || 0);
            return dateB - dateA;
          } catch (e) {
            return 0;
          }
        });
        
        setStressData(sortedData);
        setFilteredData(sortedData);
      } else {
        setStressData([]);
        setFilteredData([]);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      Alert.alert('Error', 'Failed to fetch water stress history. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [adminId]);

  // ✅ UPDATED: Apply search and filters (ONLY farmer name and date range)
  const applyFilters = useCallback(() => {
    if (!stressData.length) {
      setFilteredData([]);
      return;
    }

    let result = [...stressData];

    // 1. Apply text search (farmer name and geofence name only)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      
      result = result.filter(item => {
        const farmerName = (item.farmerName || item.farmerName || '').toLowerCase();
        const geofenceName = (item.geofenceName || item.GeofenceName || '').toLowerCase();
        
        // Search in farmer name or geofence name
        return farmerName.includes(query) || geofenceName.includes(query);
      });
    }

    // 2. Apply date range filter
    if (fromDate || toDate) {
      result = result.filter(item => {
        const itemDate = item.date || '';
        
        // If no date in item, show it (or hide it based on preference)
        if (!itemDate) return true;
        
        const itemDateObj = new Date(itemDate);
        
        let fromCheck = true;
        let toCheck = true;
        
        if (fromDate) {
          const fromDateObj = new Date(fromDate);
          fromCheck = itemDateObj >= fromDateObj;
        }
        
        if (toDate) {
          const toDateObj = new Date(toDate);
          toDateObj.setHours(23, 59, 59, 999); // End of day
          toCheck = itemDateObj <= toDateObj;
        }
        
        return fromCheck && toCheck;
      });
    }

    // 3. Apply stress status filter
    if (activeFilters.stressStatus) {
      result = result.filter(item => {
        const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
        
        if (activeFilters.stressStatus === 'with_stress') {
          return stressDetected;
        } else if (activeFilters.stressStatus === 'no_stress') {
          return !stressDetected;
        }
        return true;
      });
    }

    setFilteredData(result);
  }, [stressData, searchQuery, fromDate, toDate, activeFilters.stressStatus]);

  // Effect to apply filters when dependencies change
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchStressHistory();
    }, [fetchStressHistory])
  );

  // Pull to refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchStressHistory(false);
  }, [fetchStressHistory]);

  // Handle search input
  const handleSearch = (text) => {
    setSearchQuery(text);
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setFromDate('');
    setToDate('');
    setActiveFilters({
      dateRange: null,
      stressStatus: null,
    });
    setShowFilters(false);
  };

  // Apply date filter
  const applyDateFilter = () => {
    setActiveFilters(prev => ({
      ...prev,
      dateRange: { fromDate, toDate }
    }));
    setShowFilters(false);
  };

  // Get active filter count
  const getActiveFilterCount = () => {
    let count = 0;
    if (searchQuery.trim()) count++;
    if (fromDate || toDate) count++;
    if (activeFilters.stressStatus) count++;
    return count;
  };

  // ✅ SMART NAVIGATION FUNCTION
  const handleCardPress = (item) => {
    const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
    
    const farmerName = item.farmerName || item.FarmerName || 'Unknown Farmer';
    const geofenceName = item.geofenceName || item.GeofenceName || 'Unknown';
    const date = item.date || 'N/A';
    
    if (stressDetected) {
      navigation.navigate('WaterStressDetails', { 
        stressData: item 
      });
    } else {
      Alert.alert(
        '✅ No Water Stress Detected',
        `Farmer: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}\n\nNo water stress was detected in this scan. Plants are well-hydrated.`,
        [{ text: 'OK' }]
      );
    }
  };

  // ✅ Render card (WITHOUT PERCENTAGE)
  const renderCard = ({ item, index }) => {
    const stressDetected = item.isStressDetected === 1 || item.isStressDetected === true;
    const farmerName = item.farmerName || item.FarmerName || 'Unknown Farmer';
    const geofenceName = item.geofenceName || item.GeofenceName || 'Unknown';
    const date = item.date || 'N/A';
    
    // Determine severity color
    let severityColor = '#4CAF50'; // Default (no stress)
    if (stressDetected) {
      severityColor = '#1976D2'; // Stress detected
    }

    return (
      <TouchableOpacity
        style={[
          styles.card,
          { borderLeftColor: severityColor },
        ]}
        onPress={() => handleCardPress(item)}
        activeOpacity={0.9}
      >
        <View style={styles.cardContent}>
          {/* Icon with severity color */}
          <View style={[styles.iconContainer, { backgroundColor: `${severityColor}15` }]}>
            {stressDetected ? (
              <Icon name="water-drop" size={24} color={severityColor} />
            ) : (
              <Icon name="check-circle" size={24} color={severityColor} />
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
               {date}
            </Text>
            
            {/* Status indicator */}
            <View style={styles.statusBadgeContainer}>
              <Text style={[
                styles.statusBadgeText,
                { 
                  color: severityColor,
                  backgroundColor: `${severityColor}20`
                }
              ]}>
                {stressDetected ? 'Water Stress Detected' : 'No Stress'}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // Render loading
  const renderLoading = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#1976D2" />
      <Text style={styles.loadingText}>Loading water stress history...</Text>
    </View>
  );

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="search-off" size={80} color="#BDBDBD" />
      <Text style={styles.emptyTitle}>
        {searchQuery || getActiveFilterCount() > 0 ? 'No Matching Results' : 'No Water Stress History'}
      </Text>
      <Text style={styles.emptyText}>
        {searchQuery || getActiveFilterCount() > 0 
          ? 'Try a different search term or clear filters'
          : 'No water stress records found for your account.'}
      </Text>
      {(searchQuery || getActiveFilterCount() > 0) && (
        <TouchableOpacity 
          style={styles.clearButton}
          onPress={clearFilters}
        >
          <Text style={styles.clearButtonText}>Clear Search & Filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color="#333333" />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Water Stress History</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Icon name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by farmer name"
            value={searchQuery}
            onChangeText={handleSearch}
            placeholderTextColor="#999"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close" size={20} color="#666" />
            </TouchableOpacity>
          ) : null}
        </View>
        
        {/* Filter button */}
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <Icon name="filter-list" size={22} color="#fff" />
          {getActiveFilterCount() > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{getActiveFilterCount()}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Active Filters Bar */}
      {getActiveFilterCount() > 0 && (
        <View style={styles.activeFiltersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {searchQuery.trim() && (
              <View style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>Search: "{searchQuery}"</Text>
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Icon name="close" size={14} color="#666" />
                </TouchableOpacity>
              </View>
            )}
            
            {(fromDate || toDate) && (
              <View style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>
                  Date: {fromDate || 'Start'} - {toDate || 'End'}
                </Text>
                <TouchableOpacity onPress={() => {
                  setFromDate('');
                  setToDate('');
                }}>
                  <Icon name="close" size={14} color="#666" />
                </TouchableOpacity>
              </View>
            )}
            
            {activeFilters.stressStatus && (
              <View style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>
                  Status: {activeFilters.stressStatus === 'with_stress' ? 'With Stress' : 'No Stress'}
                </Text>
                <TouchableOpacity onPress={() => setActiveFilters(prev => ({...prev, stressStatus: null}))}>
                  <Icon name="close" size={14} color="#666" />
                </TouchableOpacity>
              </View>
            )}
            
            <TouchableOpacity style={styles.clearAllButton} onPress={clearFilters}>
              <Text style={styles.clearAllText}>Clear All</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {/* Results Count */}
      {!loading && stressData.length > 0 && (
        <View style={styles.resultsInfo}>
          <Text style={styles.resultsText}>
            Showing {filteredData.length} of {stressData.length} records
          </Text>
        </View>
      )}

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
                colors={['#1976D2']}
              />
            }
            ListFooterComponent={() => (
              <View style={styles.bottomSpacing} />
            )}
          />
        )}
      </View>

      {/* Filter Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Water Stress History</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Icon name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Date Range Filter */}
              {/* <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>
                  <Icon name="calendar-today" size={18} color="#333" /> Date Range
                </Text>
                
                <View style={styles.dateInputContainer}>
                  <View style={styles.dateInputGroup}>
                    <Text style={styles.dateLabel}>From Date</Text>
                    <TextInput
                      style={styles.dateInput}
                      placeholder="YYYY-MM-DD"
                      value={fromDate}
                      onChangeText={setFromDate}
                      placeholderTextColor="#999"
                    />
                    <Text style={styles.dateFormatHint}>Format: YYYY-MM-DD</Text>
                  </View>
                  
                  <View style={styles.dateInputGroup}>
                    <Text style={styles.dateLabel}>To Date</Text>
                    <TextInput
                      style={styles.dateInput}
                      placeholder="YYYY-MM-DD"
                      value={toDate}
                      onChangeText={setToDate}
                      placeholderTextColor="#999"
                    />
                    <Text style={styles.dateFormatHint}>Format: YYYY-MM-DD</Text>
                  </View>
                </View>
                
                <Text style={styles.filterHint}>
                  Leave empty for no date restriction
                </Text>
              </View> */}

              {/* Stress Status Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>
                  <Icon name="water-drop" size={18} color="#333" /> Stress Status
                </Text>
                
                <View style={styles.statusButtonsContainer}>
                  <TouchableOpacity 
                    style={[
                      styles.statusButton,
                      activeFilters.stressStatus === 'with_stress' && styles.statusButtonActive
                    ]}
                    onPress={() => setActiveFilters(prev => ({
                      ...prev,
                      stressStatus: prev.stressStatus === 'with_stress' ? null : 'with_stress'
                    }))}
                  >
                    <Icon 
                      name="water-drop" 
                      size={16} 
                      color={activeFilters.stressStatus === 'with_stress' ? '#fff' : '#1976D2'} 
                    />
                    <Text style={[
                      styles.statusButtonText,
                      activeFilters.stressStatus === 'with_stress' && styles.statusButtonTextActive
                    ]}>
                      With Stress
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[
                      styles.statusButton,
                      activeFilters.stressStatus === 'no_stress' && styles.statusButtonActive
                    ]}
                    onPress={() => setActiveFilters(prev => ({
                      ...prev,
                      stressStatus: prev.stressStatus === 'no_stress' ? null : 'no_stress'
                    }))}
                  >
                    <Icon 
                      name="check-circle" 
                      size={16} 
                      color={activeFilters.stressStatus === 'no_stress' ? '#fff' : '#4CAF50'} 
                    />
                    <Text style={[
                      styles.statusButtonText,
                      activeFilters.stressStatus === 'no_stress' && styles.statusButtonTextActive
                    ]}>
                      No Stress
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.modalButtonSecondary}
                onPress={clearFilters}
              >
                <Text style={styles.modalButtonTextSecondary}>Clear All</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalButtonPrimary}
                onPress={applyDateFilter}
              >
                <Text style={styles.modalButtonTextPrimary}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
    padding: 0,
  },
  filterButton: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: '#1976D2',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#D32F2F',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  activeFiltersContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  activeFilterText: {
    fontSize: 12,
    color: '#1976D2',
    marginRight: 6,
  },
  clearAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FFEBEE',
    borderRadius: 16,
  },
  clearAllText: {
    fontSize: 12,
    color: '#D32F2F',
    fontWeight: '500',
  },
  resultsInfo: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#F5F5F5',
  },
  resultsText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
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
  clearButton: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
  textContent: {
    flex: 1,
  },
  farmerName: {
    fontSize: 18,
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
    marginBottom: 8,
  },
  statusBadgeContainer: {
    alignSelf: 'flex-start',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 30,
  },
  // Modal Styles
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dateInputGroup: {
    flex: 1,
    marginRight: 10,
  },
  dateLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  dateInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dateFormatHint: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
    fontStyle: 'italic',
  },
  filterHint: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 6,
  },
  statusButtonsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  statusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  statusButtonActive: {
    backgroundColor: '#1976D2',
    borderColor: '#1976D2',
  },
  statusButtonText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 6,
    fontWeight: '500',
  },
  statusButtonTextActive: {
    color: '#fff',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  modalButtonSecondary: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 10,
  },
  modalButtonTextSecondary: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  modalButtonPrimary: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#1976D2',
    borderRadius: 10,
    alignItems: 'center',
    marginLeft: 10,
  },
  modalButtonTextPrimary: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default WaterStressHistory;