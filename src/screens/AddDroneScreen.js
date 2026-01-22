import React, { useState, useContext } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { addDrone } from '../api/api';
import { AuthContext } from '../../App'; // Import the global AuthContext

const AddDroneScreen = () => {
    const navigation = useNavigation();
    const { adminId } = useContext(AuthContext); // Get adminId from global context
    const [name, setName] = useState('');
    const [range, setRange] = useState('');
    const [capacity, setCapacity] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAddDrone = async () => {
        if (!name || !range || !capacity) {
            Alert.alert('Error', 'Please fill all fields.');
            return;
        }

        // Ensure adminId is available before attempting to add the drone
        if (!adminId) {
            Alert.alert('Error', 'Admin ID is not available. Please try logging in again.');
            return;
        }

        setLoading(true);

        try {
            // Data to be sent to the API, including the admin_id
            const droneData = {
                name: name,
                range: parseFloat(range),
                capacity: parseFloat(capacity),
                isAssigned: 0, // Drones are unassigned by default
                admin_id: adminId,
            };

            // Calling the centralized API function
            const response = await addDrone(droneData);
            Alert.alert('Success', response.message);
            
            // Navigate back after a slight delay for a better user experience
            setTimeout(() => {
                navigation.goBack();
            }, 2000);
        } catch (error) {
            // Alert the user with the error message from the API function
            console.error('Add drone error:', error);
            Alert.alert('Error', error.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Add New Drone</Text>
            <TextInput
                style={styles.input}
                placeholder="Name"
                placeholderTextColor={"black"}
                value={name}
                onChangeText={setName}
            />
            <TextInput
                style={styles.input}
                placeholder="Range"
                placeholderTextColor={"black"}
                value={range}
                onChangeText={setRange}
                keyboardType="numeric"
            />
            <TextInput
                style={styles.input}
                placeholder="Capacity"
                placeholderTextColor={"black"}
                value={capacity}
                onChangeText={setCapacity}
                keyboardType="numeric"
            />
            <TouchableOpacity
                style={styles.addButton}
                onPress={handleAddDrone}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.addButtonText}>Add Drone</Text>
                )}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#f0f4f7',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 30,
        color: '#333',
    },
    input: {
        width: '80%',
        height: 50,
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 18,
        backgroundColor: '#fff',
    },
    addButton: {
        width: '50%',
        backgroundColor: '#3498db',
        shadowColor: '#3498db',
        padding: 10,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 15,
    },
    addButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default AddDroneScreen;