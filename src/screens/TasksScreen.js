// import React, { useState, useEffect, useContext } from 'react';
// import {
//   View,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   ScrollView,
//   SafeAreaView,
//   Alert,
// } from 'react-native';

// import { AuthContext } from '../../App';

// const TasksScreen = ({ route, navigation }) => {
//   const { 
//     geofence, 
//     farmer, 
//     selectedSchedule,
//     schedules,
//     selectedScheduleIndex,
//     convertTo24h 
//   } = route.params || {};

//   // Get adminId from AuthContext
//   const { adminId, setAdminId } = useContext(AuthContext);

//   // Get selected schedule info
//   const schedule = selectedSchedule || (schedules && schedules[selectedScheduleIndex]);

//   // Log for debugging
//   useEffect(() => {
//     console.log('🔍 TasksScreen Debug Info:');
//     console.log('Admin ID from Context:', adminId);
//     console.log('Selected Schedule:', schedule);
//     console.log('Farmer:', farmer?.name);
//     console.log('Geofence:', geofence?.name);
//     console.log('All Schedules:', schedules);
//   }, [adminId, schedule, farmer, geofence, schedules]);

//   // Common function to validate and navigate
//   const validateAndNavigate = (screenName, additionalParams = {}) => {
//     if (!adminId) {
//       Alert.alert(
//         'Admin ID Required',
//         'Please login as admin to perform this task.',
//         [{ text: 'OK' }]
//       );
//       return false;
//     }

//     if (!schedule) {
//       Alert.alert(
//         'Schedule Required',
//         'Please select a schedule first in the Geofence Map screen.',
//         [{ text: 'OK' }]
//       );
//       return false;
//     }

//     // Prepare common params
//     const commonParams = {
//       adminId: adminId,
//       farmerId: farmer.id,
//       geofenceId: geofence.id,
//       farmerName: farmer.name,
//       geofenceName: geofence.name,
//       // Schedule information for ALL tasks
//       scheduleDay: schedule.day,
//       scheduleStartTime: schedule.startTime,
//       scheduleEndTime: schedule.endTime,
//       // scheduleRawStart: schedule.rawStart || schedule.startTime,
//       // scheduleRawEnd: schedule.rawEnd || schedule.endTime,
//       // selectedScheduleIndex: selectedScheduleIndex || 0,
//       // totalSchedules: schedules?.length || 0,
//     };

//     // Combine common params with additional params
//     const allParams = { ...commonParams, ...additionalParams };

//     console.log(`Navigating to ${screenName} with params:`, allParams);
//     navigation.navigate(screenName, allParams);
    
//     return true;
//   };

//   // Handle Water Theft
//   const handleWaterTheft = () => {
//     const additionalParams = {
//       allowedDay: schedule.day,
//       allowedStart: schedule.startTime,
//       allowedEnd: schedule.endTime,
//       taskType: 'water_theft',
//     };
    
//     validateAndNavigate('WaterTheft', additionalParams);
//   };

//   // Handle Pest Detection
//   const handlePestDetection = () => {
//     const additionalParams = {
//       taskType: 'pest_detection',
//       // Pest detection can also use schedule for timing
//       detectionTime: `${schedule.startTime} - ${schedule.endTime}`,
//       preferredDay: schedule.day,
//     };
    
//     validateAndNavigate('PestDetection', additionalParams);
//   };

//   // Handle Water Stress
//   const handleWaterStress = () => {
//     const additionalParams = {
//       taskType: 'water_stress',
//       // Water stress monitoring schedule
//       monitoringSchedule: `${schedule.day} from ${schedule.startTime} to ${schedule.endTime}`,
//       irrigationWindow: `${schedule.startTime}-${schedule.endTime}`,
//     };
    
//     validateAndNavigate('WaterStress', additionalParams);
//   };

//   // Handle Close
//   const handleClose = () => {
//     navigation.goBack();
//   };

//   // Format schedule display
//   const formatScheduleDisplay = () => {
//     if (!schedule) return 'No schedule selected';
//     return `${schedule.day} | ${schedule.startTime} - ${schedule.endTime}`;
//   };

