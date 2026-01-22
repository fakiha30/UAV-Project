// // import React, { useState, useEffect, useContext } from 'react';
// // import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
// // import { useNavigation } from '@react-navigation/native';
// // import Icon from 'react-native-vector-icons/FontAwesome';
// // import { AuthContext } from '../../App';
// // import { getFarmersByAdminId, deleteFarmer } from '../api/api';

// // const FarmersScreen = () => {
// //     const navigation = useNavigation();
// //     const { adminId } = useContext(AuthContext);
// //     const [farmers, setFarmers] = useState([]);
// //     const [loading, setLoading] = useState(true);

// //     const fetchFarmers = async () => {
// //         try {
// //             if (!adminId) {
// //                 Alert.alert('Error', 'Admin ID not found.');
// //                 return;
// //             }
// //             const data = await getFarmersByAdminId(adminId);
// //             console.log("Fetched farmers:", data); // Check drone_name here
// //             setFarmers(data);
// //         } catch (error) {
// //             console.error('Error fetching farmers:', error);
// //             Alert.alert('Error', 'Could not fetch farmers. Check your connection.');
// //         } finally {
// //             setLoading(false);
// //         }
// //     };

// //     useEffect(() => {
// //         const unsubscribe = navigation.addListener('focus', fetchFarmers);
// //         return unsubscribe;
// //     }, [navigation]);

// //     const handleDeleteFarmer = async (farmerId, droneId) => {
// //         try {
// //             await deleteFarmer(farmerId);
// //             Alert.alert('Deleted', 'Farmer deleted successfully.');
// //             setFarmers(farmers.filter(f => f.id !== farmerId));
// //         } catch (error) {
// //             Alert.alert('Error', 'Failed to delete farmer.');
// //             console.error(error);
// //         }
// //     };


// //     const renderFarmer = ({ item }) => (

    
// //         <TouchableOpacity
// //             style={styles.card}
// //             onPress={() => navigation.navigate('Geofence', { farmer: item })}
// //         >

// //             <View style={styles.cardLeft}>
// //                 <Text style={styles.username}>Farmer: {item.name}</Text>
// //                 <Text style={styles.detail}>Registered: {item.date_registered}</Text>
// //                 <Text style={styles.detail}>Drone: {item.drone_name || 'No Drone Assigned'}</Text>
// //             </View>
// //             <TouchableOpacity onPress={() => handleDeleteFarmer(item.id, item.drone_id)}>
// //                 <Icon name="trash" size={20} color="red" />
// //             </TouchableOpacity>
// //         </TouchableOpacity>
// //     );

// //     if (loading) return <ActivityIndicator size="large" color="#2196F3" style={{ flex: 1 }} />;

// //     return (
// //         <View style={styles.container}>
// //             <Text style={styles.heading}>Farmers</Text>
// //             <FlatList
// //                 data={farmers}
// //                 keyExtractor={item => item.id.toString()}
// //                 renderItem={renderFarmer}
// //                 ListEmptyComponent={<Text style={styles.empty}>No farmers found.</Text>}
// //             />
// //             <TouchableOpacity
// //                 style={styles.addButton}
// //                 onPress={() => navigation.navigate('AddFarmer', { adminId })}
// //             >
// //                 <Icon name="plus" size={24} color="#fff" />
// //             </TouchableOpacity>
// //         </View>
// //     );
// // };

// // export default FarmersScreen;

// // const styles = StyleSheet.create({
// //     container: { flex: 1, padding: 10, backgroundColor: '#f8f9fa' },
// //     card: {
// //         flexDirection: 'row',
// //         justifyContent: 'space-between',
// //         alignItems: 'center',
// //         backgroundColor: '#fff',
// //         padding: 15,
// //         borderRadius: 10,
// //         marginVertical: 6,
// //         elevation: 3,
// //     },
// //     cardLeft: { flexDirection: 'column' },
// //     username: { fontSize: 18, fontWeight: 'bold', color: '#333' },
// //     detail: { fontSize: 15, color: '#555' },
// //     empty: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#888' },
// //     addButton: {
// //         position: 'absolute',
// //         bottom: 30,
// //         right: 30,
// //         backgroundColor: '#2196F3',
// //         width: 60,
// //         height: 60,
// //         borderRadius: 30,
// //         justifyContent: 'center',
// //         alignItems: 'center',
// //         elevation: 5,
// //     },
// //       heading: {
// //     fontSize: 30,
// //     fontWeight: 'bold',
// //     marginTop: 25,
// //     marginBottom: 10,
// //     color: 'black',
// //     textAlign: 'left',
// //   },
// // });


