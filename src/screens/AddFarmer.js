import React, { useState, useEffect, useContext } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import { AuthContext } from '../../App';

// ✅ Backend base URL
// const BASE_URL = 'http://10.227.107.101:5000';
// const BASE_URL = "http://172.16.124.128:5000";
const BASE_URL="http://10.31.65.101:5000";

// ✅ Hardcoded Credentials (Hardcode yahan define karein)
const HARDCODED_PASSWORD = 'farmer123';


// ✅ Helper: format date as YYYY-MM-DD
const getFormattedDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// ✅ API Calls
// const getDronesByAdminId = async (adminId) => {
//   try {
//     const response = await fetch(`${BASE_URL}/getDrones/${adminId}`);
//     const data = await response.json();
//     return data;
//   } catch (error) {
//     throw new Error('Failed to fetch drones');
//   }
// };

const createFarmer = async (farmerData) => {
  try {
    const response = await fetch(`${BASE_URL}/createFarmer/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(farmerData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create farmer');
    }

    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

const AddFarmer = () => {
  const navigation = useNavigation();
  const { adminId } = useContext(AuthContext);

  const [name, setName] = useState('');
  const [username,setUsername]=useState('');
  const [droneId, setDroneId] = useState('');
  const [drones, setDrones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingDrones, setLoadingDrones] = useState(true);

  // ✅ Fetch unassigned drones for admin
  // useEffect(() => {
  //   const fetchDrones = async () => {
  //     if (!adminId) return;

  //     try {
  //       setLoadingDrones(true);
  //       const allDrones = await getDronesByAdminId(adminId);

  //       console.log('Fetched drones:', allDrones); // ✅ Debug log

  //       // ✅ FIX: filter for unassigned drones (false or 0)
  //       const unassigned = allDrones.filter((drone) => !drone.isAssigned);

  //       setDrones(unassigned);
  //       setDroneId(unassigned.length > 0 ? unassigned[0].id.toString() : '');
  //     } catch (err) {
  //       Alert.alert('Error', 'Unable to load drones. Please try again.');
  //     } finally {
  //       setLoadingDrones(false);
  //     }
  //   };

  //   fetchDrones();
  // }, [adminId]);

  // ✅ Submit new farmer
  const handleSubmit = async () => {
    if (!name || !username) {
      Alert.alert('Missing Information', 'Please enter farmer name and select a drone.');
      return;
    }

    if (!adminId) {
      Alert.alert('Error', 'Admin ID missing. Please log in again.');
      return;
    }

    // if (drones.length === 0) {
    //   Alert.alert('No Drones', 'Cannot create farmer: No unassigned drones available.');
    //   return;
    // }

    const farmerData = {
      name,
      username,  // Hardcoded username
      password:HARDCODED_PASSWORD,
      date_registered: getFormattedDate(),
      admin_id: adminId,
      drone_id: parseInt(droneId, 10),
    };

    try {
      setLoading(true);
      await createFarmer(farmerData);

      Alert.alert('Success', 'Farmer created successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to create farmer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.content}>
          <Text style={styles.title}>Create Farmer</Text>

          <TextInput
            style={styles.input}
            placeholder="Full Name"
            value={name}
            onChangeText={setName}
            placeholderTextColor="#666"
          />

            <TextInput
            style={styles.input}
            placeholder="username"
            value={username}
            onChangeText={setUsername}
            placeholderTextColor="#666"
          />

          {/* <Text style={styles.assignText}>Assign Drone</Text>

          <View style={styles.pickerContainer}>
            {loadingDrones ? (
              <ActivityIndicator size="small" color="#3498db" />
            ) : drones.length > 0 ? (
              <Picker
                selectedValue={droneId}
                onValueChange={(itemValue) => setDroneId(itemValue)}
                style={styles.picker}
                dropdownIconColor="#666"
              >
                {drones.map((drone) => (
                  <Picker.Item
                    key={drone.id}
                    label={`${drone.name}`}
                    value={drone.id.toString()}
                  />
                ))}
              </Picker>
            ) : (
              <Text style={styles.noDronesText}>No unassigned drones available.</Text>
            )}
          </View> */}
        </View>

        <TouchableOpacity
          style={[
            styles.createButton,
            // (loading || loadingDrones || drones.length === 0 || !name) && { backgroundColor: '#95a5a6' },
          ]}
          onPress={handleSubmit}
          // disabled={loading || loadingDrones || drones.length === 0 || !name}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Create</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// ✅ Styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f7' },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  content: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 25,
    color: '#2c3e50',
  },
  input: {
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    color: '#333',
  },
  assignText: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginBottom: 8, 
    color: '#333' 
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    backgroundColor: '#f8f8f8',
    marginBottom: 20,
  },
  picker: { 
    color: '#333' 
  },
  noDronesText: { 
    padding: 12, 
    color: '#666', 
    textAlign: 'center' 
  },
  infoBox: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginTop: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  boldText: {
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  createButton: {
    backgroundColor: '#3498db',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: '#3498db',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  buttonText: { 
    color: '#fff', 
    fontWeight: 'bold', 
    fontSize: 18 
  },
});

export default AddFarmer;



