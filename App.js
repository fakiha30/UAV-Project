import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { createContext, useState } from 'react';
import Icon from 'react-native-vector-icons/FontAwesome';

// Import your screens

import AddDroneScreen from './src/screens/AddDroneScreen';
import AddFarmer from './src/screens/AddFarmer';
import DronesScreen from './src/screens/DronesScreen';
import FarmersScreen from './src/screens/FarmersScreen';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';


import ProfileScreen from './src/screens/ProfileScreen';
import RegisterScreen from "./src/screens/RegisterScreen";


import Geofence from './src/screens/Geofence';
import MapScreen  from './src/screens/MapScreen';
import GeofenceMapView from './src/screens/GeofenceMapView';
import TasksScreen from './src/screens/TasksScreen';
import WaterTheft from './src/screens/WaterTheft';
import PestDetection from './src/screens/PestDetection';
import WaterStressDetection from './src/screens/WaterStressDetection';
import WaterTheftHistory from './src/screens/WaterTheftHistory';
import PestDetectionDetails from './src/screens/PestDetectionDetails';
import CropPestHistory from './src/screens/CropPestHistory';
import WaterStressHistory from './src/screens/WaterStressHistory';
import WaterStressDetails from './src/screens/WaterStressDetails';
import PestDetectLog from './src/screens/PestDetectLog';
import PestDetail from './src/screens/PestDetail';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Create an AuthContext to manage the adminId globally
export const AuthContext = createContext();

// This is a provider component that will wrap your app
export const AuthProvider = ({ children }) => {
    const [adminId, setAdminId] = useState(null);
    return (
        <AuthContext.Provider value={{ adminId, setAdminId }}>
            {children}
        </AuthContext.Provider>
    );
};

// This stack navigator now only handles the DronesScreen.
function DronesStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen 
                name="DronesScreen" 
                component={DronesScreen} 

                options={{
                    headerShown: true, // ✅ Explicitly set
                }}
            />
        </Stack.Navigator>
    );
}

// This is the main tab navigator for the authenticated part of the app.
function AdminTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ color, size }) => {
                    let iconName;
                    if (route.name === 'Drones') {
                        iconName = 'plane';
                    } else if (route.name === 'Farmers') {
                        iconName = 'user';
                    } else if (route.name === 'DashBoard') {
                        iconName = 'home';
                    }
                    return <Icon name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#2196F3',
                tabBarInactiveTintColor: 'gray',
                headerShown: true,
            })}
        >
            <Tab.Screen name="Drones" component={DronesStack} options={{ 
                    title: 'Drones',
                    headerShown: false, // ✅ Drones tab ke liye header show
                }}/>
            <Tab.Screen name="DashBoard" component={HomeScreen} options={{ 
                    title: 'Dashboard',
                    headerShown: true, // ✅ Dashboard tab ke liye header show
                    headerTitleAlign: 'center'
                }} />
            <Tab.Screen name="Farmers" component={FarmersScreen}  options={{ 
                    title: 'Farmers',
                    headerShown: true, // ✅ Farmers tab ke liye header show
                    headerTitleAlign: 'center'
                }} />
            
        </Tab.Navigator>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <NavigationContainer>
                <Stack.Navigator initialRouteName="Login">
                    {/* Auth Screens */}
                    <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
                    <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Register' }} />
                    {/* Added AddFarmer to the main stack for proper navigation */}
                    <Stack.Screen 
                        name="AddFarmer" 
                        component={AddFarmer} 
                        options={{ 
                            title: 'Add Farmer', 
                            presentation: 'modal',
                            headerShown: false, 
                        }} 
                    />
                    <Stack.Screen name="Geofence" component={Geofence} />
                    <Stack.Screen name="MapScreen" component={MapScreen} options={{headerShown : false}}  /> 
                    <Stack.Screen name="GeofenceMapView" component={GeofenceMapView}  options={{ headerShown: false }}/> 
                    <Stack.Screen name="Tasks" component={TasksScreen} options={{headerShown : false}}/>
                    <Stack.Screen name="WaterTheft" component={WaterTheft} />
                    <Stack.Screen name="PestDetection" component={PestDetection} options={{ title: 'PestDetection' }} />
                    <Stack.Screen name="WaterStress"  component={WaterStressDetection} options={{ title: 'Water Stress Detection' }}/>
                    <Stack.Screen name="WaterTheftHistory" component={WaterTheftHistory} />
                    <Stack.Screen name='CropPestHistory' component={CropPestHistory}/>
                    <Stack.Screen name="PestDetectionDetails" component={PestDetectionDetails}/>

                    <Stack.Screen name="WaterStressHistory"  component={WaterStressHistory} options={{ headerShown: false }}/>
                    <Stack.Screen  name="WaterStressDetails"  component={WaterStressDetails}options={{ headerShown: false }}/>

                    
                    <Stack.Screen name="PestDetectLog" component={PestDetectLog} options={{ title: 'Pest Detection Log' }}/>
                   
                    <Stack.Screen name="PestDetail" component={PestDetail} options={{ title: 'Log Details' }}/>

                    
 
                    {/* Main App Screens. 'Main' now holds the bottom tab navigator. */}
                    <Stack.Screen name="Main" component={AdminTabs} options={{ headerShown: false }} />
                    
                
                    <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
                    
                    
                    {/* AddDroneScreen is now a modal, so it opens on top of everything */}
                    <Stack.Screen 
                        name="AddDrone" 
                        component={AddDroneScreen} 
                        options={{ 
                            title: 'Add Drone', 
                            presentation: 'modal',
                            headerShown: false, // You might want to show a header here, depends on your design
                        }} 
                    />
                </Stack.Navigator>
            </NavigationContainer>
        </AuthProvider>
    );
};