// import React, { useState, useEffect, useContext, useLayoutEffect } from 'react';
// import { 
//   StyleSheet, 
//   Text, 
//   View, 
//   FlatList, 
//   TouchableOpacity, 
//   ActivityIndicator, 
//   Alert,
//   SafeAreaView,
//   RefreshControl 
// } from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// import Icon from 'react-native-vector-icons/FontAwesome'; // ✅ Same icon library as DronesScreen
// import { AuthContext } from '../../App';
// import { getFarmersByAdminId, deleteFarmer ,unAssignDrone} from '../api/api';

// const FarmersScreen = ({ navigation }) => {
//     const { adminId } = useContext(AuthContext);
//     const [farmers, setFarmers] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [refreshing, setRefreshing] = useState(false);

//     // ✅ EXACT SAME HEADER SETUP AS DRONESSCREEN
//     useLayoutEffect(() => {
//         navigation.setOptions({
//             headerTitle: () => (
//                 <View style={styles.headerTitleContainer}>
//                     <Text style={styles.headerTitle}>Farmers</Text>
//                 </View>
//             ),
//             headerStyle: {
//                 backgroundColor: '#f8f8f8',
//                 shadowColor: 'transparent',
//                 elevation: 0,
//             },
//             headerLeft: () => (
//                 <TouchableOpacity 
//                     style={styles.iconContainer} 
//                     onPress={() => navigation.navigate('Profile')}
//                 >
//                     <Icon name="bars" size={24} style={styles.headerIcon} />
//                 </TouchableOpacity>
//             ),
//             headerRight: () => (
//                 <TouchableOpacity 
//                     style={styles.iconContainer} 
//                     onPress={fetchFarmers}
//                 >
//                     <Icon name="refresh" size={24} style={styles.headerIcon} />
//                 </TouchableOpacity>
//             ),
//         });
//     }, [navigation, adminId]);

//     const fetchFarmers = async () => {
//         setRefreshing(true);
//         try {
//             if (!adminId) {
//                 Alert.alert('Error', 'Admin ID not found.');
//                 return;
//             }
//             const data = await getFarmersByAdminId(adminId);
//             console.log("Fetched farmers:", data);
//             setFarmers(data);
//         } catch (error) {
//             console.error('Error fetching farmers:', error);
//             Alert.alert('Error', 'Could not fetch farmers. Check your connection.');
//         } finally {
//             setLoading(false);
//             setRefreshing(false);
//         }
//     };

//     useEffect(() => {
//         const unsubscribe = navigation.addListener('focus', fetchFarmers);
//         return unsubscribe;
//     }, [navigation]);

// const handleDeleteFarmer = async (farmerId, droneId) => {
//   Alert.alert(
//     'Delete Farmer',
//     'Are you sure you want to delete this farmer?',
//     [
//       { text: 'Cancel', style: 'cancel' },
//       {
//         text: 'Delete',
//         onPress: async () => {
//           try {
//             setRefreshing(true);

//             // ✅ STEP 1: Unassign drone if assigned
//             if (droneId) {
//               await unAssignDrone(droneId); // call your API
//             }

//             // ✅ STEP 2: Delete farmer
//             const result = await deleteFarmer(farmerId);

//             Alert.alert('✅ Success', result.message || 'Farmer deleted successfully!');

//             // ✅ Update local state
//             setFarmers(farmers.filter(f => f.id !== farmerId));

//           } catch (error) {
//             Alert.alert('❌ Error', error.message || 'Failed to delete farmer.');
//             console.error(error);
//           } finally {
//             setRefreshing(false);
//           }
//         },
//       },
//     ],
//     { cancelable: false }
//   );
// };

