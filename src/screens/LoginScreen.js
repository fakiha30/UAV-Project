
import React, { useState, useContext } from 'react';
import { 
    StyleSheet, 
    Text, 
    View, 
    TextInput, 
    TouchableOpacity, 
    Alert, 
    ActivityIndicator 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authenticateAdmin, authenticateFarmer } from '../api/api';
import { AuthContext } from '../../App';
import Icon from 'react-native-vector-icons/MaterialIcons';

const LoginScreen = () => {
    const navigation = useNavigation();
    const { setAdminId } = useContext(AuthContext);
    const [role, setRole] = useState('admin');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Error', 'Please enter both username and password.');
            return;
        }

        setLoading(true);
        try {
            let response;
            if (role === 'admin') {
                response = await authenticateAdmin(username, password);
            } else {
                response = await authenticateFarmer(username, password);
            }
            
            console.log('Login API Response:', response);

            if (response.message === 'Login successful' && (response.admin || response.farmer)) {
                if (role === 'admin') {
                    const adminData = response.admin;
                    
                    // 1. Set the adminId in the global state
                    setAdminId(adminData.id);
                    
                    // 2. Save admin data to AsyncStorage for ProfileScreen
                    await AsyncStorage.setItem('adminData', JSON.stringify(adminData));
                    console.log('Admin data saved to AsyncStorage:', adminData);
                    
                    // 3. Navigate to Main (Tab Navigator)
                    navigation.reset({
                        index: 0,
                        routes: [{
                            name: 'Main',
                            state: {
                                routes: [{
                                    name: 'Drones'
                                }]
                            }
                        }]
                    });
                    
                } else if (role === 'farmer') {
                    const farmerData = response.farmer;
                    
                    // Save farmer data if needed
                    await AsyncStorage.setItem('farmerData', JSON.stringify(farmerData));
                    
                    navigation.navigate('FarmerScreen', { farmerId: farmerData.id });
                }
                
                // Clear login form
                setUsername('');
                setPassword('');
                
            } else {
                Alert.alert('Login Failed', response.message || 'An unknown error occurred.');
            }
        } catch (error) {
            console.error('Login error:', error.message);
            Alert.alert('Login Failed', 'Network or server issue.');
        } finally {
            setLoading(false);
        }
    };

    const handleRegistrationNavigation = () => {
        navigation.navigate('Register', { userRole: role });
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    // Optional: For testing - Check stored data
    const checkStoredData = async () => {
        try {
            const stored = await AsyncStorage.getItem('adminData');
            console.log('Stored admin data:', stored);
        } catch (error) {
            console.error('Error reading storage:', error);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Login</Text>
            
            {/* Role Selector (Optional - Uncomment if needed) */}
            {/* 
            <View style={styles.roleContainer}>
                <TouchableOpacity 
                    style={[styles.roleButton, role === 'admin' && styles.selectedRole]} 
                    onPress={() => setRole('admin')}
                >
                    <Text style={[styles.roleText, role === 'admin' && styles.selectedRoleText]}>
                        Admin
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.roleButton, role === 'farmer' && styles.selectedRole]} 
                    onPress={() => setRole('farmer')}
                >
                    <Text style={[styles.roleText, role === 'farmer' && styles.selectedRoleText]}>
                        Farmer
                    </Text>
                </TouchableOpacity>
            </View>
            */}
            
            {/* Username Input */}
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Username"
                    placeholderTextColor="gray"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                />
                <Icon 
                    name="person" 
                    size={20} 
                    color="#666" 
                    style={styles.inputIcon}
                />
            </View>
            
            {/* Password Input with Eye Icon */}
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="gray"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    autoCapitalize="none"
                />
                <TouchableOpacity 
                    onPress={togglePasswordVisibility}
                    style={styles.eyeIconContainer}
                >
                    <Icon 
                        name={showPassword ? "visibility-off" : "visibility"} 
                        size={22} 
                        color="#666" 
                    />
                </TouchableOpacity>
            </View>
            
            {loading ? (
                <ActivityIndicator size="large" color="#2196F3" style={{ marginTop: 20 }} />
            ) : (
                <>
                    <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                        <Text style={styles.loginButtonText}>Login</Text>
                    </TouchableOpacity>
                    
                    {/* Test button - remove in production */}
                    {/* 
                    <TouchableOpacity 
                        style={[styles.loginButton, {backgroundColor: '#666', marginTop: 10}]} 
                        onPress={checkStoredData}
                    >
                        <Text style={styles.loginButtonText}>Test Storage</Text>
                    </TouchableOpacity>
                    */}
                </>
            )}
            
            {role === 'admin' && (
                <TouchableOpacity style={styles.registerLink} onPress={handleRegistrationNavigation}>
                    <Text style={styles.registerLinkText}>Don't have an account? Register</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    heading: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: '#333',
    },
    inputContainer: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        position: 'relative',
    },
    input: {
        flex: 1,
        height: 50,
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 15,
        fontSize: 16,
        color: 'black',
        backgroundColor: 'white',
        paddingRight: 50,
    },
    inputIcon: {
        position: 'absolute',
        right: 15,
    },
    eyeIconContainer: {
        position: 'absolute',
        right: 15,
        padding: 5,
    },
    roleContainer: {
        flexDirection: 'row',
        marginBottom: 25,
        width: '100%',
        justifyContent: 'center',
    },
    roleButton: {
        flex: 1,
        padding: 12,
        alignItems: 'center',
        backgroundColor: '#e0e0e0',
        borderRadius: 10,
        marginHorizontal: 5,
    },
    selectedRole: {
        backgroundColor: '#2196F3',
    },
    roleText: {
        color: '#333',
        fontWeight: 'bold',
        fontSize: 16,
    },
    selectedRoleText: {
        color: '#fff',
    },
    loginButton: {
        width: '100%',
        backgroundColor: '#2196F3',
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    registerLink: {
        marginTop: 25,
        padding: 10,
    },
    registerLinkText: {
        color: '#2196F3',
        fontSize: 16,
        textDecorationLine: 'underline',
    },
});

export default LoginScreen;