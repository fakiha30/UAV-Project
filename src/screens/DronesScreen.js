import React, { useState, useEffect, useLayoutEffect, useContext } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, Alert, ActivityIndicator, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { AuthContext } from '../../App';
import { getDronesByAdminId, deleteDrone } from '../api/api';

const DronesScreen = ({ navigation, route }) => {
    const { adminId } = useContext(AuthContext);
    const [drones, setDrones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchDrones = async () => {
        if (!adminId) {
            console.warn("Admin ID not available yet. Skipping fetch.");
            setLoading(false);
            return;
        }

        console.log("Fetching drones for Admin ID:", adminId);
        setRefreshing(true);
        try {
            const fetchedDrones = await getDronesByAdminId(adminId);
            setDrones(fetchedDrones);
        } catch (error) {
            console.error('Failed to fetch drones:', error);
            Alert.alert('Error', 'Failed to load drones. Please try again.');
        } finally {
            setRefreshing(false);
            setLoading(false);
        }
    };

    // ✅ Route params check for refresh
    useEffect(() => {
        if (route.params?.refresh) {
            fetchDrones();
            // Reset params
            navigation.setParams({ refresh: false });
        }
    }, [route.params]);

    // Refreshes data when the screen comes into focus
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            fetchDrones();
        });
        return unsubscribe;
    }, [navigation, adminId]);

    // Setup header buttons and title
    useLayoutEffect(() => {
        navigation.setOptions({
            headerTitle: () => (
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Drones</Text>
                </View>
            ),
            headerStyle: {
                backgroundColor: '#f8f8f8',
                shadowColor: 'transparent',
                elevation: 0,
            },
            headerLeft: () => (
                <TouchableOpacity style={styles.iconContainer} onPress={() => navigation.navigate('Profile')}>
                    <Icon name="bars" size={24} style={styles.headerIcon} />
                </TouchableOpacity>
            ),
            headerRight: () => (
                <TouchableOpacity style={styles.iconContainer} onPress={fetchDrones}>
                    <Icon name="refresh" size={24} style={styles.headerIcon} />
                </TouchableOpacity>
            ),
        });
    }, [navigation, adminId]);

    const handleDelete = async (droneId, droneName, isAssigned) => {
        // ✅ Check if drone is assigned
        if (isAssigned) {
            Alert.alert(
                'Cannot Delete',
                `Cannot delete "${droneName}" because it is currently assigned to a farmer.`,
                [{ text: 'OK', style: 'default' }]
            );
            return;
        }

        Alert.alert(
            'Delete Drone',
            `Are you sure you want to delete "${droneName}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    onPress: async () => {
                        try {
                            await deleteDrone(droneId);
                            Alert.alert('Success', `Drone "${droneName}" deleted successfully.`);
                            fetchDrones();
                        } catch (error) {
                            console.log('Deletion Error:', error);
                            Alert.alert('Error', error.message || 'Failed to delete drone. Please try again.');
                        }
                    },
                },
            ],
            { cancelable: false }
        );
    };

    const renderDroneItem = ({ item }) => {
        // Check assignment status
        const isAssigned = item.isAssigned && item.isAssigned !== 0 && item.isAssigned !== '0';
        
        const assignmentText = isAssigned ? 'Assigned' : 'Unassigned';
        const assignmentColor = isAssigned ? '#e74c3c' : '#2ecc71'; 

        return (
            <View style={[styles.droneItem, { borderLeftColor: assignmentColor }]}>
                <View style={styles.droneDetails}>
                    <Text style={styles.droneModel}>{item.name}</Text>
                    
                    {/* Display assignment status as a badge */}
                    <Text style={[styles.assignmentBadge, { backgroundColor: assignmentColor }]}>
                        {assignmentText}
                    </Text>

                    <Text style={styles.droneInfo}>Capacity: {item.capacity}ml</Text>
                    <Text style={styles.droneInfo}>Range: {item.range}km</Text>
                    
                    {/* ✅ Show warning if assigned */}
                    {/* {isAssigned && (
                        <View style={styles.warningContainer}>
                            <Icon name="info-circle" size={14} color="#FF9800" />
                            <Text style={styles.warningText}>
                                Currently assigned to a farmer
                            </Text>
                        </View>
                    )} */}
                </View>
                
                {/* ✅ Delete button - DISABLED if drone is assigned */}
                <TouchableOpacity 
                    onPress={() => handleDelete(item.id, item.name, isAssigned)}
                    style={[
                        styles.deleteButton,
                        isAssigned && styles.deleteButtonDisabled  // Disabled style
                    ]}
                    disabled={isAssigned}  // Disable button if assigned
                >
                    <Icon 
                        name="trash" 
                        size={20} 
                        color={isAssigned ? "#BDBDBD" : "#D32F2F"}  // Gray if disabled
                    />
                </TouchableOpacity>
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.centeredContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={styles.loadingText}>Loading Drones...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.titleContainer}>
                <Text style={styles.listTitle}>My UAVs</Text>
                {/* <Text style={styles.listSubtitle}>
                    Note: Only unassigned drones can be deleted
                </Text> */}
            </View>
            {drones.length > 0 ? (
                <FlatList
                    data={drones}
                    renderItem={renderDroneItem}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContent}
                    onRefresh={fetchDrones}
                    refreshing={refreshing}
                />
            ) : (
                <View style={styles.centeredContainer}>
                    <Text style={styles.emptyText}>No drones found.</Text>
                    <Text style={styles.emptyTextHint}>Tap the '+' button to add a new drone.</Text>
                </View>
            )}
            <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate('AddDrone')}
            >
                <Icon name="plus" size={28} color="#fff" />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f4f7',
    },
    centeredContainer: {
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
    emptyText: {
        fontSize: 18,
        color: 'gray',
        textAlign: 'center',
    },
    emptyTextHint: {
        fontSize: 14,
        color: '#999',
        marginTop: 5,
        textAlign: 'center',
    },
    // Header styles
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
    // List and item styles
    titleContainer: {
        paddingHorizontal: 20,
        paddingTop: 15,
        paddingBottom: 10,
    },
    listTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    listSubtitle: {
        fontSize: 12,
        color: '#FF9800',
        marginTop: 4,
        fontStyle: 'italic',
    },
    listContent: {
        paddingVertical: 10,
    },
    droneItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        backgroundColor: '#fff',
        padding: 20,
        marginHorizontal: 15,
        marginVertical: 8,
        borderRadius: 15,
        borderLeftWidth: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    droneDetails: {
        flex: 1,
    },
    droneModel: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    assignmentBadge: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#fff',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 15,
        alignSelf: 'flex-start',
        marginBottom: 8,
    },
    droneInfo: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    warningContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        backgroundColor: '#FFF3E0',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    warningText: {
        fontSize: 11,
        color: '#FF9800',
        marginLeft: 4,
        fontStyle: 'italic',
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
    deleteButtonDisabled: {
        backgroundColor: '#F5F5F5',
        shadowOpacity: 0.1,
        elevation: 1,
    },
    addButton: {
        position: "absolute",
        bottom: 25,
        right: 25,
        backgroundColor: "#2196F3",
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: "center",
        alignItems: "center",
        elevation: 8,
    },
});

export default DronesScreen;