//     const renderFarmer = ({ item }) => (
//         <TouchableOpacity
//             style={styles.card}
//             onPress={() => navigation.navigate('Geofence', { farmer: item })}
//         >
//             <View style={styles.cardLeft}>
//                 <Text style={styles.username}>Farmer: {item.name}</Text>
//                 <Text style={styles.detail}>Registered: {item.date_registered}</Text>
//                 <Text style={styles.detail}>Drone: {item.drone_name || 'No Drone Assigned'}</Text>
//             </View>
//             <TouchableOpacity 
//                 style={styles.deleteButton}
//                 onPress={() => handleDeleteFarmer(item.id, item.drone_id)}
//             >
//                 <Icon name="trash" size={20} color="#D32F2F" />
//             </TouchableOpacity>
//         </TouchableOpacity>
//     );

//     if (loading && !refreshing) {
//         return (
//             <SafeAreaView style={styles.safeArea}>
//                 <View style={styles.loadingContainer}>
//                     <ActivityIndicator size="large" color="#2196F3" />
//                     <Text style={styles.loadingText}>Loading Farmers...</Text>
//                 </View>
//             </SafeAreaView>
//         );
//     }

//     return (
//         <SafeAreaView style={styles.safeArea}>
//             <View style={styles.container}>
//                 <FlatList
//                     data={farmers}
//                     keyExtractor={item => item.id.toString()}
//                     renderItem={renderFarmer}
//                     refreshControl={
//                         <RefreshControl
//                             refreshing={refreshing}
//                             onRefresh={fetchFarmers}
//                             colors={['#2196F3']}
//                         />
//                     }
//                     ListEmptyComponent={
//                         <View style={styles.emptyContainer}>
//                             <Icon name="user-times" size={60} color="#BDBDBD" />
//                             <Text style={styles.emptyText}>No farmers found</Text>
//                             <Text style={styles.emptyTextHint}>Tap the + button to add a new farmer</Text>
//                         </View>
//                     }
//                     contentContainerStyle={styles.listContent}
//                 />
//                 <TouchableOpacity
//                     style={styles.addButton}
//                     onPress={() => navigation.navigate('AddFarmer', { adminId })}
//                 >
//                     <Icon name="plus" size={28} color="#fff" />
//                 </TouchableOpacity>
//             </View>
//         </SafeAreaView>
//     );
// };

// const styles = StyleSheet.create({
//     safeArea: {
//         flex: 1,
//         backgroundColor: '#FFFFFF',
//     },
//     // ✅ EXACT SAME HEADER STYLES AS DRONESSCREEN
//     headerTitleContainer: {
//         alignItems: 'center',
//         justifyContent: 'center',
//     },
//     headerTitle: {
//         fontSize: 18,
//         fontWeight: 'bold',
//         color: '#333',
//     },
//     iconContainer: {
//         paddingHorizontal: 15,
//     },
//     headerIcon: {
//         color: '#333',
//     },
//     container: { 
//         flex: 1, 
//         backgroundColor: '#f0f4f7',
//     },
//     loadingContainer: {
//         flex: 1,
//         justifyContent: 'center',
//         alignItems: 'center',
//         padding: 20,
//     },
//     loadingText: {
//         fontSize: 16,
//         marginTop: 10,
//         color: '#666',
//     },
//     listContent: {
//         paddingVertical: 10,
//     },
//     card: {
//         flexDirection: 'row',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         backgroundColor: '#fff',
//         padding: 20,
//         marginHorizontal: 15,
//         marginVertical: 8,
//         borderRadius: 15,
//         borderLeftWidth: 5,
//         borderLeftColor: '#2196F3',
//         shadowColor: '#000',
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.1,
//         shadowRadius: 4,
//         elevation: 3,
//     },
//     cardLeft: { 
//         flex: 1,
//         flexDirection: 'column' 
//     },
//     username: { 
//         fontSize: 18, 
//         fontWeight: 'bold', 
//         color: '#333',
//         marginBottom: 8,
//     },
//     detail: { 
//         fontSize: 14, 
//         color: '#666',
//         marginTop: 2,
//     },
//     deleteButton: {
//         backgroundColor: '#fff',
//         padding: 10,
//         borderRadius: 50,
//         justifyContent: 'center',
//         alignItems: 'center',
//         width: 40,
//         height: 40,
//         marginLeft: 10,
//         shadowColor: '#000',
//         shadowOffset: { width: 0, height: 1 },
//         shadowOpacity: 0.2,
//         shadowRadius: 1,
//         elevation: 2,
//     },
//     emptyContainer: {
//         alignItems: 'center',
//         paddingVertical: 50,
//     },
//     emptyText: {
//         fontSize: 18,
//         color: 'gray',
//         textAlign: 'center',
//         marginTop: 15,
//     },
//     emptyTextHint: {
//         fontSize: 14,
//         color: '#999',
//         marginTop: 5,
//         textAlign: 'center',
//     },
//     addButton: {
//         position: 'absolute',
//         bottom: 25,
//         right: 25,
//         backgroundColor: '#2196F3',
//         width: 60,
//         height: 60,
//         borderRadius: 30,
//         justifyContent: 'center',
//         alignItems: 'center',
//         elevation: 8,
//     },
// });

