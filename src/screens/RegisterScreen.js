// import React, { useState } from 'react';
// import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
// import { useNavigation, StackActions } from '@react-navigation/native';
// import { registerAdmin, registerFarmer } from '../api/api';

// const RegisterScreen = ({ route }) => {
//     const navigation = useNavigation();
//     const userRole = route.params?.userRole || 'admin';

//     const [name, setName] = useState('');
//     const [username, setUsername] = useState('');
//     const [password, setPassword] = useState('');
//     const [loading, setLoading] = useState(false);

//     const handleRegister = async () => {
//         if (!name || !username || !password) {
//             Alert.alert('Error', 'Please fill all fields.');
//             return;
//         }

//         setLoading(true);
//         try {
//             if (userRole === 'admin') {
//                 const response = await registerAdmin(name, username, password);
//                 Alert.alert('Registration Success', response.message);
//                 // Correctly navigate back to the Login screen by using its correct name.
//                 // Using replace prevents the user from going back to the registration screen.
//                  setTimeout(() => {
//                     navigation.dispatch(StackActions.replace('Login'));
//                 }, 2000);
//             } else {
//                 const response = await registerFarmer(name, username, password, null);
//                 Alert.alert('Registration Success', response.message);
//                 navigation.dispatch(StackActions.replace('Login'));
//             }
//         } catch (error) {
//             console.error('Registration error:', error.message);
//             Alert.alert('Registration Failed', error.message || 'An unknown error occurred.');
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <View style={styles.container}>
//             <Text style={styles.heading}>Register {userRole === 'admin' ? 'Admin' : 'Farmer'}</Text>
            
//             <TextInput
//                 style={styles.input}
//                 placeholder="Full Name"
//                 placeholderTextColor={"black"}
//                 value={name}
//                 onChangeText={setName}
//             />
//             <TextInput
//                 style={styles.input}
//                 placeholder="Username"
//                 placeholderTextColor={"black"}
//                 value={username}
//                 onChangeText={setUsername}
//             />
//             <TextInput
//                 style={styles.input}
//                 placeholder="Password"
//                 placeholderTextColor={"black"}
//                 secureTextEntry
//                 value={password}
//                 onChangeText={setPassword}
//             />
//             {loading ? (
//                 <ActivityIndicator size="large" color="#0000ff" />
//             ) : (
//                 <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
//                     <Text style={styles.registerButtonText}>Register</Text>
//                 </TouchableOpacity>
//             )}
//         </View>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         justifyContent: 'center',
//         alignItems: 'center',
//         padding: 20,
//         backgroundColor: '#f5f5f5',
//     },
//     heading: {
//         fontSize: 24,
//         fontWeight: 'bold',
//         marginBottom: 20,
//         textAlign: 'center',
//         color: '#333',
//     },
//     input: {
//         width: '100%',
//         height: 50,
//         borderColor: '#ccc',
//         borderWidth: 1,
//         borderRadius: 10,
//         paddingHorizontal: 15,
//         marginBottom: 15,
//         color: 'black',
//     },
//     registerButton: {
//         width: '100%',
//         backgroundColor: '#2196F3',
//         padding: 15,
//         borderRadius: 10,
//         alignItems: 'center',
//         marginTop: 10,
//     },
//     registerButtonText: {
//         color: '#fff',
//         fontSize: 18,
//         fontWeight: 'bold',
//     },
// });

// export default RegisterScreen;

import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator,
  TouchableWithoutFeedback 
} from 'react-native';
import { useNavigation, StackActions } from '@react-navigation/native';
import { registerAdmin, registerFarmer } from '../api/api';
import Icon from 'react-native-vector-icons/MaterialIcons'; // Install if not already: npm install react-native-vector-icons