//   // Get schedule count text
//   const getScheduleCountText = () => {
//     if (!schedules || schedules.length === 0) return 'No schedules';
//     if (schedules.length === 1) return '1 schedule';
//     return `${schedules.length} schedules`;
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.headerTitle}>Perform Task</Text>

//       </View>

//       <ScrollView 
//         style={styles.scrollView}
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//       >
       


//         {/* Water Theft Button */}
//         <TouchableOpacity 
//           style={[
//             styles.taskButton, 
//             styles.waterTheftButton,
//             (!adminId || !schedule) && styles.disabledButton
//           ]}
//           onPress={handleWaterTheft}
//           disabled={!adminId || !schedule}
//         >
//           <View style={styles.taskButtonContent}>
//             {/* <Text style={styles.taskButtonEmoji}>💧</Text> */}
//             <View style={styles.taskButtonTextContainer}>
//               <Text style={styles.taskButtonTitle}>Water Theft</Text>
            
//             </View>
//           </View>
//         </TouchableOpacity>

    
//         <TouchableOpacity 
//           style={[
//             styles.taskButton, 
//             styles.pestDetectionButton,
//             (!adminId || !schedule) && styles.disabledButton
//           ]}
//           onPress={handlePestDetection}
//           disabled={!adminId || !schedule}
//         >
//           <View style={styles.taskButtonContent}>
            
//             <View style={styles.taskButtonTextContainer}>
//               <Text style={styles.taskButtonTitle}>Pest Detection</Text>
             
//             </View>
//           </View>
//         </TouchableOpacity>

//         <TouchableOpacity 
//           style={[
//             styles.taskButton, 
//             styles.waterStressButton,
//             (!adminId || !schedule) && styles.disabledButton
//           ]}
//           onPress={handleWaterStress}
//           disabled={!adminId || !schedule}
//         >
//           <View style={styles.taskButtonContent}>
            
//             <View style={styles.taskButtonTextContainer}>
//               <Text style={styles.taskButtonTitle}>Water Stress Detection</Text>
              
//             </View>
//           </View>
//         </TouchableOpacity>

         

//         {/* Spacer */}
//         <View style={styles.spacer} />
//       </ScrollView>