// export default FarmersScreen;

import React, { useState, useEffect, useContext, useLayoutEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert,
  SafeAreaView,
  RefreshControl 
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { AuthContext } from '../../App';
import { getFarmersByAdminId, deleteFarmer, getDronesByAdminId } from '../api/api';

const FarmersScreen = ({ navigation }) => {
    const { adminId } = useContext(AuthContext);
    const [farmers, setFarmers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useLayoutEffect(() => {
        navigation.setOptions({
            headerTitle: () => (
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Farmers</Text>
                </View>
            ),
            headerStyle: {
                backgroundColor: '#f8f8f8',
                shadowColor: 'transparent',
                elevation: 0,
            },
            headerLeft: () => (
                <TouchableOpacity 
                    style={styles.iconContainer} 
                    onPress={() => navigation.navigate('Profile')}
                >
                    <Icon name="bars" size={24} style={styles.headerIcon} />
                </TouchableOpacity>
            ),
             headerRight: () => (
                 <TouchableOpacity 
                    style={styles.iconContainer} 
                    onPress={fetchFarmers}
                >
                    <Icon name="refresh" size={24} style={styles.headerIcon} />
                </TouchableOpacity>
            ),
        });
    }, [navigation, adminId]);

    // ✅ Function to fetch drones and update farmer drone names
    const fetchDronesAndUpdateFarmers = async (farmersList) => {
        try {
            if (!adminId) return farmersList;
            
            // Fetch all drones
            const drones = await getDronesByAdminId(adminId);
            
            // Map drone names to farmers
            const updatedFarmers = farmersList.map(farmer => {
                if (farmer.drone_id) {
                    const assignedDrone = drones.find(drone => drone.id === farmer.drone_id);
                    return {
                        ...farmer,
                        drone_name: assignedDrone ? assignedDrone.name : 'No Drone'
                    };
                }
                return {
                    ...farmer,
                    drone_name: 'No Drone'
                };
            });
            
            return updatedFarmers;
        } catch (error) {
            console.error('Error fetching drones for farmers:', error);
            return farmersList;
        }
    };

    const fetchFarmers = async () => {
        setRefreshing(true);
        try {
            if (!adminId) {
                Alert.alert('Error', 'Admin ID not found.');
                return;
            }
            
            console.log(`Fetching farmers for admin: ${adminId}`);
            const data = await getFarmersByAdminId(adminId);
            
            // ✅ Update farmers with drone names
            const farmersWithDroneNames = await fetchDronesAndUpdateFarmers(data);
            
            console.log('Farmers with drone names:', farmersWithDroneNames);
            
            setFarmers(farmersWithDroneNames);
        } catch (error) {
            console.error('Error fetching farmers:', error);
            Alert.alert('Error', 'Could not fetch farmers. Check your connection.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // ✅ Use useFocusEffect for better screen refresh
    useFocusEffect(
        React.useCallback(() => {
            fetchFarmers();
        }, [adminId])
    );

    const handleDeleteFarmer = async (farmerId, event) => {
        event && event.stopPropagation();
        
        Alert.alert(
            'Delete Farmer',
            'Are you sure you want to delete this farmer?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    onPress: async () => {
                        try {
                            await deleteFarmer(farmerId);
                            Alert.alert('Success', 'Farmer deleted successfully.');
                            setFarmers(farmers.filter(f => f.id !== farmerId));
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete farmer.');
                            console.error(error);
                        }
                    },
                },
            ]
        );
    };

    const handleCardPress = (farmer) => {
        console.log('Farmer card pressed:', farmer);
        navigation.navigate('Geofence', { 
            farmer,
            onGoBack: fetchFarmers // ✅ Callback function pass karein
        });
    };

    const renderFarmer = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => handleCardPress(item)}
            activeOpacity={0.7}
        >
            {/* Left Content - Farmer Info */}
            <View style={styles.cardLeft}>
                <View style={styles.farmerHeader}>
                    <Icon name="user" size={20} color="#007AFF" style={styles.userIcon} />
                    <Text style={styles.farmerName}>{item.name || 'Unknown'}</Text>
                </View>
                
                <View style={styles.farmerDetails}>
                    <View style={styles.detailRow}>
                        <Icon name="calendar" size={14} color="#666" />
                        <Text style={styles.farmerDate}>
                            {item.date_registered || 'No date'}
                        </Text>
                    </View>
                    
                    {/* ✅ Always show drone status */}
                    <View style={styles.detailRow}>

                        <Icon name="plane" size={14} color="#666" />
                        
                        <Text style={[
                            styles.farmerDrone,
                            { color: item.drone_name ? "#4CAF50" : "#FF9800" }
                        ]}>
                            {item.drone_name || 'No Drone'}
                            {/* {item.drone_id && ` (ID: ${item.drone_id})`} */}
                        </Text>
                    </View>
                </View>
            </View>
            
            {/* Right Content - Delete Button */}
            <TouchableOpacity 
                style={styles.deleteButton}
                onPress={(e) => handleDeleteFarmer(item.id, e)}
                activeOpacity={0.8}
            >
                <Icon name="trash" size={18} color="#FF3B30" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    if (loading && !refreshing) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Loading Farmers...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {/* Statistics Card */}
                {/* <View style={styles.statsCard}>
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{farmers.length}</Text>
                        <Text style={styles.statLabel}>Total Farmers</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>
                            {farmers.filter(f => f.drone_id).length}
                        </Text>
                        <Text style={styles.statLabel}>With Drone</Text>
                    </View>
                </View> */}

                <FlatList
                    data={farmers}
                    keyExtractor={item => item.id ? item.id.toString() : Math.random().toString()}
                    renderItem={renderFarmer}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={fetchFarmers}
                            colors={['#007AFF']}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Icon name="users" size={60} color="#CCCCCC" />
                            <Text style={styles.emptyText}>No farmers found</Text>
                            <Text style={styles.emptySubText}>
                                Add a new farmer using the + button
                            </Text>
                        </View>
                    }
                    contentContainerStyle={styles.listContent}
                />
                
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => navigation.navigate('AddFarmer', {
                        onGoBack: fetchFarmers // ✅ Callback pass karein
                    })}
                    activeOpacity={0.8}
                >
                    <Icon name="plus" size={24} color="#FFFFFF" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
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
    iconContainer: {
        paddingHorizontal: 15,
    },
    headerIcon: {
        color: '#333',
    },
    container: { 
        flex: 1, 
        backgroundColor: '#F5F5F7',
    },
    statsCard: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        margin: 15,
        padding: 15,
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#007AFF',
    },
    statLabel: {
        fontSize: 12,
        color: '#666',
        marginTop: 5,
    },
    statDivider: {
        width: 1,
        backgroundColor: '#eee',
        marginHorizontal: 10,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        fontSize: 16,
        marginTop: 10,
        color: '#666',
    },
    listContent: {
        paddingHorizontal: 15,
        paddingBottom: 20,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#FFFFFF',
        padding: 16,
        marginBottom: 12,
        borderRadius: 12,
        borderLeftWidth: 5,
        borderLeftColor: '#007AFF',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    cardLeft: {
        flex: 1,
        marginRight: 10,
    },
    farmerHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    userIcon: {
        marginRight: 10,
    },
    farmerName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    farmerDetails: {
        marginLeft: 30,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    farmerDate: {
        fontSize: 14,
        color: '#666',
        marginLeft: 8,
    },
    farmerDrone: {
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 8,
    },
    deleteButton: {
        backgroundColor: '#FFEBEE',
        padding: 10,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        width: 40,
        height: 40,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 30,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#666',
        marginTop: 15,
        textAlign: 'center',
    },
    emptySubText: {
        fontSize: 14,
        color: '#999',
        marginTop: 5,
        textAlign: 'center',
    },
    addButton: {
        position: 'absolute',
        bottom: 25,
        right: 25,
        backgroundColor: '#007AFF',
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
});

export default FarmersScreen;