const RegisterScreen = ({ route }) => {
    const navigation = useNavigation();
    const userRole = route.params?.userRole || 'admin';

    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [loading, setLoading] = useState(false);

    // Password validation function
    const validatePassword = (pass) => {
        if (pass.length === 0) {
            setPasswordError('');
            return false;
        }
        
        if (pass.length < 8) {
            setPasswordError('Password must be at least 8 characters long');
            return false;
        }
        
        // Additional validations (optional)
        const hasUpperCase = /[A-Z]/.test(pass);
        const hasLowerCase = /[a-z]/.test(pass);
        const hasNumbers = /\d/.test(pass);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
        
        let errorMsg = '';
        if (!hasUpperCase) errorMsg += '• At least one uppercase letter\n';
        if (!hasLowerCase) errorMsg += '• At least one lowercase letter\n';
        if (!hasNumbers) errorMsg += '• At least one number\n';
        if (!hasSpecialChar) errorMsg += '• At least one special character\n';
        
        if (errorMsg) {
            setPasswordError('Password must contain:\n' + errorMsg);
            return false;
        }
        
        setPasswordError('');
        return true;
    };

    const handlePasswordChange = (text) => {
        setPassword(text);
        if (text.length > 0) {
            validatePassword(text);
        } else {
            setPasswordError('');
        }
    };

    const toggleShowPassword = () => {
        setShowPassword(!showPassword);
    };

    const handleRegister = async () => {
        // Basic validation
        if (!name || !username || !password) {
            Alert.alert('Error', 'Please fill all fields.');
            return;
        }

        // Password validation
        if (!validatePassword(password)) {
            Alert.alert('Invalid Password', 'Please fix the password requirements.');
            return;
        }

        setLoading(true);
        try {
            if (userRole === 'admin') {
                const response = await registerAdmin(name, username, password);
                Alert.alert(
                    'Registration Success ✅', 
                    response.message || 'Admin registered successfully!',
                    [
                        { 
                            text: 'OK', 
                            onPress: () => {
                                setTimeout(() => {
                                    navigation.dispatch(StackActions.replace('Login'));
                                }, 500);
                            }
                        }
                    ]
                );
            } else {
                const response = await registerFarmer(name, username, password, null);
                Alert.alert(
                    'Registration Success ✅', 
                    response.message || 'Farmer registered successfully!',
                    [
                        { 
                            text: 'OK', 
                            onPress: () => {
                                navigation.dispatch(StackActions.replace('Login'));
                            }
                        }
                    ]
                );
            }
        } catch (error) {
            console.error('Registration error:', error.message);
            Alert.alert(
                'Registration Failed ❌', 
                error.message || 'An unknown error occurred. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Check password strength
    const getPasswordStrength = () => {
        if (password.length === 0) return { text: '', color: '#ccc', percent: 0 };
        
        let score = 0;
        if (password.length >= 8) score += 1;
        if (/[A-Z]/.test(password)) score += 1;
        if (/[a-z]/.test(password)) score += 1;
        if (/\d/.test(password)) score += 1;
        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;
        
        const percent = (score / 5) * 100;
        
        if (percent <= 40) return { text: 'Weak', color: '#FF6B6B', percent };
        if (percent <= 70) return { text: 'Fair', color: '#FFA726', percent };
        return { text: 'Strong', color: '#4CAF50', percent };
    };

    const passwordStrength = getPasswordStrength();

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Register {userRole === 'admin' ? 'Admin' : 'Farmer'}</Text>
            
            {/* Name Input */}
            <View style={styles.inputContainer}>
                <Icon name="person" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    placeholderTextColor="#666"
                    value={name}
                    onChangeText={setName}
                />
            </View>
            
            {/* Username Input */}
            <View style={styles.inputContainer}>
                <Icon name="alternate-email" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                    style={styles.input}
                    placeholder="Username"
                    placeholderTextColor="#666"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                />
            </View>
            
            {/* Password Input */}
            <View style={styles.inputContainer}>
                <Icon name="lock" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                    style={[styles.input, styles.passwordInput]}
                    placeholder="Password"
                    placeholderTextColor="#666"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={handlePasswordChange}
                    autoCapitalize="none"
                />
                <TouchableWithoutFeedback onPress={toggleShowPassword}>
                    <View style={styles.eyeIconContainer}>
                        <Icon 
                            name={showPassword ? "visibility-off" : "visibility"} 
                            size={22} 
                            color="#666" 
                        />
                    </View>
                </TouchableWithoutFeedback>
            </View>
            
            {/* Password Strength Indicator */}
            {password.length > 0 && (
                <View style={styles.strengthContainer}>
                    <View style={styles.strengthBar}>
                        <View 
                            style={[
                                styles.strengthFill, 
                                { 
                                    width: `${passwordStrength.percent}%`,
                                    backgroundColor: passwordStrength.color
                                }
                            ]} 
                        />
                    </View>
                    <Text style={[styles.strengthText, { color: passwordStrength.color }]}>
                        Strength: {passwordStrength.text}
                    </Text>
                </View>
            )}
            
           

            
            {/* Error Message */}
            {passwordError ? (
                <View style={styles.errorContainer}>
                    <Icon name="error-outline" size={18} color="#FF6B6B" />
                    <Text style={styles.errorText}>{passwordError}</Text>
                </View>
            ) : null}
            
            {/* Register Button */}
            {loading ? (
                <ActivityIndicator size="large" color="#2196F3" style={styles.loader} />
            ) : (
                <TouchableOpacity 
                    style={[
                        styles.registerButton,
                        (!name || !username || !password || passwordError) && styles.disabledButton
                    ]} 
                    onPress={handleRegister}
                    disabled={!name || !username || !password || !!passwordError}
                >
                    <Icon name="person-add" size={22} color="#fff" style={styles.buttonIcon} />
                    <Text style={styles.registerButtonText}>
                        Register {userRole === 'admin' ? 'Admin' : 'Farmer'}
                    </Text>
                </TouchableOpacity>
            )}
            
            {/* Login Link */}
            <TouchableOpacity 
                style={styles.loginLink}
                onPress={() => navigation.dispatch(StackActions.replace('Login'))}
            >
                <Text style={styles.loginText}>
                    Already have an account? <Text style={styles.loginLinkText}>Login</Text>
                </Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25,
        backgroundColor: '#f8f9fa',
    },
    heading: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: '#2c3e50',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        backgroundColor: '#fff',
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 15,
        marginBottom: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        height: 55,
        color: '#333',
        fontSize: 16,
    },
    passwordInput: {
        paddingRight: 40, // Space for eye icon
    },
    eyeIconContainer: {
        padding: 8,
    },
    strengthContainer: {
        width: '100%',
        marginBottom: 15,
    },
    strengthBar: {
        height: 6,
        backgroundColor: '#e0e0e0',
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 5,
    },
    strengthFill: {
        height: '100%',
        borderRadius: 3,
        transition: 'width 0.3s ease',
    },
    strengthText: {
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'right',
    },
    requirementsContainer: {
        width: '100%',
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    requirementsTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#555',
        marginBottom: 10,
    },
    requirementItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    requirementText: {
        fontSize: 13,
        color: '#666',
        marginLeft: 8,
    },
    requirementMet: {
        color: '#4CAF50',
        fontWeight: '500',
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        backgroundColor: '#FFEBEE',
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#FFCDD2',
    },
    errorText: {
        fontSize: 13,
        color: '#D32F2F',
        marginLeft: 8,
        flex: 1,
    },
    registerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        backgroundColor: '#2196F3',
        padding: 16,
        borderRadius: 12,
        marginTop: 10,
        elevation: 3,
        shadowColor: '#2196F3',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
    },
    disabledButton: {
        backgroundColor: '#BBDEFB',
        elevation: 0,
        shadowOpacity: 0,
    },
    buttonIcon: {
        marginRight: 10,
    },
    registerButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    loader: {
        marginTop: 20,
    },
    loginLink: {
        marginTop: 25,
    },
    loginText: {
        fontSize: 15,
        color: '#666',
    },
    loginLinkText: {
        color: '#2196F3',
        fontWeight: 'bold',
    },
});

export default RegisterScreen;