//       {/* Close Button (Fixed at bottom) */}
//       <View style={styles.bottomContainer}>
//         <TouchableOpacity 
//           style={styles.closeButton}
//           onPress={handleClose}
//         >
//           <Text style={styles.closeButtonText}>Close</Text>
//         </TouchableOpacity>
//       </View>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8f9fa',
//   },
//   header: {
//     paddingVertical: 15,
//     paddingHorizontal: 16,
//     backgroundColor: '#fff',
//     borderBottomWidth: 1,
//     borderBottomColor: '#e0e0e0',
//     alignItems: 'center',
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   headerSubtitle: {
//     fontSize: 14,
//     color: '#666',
//     marginTop: 5,
//   },
//   scrollView: {
//     flex: 1,
//   },
//   scrollContent: {
//     padding: 20,
//     paddingBottom: 100,
//   },
//   adminInfo: {
//     padding: 15,
//     borderRadius: 10,
//     marginBottom: 15,
//     alignItems: 'center',
//   },
//   adminSuccess: {
//     backgroundColor: '#e8f5e9',
//     borderWidth: 1,
//     borderColor: '#c8e6c9',
//   },
//   adminError: {
//     backgroundColor: '#ffebee',
//     borderWidth: 1,
//     borderColor: '#ffcdd2',
//   },
//   adminText: {
//     fontSize: 16,
//     fontWeight: '600',
//     marginBottom: 5,
//   },
//   adminIdText: {
//     fontSize: 14,
//     color: '#2e7d32',
//     fontWeight: '500',
//   },
//   // Schedule Card
//   scheduleCard: {
//     backgroundColor: '#ffffff',
//     padding: 20,
//     borderRadius: 12,
//     marginBottom: 20,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//     borderWidth: 2,
//     borderColor: '#4CAF50',
//   },
//   scheduleCardTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#2e7d32',
//     marginBottom: 15,
//     textAlign: 'center',
//   },
//   scheduleDetailRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 10,
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f0f0f0',
//   },
//   scheduleLabel: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//   },
//   scheduleValue: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#007AFF',
//   },
//   scheduleNote: {
//     backgroundColor: '#e3f2fd',
//     padding: 10,
//     borderRadius: 8,
//     marginTop: 10,
//     marginBottom: 10,
//   },
//   scheduleNoteText: {
//     fontSize: 14,
//     color: '#1976d2',
//     fontStyle: 'italic',
//     textAlign: 'center',
//   },
//   noScheduleContainer: {
//     alignItems: 'center',
//     padding: 20,
//   },
//   noScheduleText: {
//     fontSize: 16,
//     color: '#f44336',
//     fontWeight: '600',
//     marginBottom: 5,
//   },
//   noScheduleSubText: {
//     fontSize: 14,
//     color: '#666',
//     textAlign: 'center',
//   },
//   scheduleStats: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginTop: 10,
//     paddingTop: 10,
//     borderTopWidth: 1,
//     borderTopColor: '#f0f0f0',
//   },
//   scheduleStatsText: {
//     fontSize: 13,
//     color: '#666',
//   },
//   // Info Card
//   infoCard: {
//     backgroundColor: '#f5f5f5',
//     padding: 15,
//     borderRadius: 10,
//     marginBottom: 20,
//   },
//   infoTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 10,
//   },
//   infoRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 8,
//   },
//   infoLabel: {
//     fontSize: 14,
//     color: '#666',
//   },
//   infoValue: {
//     fontSize: 14,
//     fontWeight: '500',
//     color: '#333',
//   },
//   // Section Titles
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 5,
//   },
//   sectionSubtitle: {
//     fontSize: 14,
//     color: '#666',
//     marginBottom: 15,
//   },
//   // Task Buttons
//   taskButton: {
//     backgroundColor: '#ffffff',
//     padding: 15,
//     borderRadius: 12,
//     marginBottom: 12,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 3 },
//     shadowOpacity: 0.1,
//     shadowRadius: 5,
//     elevation: 3,
//     borderLeftWidth: 5,
//   },
//   taskButtonContent: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   taskButtonEmoji: {
//     fontSize: 28,
//     marginRight: 15,
//   },
//   taskButtonTextContainer: {
//     flex: 1,
//   },
//   taskButtonTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#fff',
//     marginBottom: 3,
//     textAlign: 'center',
//   },
//   taskButtonSubtitle: {
//     fontSize: 13,
//     color: 'rgba(255, 255, 255, 0.9)',
//   },
//   waterTheftButton: {
//     backgroundColor: '#2196F3',
//     borderLeftColor: '#0D47A1',
//   },
//   pestDetectionButton: {
//     backgroundColor: '#FF9800',
//     borderLeftColor: '#E65100',
//   },
//   waterStressButton: {
//     backgroundColor: '#4CAF50',
//     borderLeftColor: '#2E7D32',
//   },
//   disabledButton: {
//     backgroundColor: '#cccccc',
//     borderLeftColor: '#999999',
//     opacity: 0.6,
//   },
//   // Requirements Box
//   requirementsBox: {
//     backgroundColor: '#f5f5f5',
//     padding: 15,
//     borderRadius: 10,
//     marginTop: 10,
//     marginBottom: 10,
//   },
//   requirementsBoxTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 10,
//   },
//   requirementItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   requirementIcon: {
//     fontSize: 16,
//     marginRight: 10,
//     width: 24,
//   },
//   requirementText: {
//     fontSize: 14,
//     color: '#666',
//   },
//   spacer: {
//     height: 20,
//   },
//   bottomContainer: {
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//     backgroundColor: '#fff',
//     paddingVertical: 15,
//     paddingHorizontal: 20,
//     borderTopWidth: 1,
//     borderTopColor: '#e0e0e0',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: -2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   closeButton: {
//     backgroundColor: '#f44336',
//     paddingVertical: 16,
//     borderRadius: 10,
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.2,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   closeButtonText: {
//     color: '#fff',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
// });

// export default TasksScreen;


import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { AuthContext } from '../../App';

const TasksScreen = ({ route, navigation }) => {
  const { 
    geofence, 
    farmer, 
    selectedSchedule,
    schedules,
    selectedScheduleIndex,
    convertTo24h 
  } = route.params || {};

  // Get adminId from AuthContext
  const { adminId, setAdminId } = useContext(AuthContext);
  
  // State for selected task
  const [selectedTask, setSelectedTask] = useState('water_theft'); // Default selection

  // Get selected schedule info
  const schedule = selectedSchedule || (schedules && schedules[selectedScheduleIndex]);

  // Task options with radio button configuration
  const taskOptions = [
    {
      id: 'water_theft',
      title: 'Water Theft',
      description: 'Detect illegal water usage',
      icon: 'water-damage',
      color: '#2196F3',
      screen: 'WaterTheft',
      emoji: '💧',
      requirements: ['Video recording', 'Schedule time slot'],
    },
    {
      id: 'pest_detection',
      title: 'Pest Detection',
      description: 'Identify pests in crops',
      icon: 'bug-report',
      color: '#FF9800',
      screen: 'PestDetection',
      emoji: '🐛',
      requirements: ['Video recording', 'Clear daylight'],
    },
    {
      id: 'water_stress',
      title: 'Water Stress Detection',
      description: 'Monitor plant water stress',
      icon: 'opacity',
      color: '#4CAF50',
      screen: 'WaterStress',
      emoji: '🌱',
      requirements: ['Video recording', 'Schedule time'],
    },
  ];

  // Log for debugging
  useEffect(() => {
    console.log('🔍 TasksScreen Debug Info:');
    console.log('Admin ID from Context:', adminId);
    console.log('Selected Schedule:', schedule);
    console.log('Farmer:', farmer?.name);
    console.log('Geofence:', geofence?.name);
    console.log('All Schedules:', schedules);
    console.log('Selected Task:', selectedTask);
  }, [adminId, schedule, farmer, geofence, schedules, selectedTask]);

  // Handle task selection
  const handleTaskSelect = (taskId) => {
    setSelectedTask(taskId);
    const selected = taskOptions.find(task => task.id === taskId);
    console.log(`Task selected: ${selected?.title}`);
  };

  // Common function to validate and navigate
  const validateAndNavigate = (screenName, additionalParams = {}) => {
    if (!adminId) {
      Alert.alert(
        'Admin ID Required',
        'Please login as admin to perform this task.',
        [{ text: 'OK' }]
      );
      return false;
    }

    if (!schedule) {
      Alert.alert(
        'Schedule Required',
        'Please select a schedule first in the Geofence Map screen.',
        [{ text: 'OK' }]
      );
      return false;
    }

    // Prepare common params
    const commonParams = {
      adminId: adminId,
      farmerId: farmer.id,
      geofenceId: geofence.id,
      farmerName: farmer.name,
      geofenceName: geofence.name,
      // Schedule information for ALL tasks
      scheduleDay: schedule.day,
      scheduleStartTime: schedule.startTime,
      scheduleEndTime: schedule.endTime,
      taskType: selectedTask, // Add selected task type
    };

    // Combine common params with additional params
    const allParams = { ...commonParams, ...additionalParams };

    console.log(`Navigating to ${screenName} with params:`, allParams);
    navigation.navigate(screenName, allParams);
    
    return true;
  };

  // Handle task execution based on selected task
  const handleExecuteTask = () => {
    const selectedTaskData = taskOptions.find(task => task.id === selectedTask);
    
    if (!selectedTaskData) {
      Alert.alert('Error', 'Please select a task first');
      return;
    }

    const additionalParams = {
      allowedDay: schedule.day,
      allowedStart: schedule.startTime,
      allowedEnd: schedule.endTime,
      taskType: selectedTask,
    };

    validateAndNavigate(selectedTaskData.screen, additionalParams);
  };

  // Handle Close
  const handleClose = () => {
    navigation.goBack();
  };

  // Format schedule display
  const formatScheduleDisplay = () => {
    if (!schedule) return 'No schedule selected';
    return `${schedule.day} | ${schedule.startTime} - ${schedule.endTime}`;
  };

  // Get schedule count text
  const getScheduleCountText = () => {
    if (!schedules || schedules.length === 0) return 'No schedules';
    if (schedules.length === 1) return '1 schedule';
    return `${schedules.length} schedules`;
  };

  // Render radio button
  const RadioButton = ({ selected, color }) => (
    <View style={styles.radioButtonContainer}>
      {selected ? (
        <View style={[styles.radioButtonSelected, { borderColor: color }]}>
          <View style={[styles.radioButtonInner, { backgroundColor: color }]} />
        </View>
      ) : (
        <View style={[styles.radioButtonUnselected, { borderColor: '#ccc' }]} />
      )}
    </View>
  );

  // Render task option
  const renderTaskOption = (task) => {
    const isSelected = selectedTask === task.id;
    const isDisabled = !adminId || !schedule; 

    return (
      <TouchableOpacity
        key={task.id}
        style={[
          styles.taskButton,
          { borderLeftColor: task.color },
          isSelected && styles.taskButtonSelected,
          isDisabled && styles.disabledButton,
        ]}
        onPress={() => !isDisabled && handleTaskSelect(task.id)}
        disabled={isDisabled}
        activeOpacity={0.7}
      >
        {/* Radio Button on Left */}
        <RadioButton selected={isSelected} color={task.color} />
        
        {/* Task Icon/Emoji */}
        <View style={styles.taskIconContainer}>
          <Text style={styles.taskEmoji}>{task.emoji}</Text>
        </View>
        
        {/* Task Info */}
        <View style={styles.taskButtonTextContainer}>
          <Text style={[
            styles.taskButtonTitle,
            isSelected && styles.taskButtonTitleSelected,
            isDisabled && styles.taskButtonTitleDisabled,
          ]}>
            {task.title}
          </Text>
          <Text style={[
            styles.taskButtonSubtitle,
            isDisabled && styles.taskButtonSubtitleDisabled,
          ]}>
            {task.description}
          </Text> 


          {/* Requirements (show only if selected) */}
          {/* {isSelected && task.requirements && (
            <View style={styles.requirementsPreview}>
              {task.requirements.map((req, idx) => (
                <View key={idx} style={styles.requirementPreviewItem}>
                  <Icon name="check-circle" size={12} color={task.color} />
                  <Text style={[styles.requirementPreviewText, { color: task.color }]}>
                    {req}
                  </Text>
                </View>
              ))}
            </View>
          )} */}
        </View>
        
        {/* Selection Indicator */}
        {isSelected && (
          <Icon name="check-circle" size={24} color={task.color} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Perform Task</Text>
        <Text style={styles.headerSubtitle}>Select one task to execute</Text>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Admin Info Card */}
        {/* {adminId ? (
          <View style={[styles.adminInfo, styles.adminSuccess]}>
            <View style={styles.adminInfoRow}>
              <Icon name="verified-user" size={20} color="#2e7d32" />
              <Text style={styles.adminText}>Admin Logged In</Text>
            </View>
            <Text style={styles.adminIdText}>Admin ID: {adminId}</Text>
          </View>
        ) : (
          <View style={[styles.adminInfo, styles.adminError]}>
            <View style={styles.adminInfoRow}>
              <Icon name="warning" size={20} color="#d32f2f" />
              <Text style={styles.adminText}>Admin Not Logged In</Text>
            </View>
            <Text style={styles.adminErrorText}>
              Please login as admin to perform tasks
            </Text>
          </View>
        )} */}

        {/* Schedule Card */}
        {/* {schedule ? (
          <View style={styles.scheduleCard}>
            <View style={styles.scheduleHeader}>
              <Icon name="schedule" size={24} color="#2e7d32" />
              <Text style={styles.scheduleCardTitle}>Selected Schedule</Text>
            </View>
            
            <View style={styles.scheduleDetailRow}>
              <Text style={styles.scheduleLabel}>Day:</Text>
              <Text style={styles.scheduleValue}>{schedule.day}</Text>
            </View>
            
            <View style={styles.scheduleDetailRow}>
              <Text style={styles.scheduleLabel}>Time Slot:</Text>
              <Text style={styles.scheduleValue}>
                {schedule.startTime} - {schedule.endTime}
              </Text>
            </View>
            
            <View style={styles.scheduleDetailRow}>
              <Text style={styles.scheduleLabel}>Farmer:</Text>
              <Text style={styles.scheduleValue}>{farmer?.name || 'N/A'}</Text>
            </View>
            
            <View style={styles.scheduleDetailRow}>
              <Text style={styles.scheduleLabel}>Field:</Text>
              <Text style={styles.scheduleValue}>{geofence?.name || 'N/A'}</Text>
            </View>
            
            <View style={styles.scheduleNote}>
              <Icon name="info" size={16} color="#1976d2" />
              <Text style={styles.scheduleNoteText}>
                This schedule will be used for task execution
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.noScheduleContainer}>
            <Icon name="error-outline" size={48} color="#f44336" />
            <Text style={styles.noScheduleText}>No Schedule Selected</Text>
            <Text style={styles.noScheduleSubText}>
              Please go back and select a schedule first
            </Text>
          </View>
        )} */}

        {/* Task Selection Header */}
        {/* <View style={styles.selectionHeader}>
          <Text style={styles.sectionTitle}>
            <Icon name="radio-button-checked" size={20} color="#333" /> Select Task
          </Text>
          <Text style={styles.sectionSubtitle}>
            Choose one task to perform (Radio Button Selection)
          </Text>
        </View> */}

        {/* Task Options with Radio Buttons */}
        {taskOptions.map(renderTaskOption)}

        {/* Selected Task Details */}
        {/* {selectedTask && schedule && adminId && ( */}
          {/* // <View style={styles.selectedTaskCard}> */}
            {/* <View style={styles.selectedTaskHeader}>
              <Icon name="play-circle-filled" size={24} color="#2196F3" />
              <Text style={styles.selectedTaskTitle}>Ready to Execute</Text>
            </View> */}
            
            {/* <View style={styles.selectedTaskDetails}> */}
              {/* <View style={styles.selectedTaskRow}>
                <Icon name="task-alt" size={18} color="#666" />
                <Text style={styles.selectedTaskLabel}>Task:</Text>
                <Text style={styles.selectedTaskValue}>
                  {taskOptions.find(t => t.id === selectedTask)?.title}
                </Text>
              </View> */}
              
              {/* <View style={styles.selectedTaskRow}>
                <Icon name="schedule" size={18} color="#666" />
                <Text style={styles.selectedTaskLabel}>Schedule:</Text>
                <Text style={styles.selectedTaskValue}>
                  {formatScheduleDisplay()}
                </Text>
              </View> */}
              
              {/* <View style={styles.selectedTaskRow}>
                <Icon name="person" size={18} color="#666" />
                <Text style={styles.selectedTaskLabel}>Farmer:</Text>
                <Text style={styles.selectedTaskValue}>
                  {farmer?.name || 'N/A'}
                </Text>
              </View> */}
            {/* </View> */}
            
            {/* Requirements List */}
            {/* <View style={styles.requirementsBox}>
              <Text style={styles.requirementsBoxTitle}>
                <Icon name="checklist" size={16} color="#333" /> Requirements
              </Text>
              {taskOptions
                .find(t => t.id === selectedTask)
                ?.requirements?.map((req, idx) => (
                  <View key={idx} style={styles.requirementItem}>
                    <Icon name="check-circle" size={16} color="#4CAF50" />
                    <Text style={styles.requirementText}>{req}</Text>
                  </View>
                ))}
            </View> */}
          {/* // </View> */}
        {/* )} */}

        {/* Spacer */}
        <View style={styles.spacer} />
      </ScrollView>

      {/* Action Buttons (Fixed at bottom) */}
      <View style={styles.bottomContainer}>
        {/* Execute Button */}
        <TouchableOpacity 
          style={[
            styles.executeButton,
            (!adminId || !schedule) && styles.executeButtonDisabled,
          ]}
          onPress={handleExecuteTask}
          disabled={!adminId || !schedule}
        >
          <View style={styles.executeButtonContent}>
            <Icon name="play-arrow" size={24} color="#fff" />
            <Text style={styles.executeButtonText}>
              Execute {taskOptions.find(t => t.id === selectedTask)?.title || 'Task'}
            </Text>
          </View>
          <Text style={styles.executeButtonSubtext}>
            Based on selected schedule and task
          </Text>
        </TouchableOpacity>
        
        {/* Close Button */}
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={handleClose}
        >
          <Text style={styles.closeButtonText}>Close</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingVertical: 15,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120, // Extra space for bottom buttons
  },
  adminInfo: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  adminSuccess: {
    backgroundColor: '#e8f5e9',
    borderWidth: 1,
    borderColor: '#c8e6c9',
  },
  adminError: {
    backgroundColor: '#ffebee',
    borderWidth: 1,
    borderColor: '#ffcdd2',
  },
  adminInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  adminText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  adminIdText: {
    fontSize: 14,
    color: '#2e7d32',
    fontWeight: '500',
    textAlign: 'center',
  },
  adminErrorText: {
    fontSize: 14,
    color: '#d32f2f',
    textAlign: 'center',
    marginTop: 5,
  },
  // Schedule Card
  scheduleCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  scheduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  scheduleCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginLeft: 8,
  },
  scheduleDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  scheduleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  scheduleValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  scheduleNote: {
    backgroundColor: '#e3f2fd',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleNoteText: {
    fontSize: 14,
    color: '#1976d2',
    fontStyle: 'italic',
    marginLeft: 8,
  },
  noScheduleContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 20,
  },
  noScheduleText: {
    fontSize: 16,
    color: '#f44336',
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 5,
  },
  noScheduleSubText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  // Selection Header
  selectionHeader: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  // Task Buttons with Radio
  taskButton: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    borderLeftWidth: 5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskButtonSelected: {
    backgroundColor: '#F0F7FF',
    borderWidth: 1.5,
    borderColor: '#2196F3',
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  disabledButton: {
    backgroundColor: '#f5f5f5',
    borderLeftColor: '#ccc',
    opacity: 0.6,
  },
  // Radio Button
  radioButtonContainer: {
    marginRight: 12,
  },
  radioButtonUnselected: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#ccc',
  },
  radioButtonSelected: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  // Task Icon
  taskIconContainer: {
    marginRight: 12,
  },
  taskEmoji: {
    fontSize: 28,
  },
  // Task Info
  taskButtonTextContainer: {
    flex: 1,
  },
  taskButtonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  taskButtonTitleSelected: {
    color: '#1565C0',
  },
  taskButtonTitleDisabled: {
    color: '#999',
  },
  taskButtonSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  taskButtonSubtitleDisabled: {
    color: '#aaa',
  },
  requirementsPreview: {
    marginTop: 8,
  },
  requirementPreviewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  requirementPreviewText: {
    fontSize: 11,
    marginLeft: 4,
    fontWeight: '500',
  },
  // Selected Task Card
  selectedTaskCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 18,
    marginTop: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedTaskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    justifyContent: 'center',
  },
  selectedTaskTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
    marginLeft: 8,
  },
  selectedTaskDetails: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },
  selectedTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  selectedTaskLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    marginRight: 10,
    width: 70,
  },
  selectedTaskValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  // Requirements Box
  requirementsBox: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
  },
  requirementsBoxTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
    flex: 1,
  },
  spacer: {
    height: 20,
  },
  // Bottom Container
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  executeButton: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  executeButtonDisabled: {
    backgroundColor: '#BBDEFB',
    shadowOpacity: 0,
    elevation: 2,
  },
  executeButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  executeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  executeButtonSubtext: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: '#f44336',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default TasksScreen;