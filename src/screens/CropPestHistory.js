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
// } from 'react-native';
// import { useFocusEffect } from '@react-navigation/native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { getPestHistory } from '../api/pestApi';
// import { AuthContext } from '../../App';

// const CropPestHistory = ({ navigation }) => {
//   const { adminId } = useContext(AuthContext);
//   const [pestData, setPestData] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // Fetch crop pest history
//   const fetchPestHistory = useCallback(async (showLoader = true) => {
//     if (!adminId) {
//       Alert.alert('Error', 'Admin ID not found. Please login again.');
//       setLoading(false);
//       return;
//     }

//     if (showLoader) {
//       setLoading(true);
//     }

//     try {
//       const response = await getPestHistory(adminId);
//       console.log('Pest History API Response:', response);
      
//       // Check if response is array
//       let data = [];
//       if (Array.isArray(response)) {
//         data = response;
//       } else if (response && Array.isArray(response)) {
//         data = response;
//       }
      
//       console.log('Processed Pest Data:', data);
      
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
//         setPestData(sortedData);
//       } else {
//         setPestData([]);
//       }
//     } catch (err) {
//       console.error('Fetch error:', err);
//       Alert.alert('Error', 'Failed to fetch pest history. Please try again.');
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [adminId]);

//   // Load data when screen comes into focus
//   useFocusEffect(
//     useCallback(() => {
//       fetchPestHistory();
//     }, [fetchPestHistory])
//   );

//   // Pull to refresh
//   const onRefresh = useCallback(() => {
//     setRefreshing(true);
//     fetchPestHistory(false);
//   }, [fetchPestHistory]);

//   // ✅ SMART NAVIGATION FUNCTION
//   const handleCardPress = (item) => {
//     const pestDetected = item.isPestDetected === 1 || item.isPestDetected === true;
//     const affectedPercentage = parseFloat(item.affected_percentage) || 0;
//     const hasAffectedArea = affectedPercentage > 0;
    
//     const farmerName = item.farmerName || 'Unknown Farmer';
//     const geofenceName = item.geofenceName || 'Unknown';
//     const date = item.date || 'N/A';
    
//     // CASE 1: Pests Detected AND Affected Area > 0%
//     if (pestDetected && hasAffectedArea) {
//       console.log('Pests detected with affected area, navigating to details');
//       navigation.navigate('PestDetectionDetails', { 
//         pestData: item 
//       });
//     }
//     // CASE 2: No Pests OR Affected Area = 0%
//     else {
//       console.log('No pests or zero affected area, showing alert');
      
//       const alertTitle = pestDetected ? '⚠️ No Affected Area' : '✅ No Pests Detected';
//       const alertMessage = `Farmer: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}\n\n${
//         pestDetected 
//           ? 'Pests were detected but affected area is 0%.'
//           : 'No pests were detected in this scan.'
//       }`;
      
//       Alert.alert(
//         alertTitle,
//         alertMessage,
//         [{ text: 'OK', style: 'default' }]
//       );
//     }
//   };

//   // ✅ Render card with smart navigation
//   const renderCard = ({ item, index }) => {
//     const pestDetected = item.isPestDetected === 1 || item.isPestDetected === true;
//     const affectedPercentage = parseFloat(item.affected_percentage) || 0;
//     const hasAffectedArea = affectedPercentage > 0;
    
//     const farmerName = item.farmerName || 'Unknown Farmer';
//     const geofenceName = item.geofenceName || 'Unknown';
//     const date = item.date || 'N/A';
    
//     return (
//       <TouchableOpacity
//         style={[
//           styles.card,
//           pestDetected ? styles.pestCard : styles.noPestCard,
//           // Add visual indicator for clickable vs non-clickable
//           pestDetected && hasAffectedArea ? styles.clickableCard : styles.nonClickableCard
//         ]}
//         onPress={() => handleCardPress(item)}
//         activeOpacity={0.9}
//       >
//         <View style={styles.cardContent}>
//           {/* Icon */}
//           <View style={[
//             styles.iconContainer,
//             pestDetected ? styles.pestIconBg : styles.noPestIconBg
//           ]}>
//             {pestDetected ? (
//               <Icon name="bug-report" size={24} color="#D32F2F" />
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
            
//             {/* ✅ CHANGED: Show affected percentage ONLY if pest detected */}
//             {pestDetected && item.affected_percentage !== undefined && (
//               <Text style={[
//                 styles.percentageText,
//                 affectedPercentage > 0 ? styles.percentagePositive : styles.percentageZero
//               ]}>
//                 Affected: {item.affected_percentage}%
//               </Text>
//             )}
            
//             {/* ✅ CHANGED: Show "No Pests Detected" message when no pests */}
//             {!pestDetected && (
//               <Text style={styles.noPestText}>
//                 ✅ No pests detected
//               </Text>
//             )}
//           </View>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // Render loading
//   const renderLoading = () => (
//     <View style={styles.loadingContainer}>
//       <ActivityIndicator size="large" color="#FF9800" />
//       <Text style={styles.loadingText}>Loading pest history...</Text>
//     </View>
//   );

//   // Render empty state
//   const renderEmptyState = () => (
//     <View style={styles.emptyContainer}>
//       <Icon name="bug-report" size={80} color="#BDBDBD" />
//       <Text style={styles.emptyTitle}>No Pest History</Text>
//       <Text style={styles.emptyText}>
//         No crop pest records found for your account.
//       </Text>
//       <TouchableOpacity 
//         style={styles.retryButton}
//         onPress={() => fetchPestHistory(true)}
//       >
//         <Text style={styles.retryButtonText}>Refresh</Text>
//       </TouchableOpacity>
//     </View>
//   );

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <Text style={styles.headerTitle}> Crop Pests</Text>
        
//       {/* Main Content */}
//       <View style={styles.container}>
//         {loading && !refreshing ? (
//           renderLoading()
//         ) : pestData.length === 0 ? (
//           renderEmptyState()
//         ) : (
//           <FlatList
//             data={pestData}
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
//                 colors={['#FF9800']}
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
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#333333',
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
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
//   retryButton: {
//     backgroundColor: '#FF9800',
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
//     borderLeftColor: '#4CAF50',
//   },
//   nonClickableCard: {
//     borderLeftWidth: 4,
//     borderLeftColor: '#BDBDBD',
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
//   pestIconBg: {
//     backgroundColor: '#FFF3E0',
//   },
//   noPestIconBg: {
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
//     marginBottom: 2,
//   },
//   percentageText: {
//     fontSize: 12,
//     fontWeight: '600',
//     marginTop: 4,
//   },
//   percentagePositive: {
//     color: '#D32F2F',
//   },
//   percentageZero: {
//     color: '#666',
//   },
//   noPestText: {
//     fontSize: 12,
//     color: '#388E3C',
//     fontWeight: '600',
//     marginTop: 4,
//   },
//   bottomSpacing: {
//     height: 30,
//   },
// });

// export default CropPestHistory;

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
import { getPestHistory } from '../api/pestApi';
import { AuthContext } from '../../App';

const CropPestHistory = ({ navigation }) => {
  const { adminId } = useContext(AuthContext);
  const [pestData, setPestData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState({
    percentageRange: null,
    severity: null,
    dateRange: null,
  });

  // Percentage filter options
  const percentageRanges = [
    { label: 'All', value: null },
    { label: 'High (>50%)', value: { min: 50, max: 100 } },
    { label: 'Medium (20-50%)', value: { min: 20, max: 50 } },
    { label: 'Low (<20%)', value: { min: 0, max: 20 } },
    { label: 'Custom Range', value: 'custom' },
  ];

  // Custom range state
  const [customRange, setCustomRange] = useState({ min: '', max: '' });

  // Fetch crop pest history
  const fetchPestHistory = useCallback(async (showLoader = true) => {
    if (!adminId) {
      Alert.alert('Error', 'Admin ID not found. Please login again.');
      setLoading(false);
      return;
    }

    if (showLoader) {
      setLoading(true);
    }

    try {
      const response = await getPestHistory(adminId);
      console.log('Pest History API Response:', response);
      
      let data = [];
      if (Array.isArray(response)) {
        data = response;
      } else if (response && Array.isArray(response)) {
        data = response;
      }
      
      console.log('Processed Pest Data:', data);
      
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
        setPestData(sortedData);
        setFilteredData(sortedData);
      } else {
        setPestData([]);
        setFilteredData([]);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      Alert.alert('Error', 'Failed to fetch pest history. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [adminId]);

  // ✅ UPDATED: Apply search and filters with PARTIAL PERCENTAGE MATCHING
  const applyFilters = useCallback(() => {
    if (!pestData.length) {
      setFilteredData([]);
      return;
    }

    let result = [...pestData];

    // 1. Apply text search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      
      // Smart search logic with PARTIAL MATCHING
      result = result.filter(item => {
        const farmerName = (item.farmerName || '').toLowerCase();
        const geofenceName = (item.geofenceName || '').toLowerCase();
        const date = (item.date || '').toLowerCase();
        const affectedPercent = parseFloat(item.affected_percentage) || 0;
        const percentString = item.affected_percentage?.toString() || '';
        
        // ✅ PARTIAL MATCHING LOGIC: Check if query is part of percentage string
        // Example: "38" matches "38.24", "38.50", "38", "138.00"
        if (percentString.includes(query)) {
          return true;
        }
        
        // ✅ Check if percentage starts with query (for beginning digits)
        // Example: "38" matches "38.24" (starts with 38)
        if (percentString.startsWith(query)) {
          return true;
        }
        
        // ✅ Check for partial match in integer part
        // Example: "38" matches "38.24" (integer part is 38)
        const integerPart = percentString.split('.')[0];
        if (integerPart === query) {
          return true;
        }
        
        // ✅ Check for partial match in decimal part
        // Example: "24" matches "38.24" (decimal part contains 24)
        if (percentString.includes('.')) {
          const decimalPart = percentString.split('.')[1];
          if (decimalPart && decimalPart.includes(query)) {
            return true;
          }
        }
        
        // ✅ Handle numeric queries with partial matching
        const isNumericQuery = !isNaN(parseFloat(query)) && isFinite(query);
        if (isNumericQuery) {
          const queryPercent = parseFloat(query);
          
          // Check for exact match
          if (Math.abs(affectedPercent - queryPercent) < 0.01) {
            return true;
          }
          
          // Check if query matches beginning of percentage
          // Example: "3" matches "38.24", "30.50", "3.14"
          const percentStrNum = percentString.replace('.', '');
          const queryStr = query.replace('.', '');
          if (percentStrNum.startsWith(queryStr)) {
            return true;
          }
        }
        
        // ✅ Check for percentage with % sign (partial matching)
        if (query.includes('%')) {
          const percentStr = query.replace('%', '').trim();
          if (percentString.includes(percentStr)) {
            return true;
          }
        }
        
        // Handle percentage-based searches with operators
        if (query.includes('>') || query.includes('<') || query.includes('-')) {
          // Handle greater than operator
          if (query.includes('>')) {
            const parts = query.split('>');
            if (parts.length === 2) {
              const percentStr = parts[1].trim();
              const percent = parseFloat(percentStr);
              if (!isNaN(percent)) {
                return affectedPercent > percent;
              }
            }
          }
          
          // Handle less than operator
          if (query.includes('<')) {
            const parts = query.split('<');
            if (parts.length === 2) {
              const percentStr = parts[1].trim();
              const percent = parseFloat(percentStr);
              if (!isNaN(percent)) {
                return affectedPercent < percent;
              }
            }
          }
          
          // Handle range operator (e.g., "20-50")
          if (query.includes('-') && !query.includes('>') && !query.includes('<')) {
            const parts = query.split('-').map(p => {
              const num = parseFloat(p.trim());
              return isNaN(num) ? 0 : num;
            });
            if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
              return affectedPercent >= parts[0] && affectedPercent <= parts[1];
            }
          }
        }
        
        // Handle severity keywords
        const severityKeywords = {
          'high': ['high', 'severe', 'critical', 'serious', 'major'],
          'medium': ['medium', 'moderate', 'average'],
          'low': ['low', 'minor', 'light', 'small', 'minimal']
        };
        
        for (const [severity, keywords] of Object.entries(severityKeywords)) {
          if (keywords.some(keyword => query.includes(keyword))) {
            switch (severity) {
              case 'high': return affectedPercent > 50;
              case 'medium': return affectedPercent >= 20 && affectedPercent <= 50;
              case 'low': return affectedPercent < 20;
            }
          }
        }
        
        // Handle "percent" or "percentage" keyword
        if (query.includes('percent') || query.includes('percentage')) {
          // Extract number from query like "25 percent"
          const match = query.match(/(\d+(\.\d+)?)/);
          if (match) {
            const num = match[1];
            // Check partial match in percentage string
            if (percentString.includes(num)) {
              return true;
            }
          }
        }
        
        // Normal text search
        const matchesText = farmerName.includes(query) || 
               geofenceName.includes(query) || 
               date.includes(query);
        
        // Also check if any part of percentage matches
        const percentParts = percentString.split('.');
        const matchesPercentParts = percentParts.some(part => part.includes(query));
        
        return matchesText || matchesPercentParts;
      });
    }

    // 2. Apply percentage range filter
    if (activeFilters.percentageRange) {
      if (activeFilters.percentageRange === 'custom') {
        const min = parseFloat(customRange.min) || 0;
        const max = parseFloat(customRange.max) || 100;
        result = result.filter(item => {
          const percent = parseFloat(item.affected_percentage) || 0;
          return percent >= min && percent <= max;
        });
      } else {
        const { min, max } = activeFilters.percentageRange;
        result = result.filter(item => {
          const percent = parseFloat(item.affected_percentage) || 0;
          return percent >= min && percent <= max;
        });
      }
    }

    // 3. Apply severity filter
    if (activeFilters.severity) {
      result = result.filter(item => {
        const percent = parseFloat(item.affected_percentage) || 0;
        switch (activeFilters.severity) {
          case 'high': return percent > 50;
          case 'medium': return percent >= 20 && percent <= 50;
          case 'low': return percent < 20;
          default: return true;
        }
      });
    }

    setFilteredData(result);
  }, [pestData, searchQuery, activeFilters, customRange]);

  // Effect to apply filters when dependencies change
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchPestHistory();
    }, [fetchPestHistory])
  );

  // Pull to refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPestHistory(false);
  }, [fetchPestHistory]);

  // Handle search input
  const handleSearch = (text) => {
    setSearchQuery(text);
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setActiveFilters({
      percentageRange: null,
      severity: null,
      dateRange: null,
    });
    setCustomRange({ min: '', max: '' });
    setShowFilters(false);
  };

  // Get active filter count
  const getActiveFilterCount = () => {
    let count = 0;
    if (searchQuery.trim()) count++;
    if (activeFilters.percentageRange) count++;
    if (activeFilters.severity) count++;
    return count;
  };

  // ✅ SMART NAVIGATION FUNCTION
  const handleCardPress = (item) => {
    const pestDetected = item.isPestDetected === 1 || item.isPestDetected === true;
    const affectedPercentage = parseFloat(item.affected_percentage) || 0;
    const hasAffectedArea = affectedPercentage > 0;
    
    const farmerName = item.farmerName || 'Unknown Farmer';
    const geofenceName = item.geofenceName || 'Unknown';
    const date = item.date || 'N/A';
    
    if (pestDetected && hasAffectedArea) {
      navigation.navigate('PestDetectionDetails', { 
        pestData: item 
      });
    } else {
      Alert.alert(
        pestDetected ? '⚠️ No Affected Area' : '✅ No Pests Detected',
        `Farmer: ${farmerName}\nGeofence: ${geofenceName}\nDate: ${date}\n\n${
          pestDetected 
            ? 'Pests were detected but affected area is 0%.'
            : 'No pests were detected in this scan.'
        }`,
        [{ text: 'OK' }]
      );
    }
  };

  // ✅ Render card with search highlighting
  const renderCard = ({ item, index }) => {
    const pestDetected = item.isPestDetected === 1 || item.isPestDetected === true;
    const affectedPercentage = parseFloat(item.affected_percentage) || 0;
    const hasAffectedArea = affectedPercentage > 0;
    
    const farmerName = item.farmerName || 'Unknown Farmer';
    const geofenceName = item.geofenceName || 'Unknown';
    const date = item.date || 'N/A';
    
    // Determine severity color
    let severityColor = '#4CAF50'; // Default (no pest)
    if (pestDetected) {
      if (affectedPercentage > 20) severityColor = '#D32F2F'; // High
      // else if (affectedPercentage >= 20) severityColor = '#FF9800'; // Medium
      // else severityColor = '#FFC107'; // Low
      else severityColor = '#D32F2F'; // Low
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
            {pestDetected ? (
              <Icon name="bug-report" size={24} color={severityColor} />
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
              Date: {date}
            </Text>
            
            {/* Percentage with severity indicator */}
            {pestDetected && item.affected_percentage !== undefined && (
              <View style={styles.percentageRow}>
                <Text style={[styles.percentageText, { color: severityColor }]}>
                  Affected: {item.affected_percentage}%
                </Text>
                {/* <View style={[styles.severityDot, { backgroundColor: severityColor }]} />
                <Text style={[styles.severityText, { color: severityColor }]}>
                  {affectedPercentage > 50 ? 'High' : 
                   affectedPercentage >= 20 ? 'Medium' : 'Low'}
                </Text> */}
              </View>
            )}
            
            {/* No pests message */}
            {!pestDetected && (
              <Text style={styles.noPestText}>
                ✅ No pests detected
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // Render loading
  const renderLoading = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#FF9800" />
      <Text style={styles.loadingText}>Loading pest history...</Text>
    </View>
  );

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="search-off" size={80} color="#BDBDBD" />
      <Text style={styles.emptyTitle}>
        {searchQuery || getActiveFilterCount() > 0 ? 'No Matching Results' : 'No Pest History'}
      </Text>
      <Text style={styles.emptyText}>
        {searchQuery || getActiveFilterCount() > 0 
          ? 'Try a different search term or clear filters'
          : 'No crop pest records found for your account.'}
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
        <Text style={styles.headerTitle}>Crop Pest History</Text>
        {/* <Text style={styles.headerSubtitle}>
          Search and filter by percentage or name
        </Text> */}
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Icon name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by % or farmer name"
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
            
            {/* {activeFilters.percentageRange && (
              <View style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>
                  {activeFilters.percentageRange === 'custom' 
                    ? `Range: ${customRange.min || 0}%-${customRange.max || 100}%`
                    : percentageRanges.find(f => f.value === activeFilters.percentageRange)?.label}
                </Text>
                <TouchableOpacity onPress={() => setActiveFilters(prev => ({...prev, percentageRange: null}))}>
                  <Icon name="close" size={14} color="#666" />
                </TouchableOpacity>
              </View>
            )}
            
            {activeFilters.severity && (
              <View style={styles.activeFilterChip}>
                <Text style={styles.activeFilterText}>
                  Severity: {activeFilters.severity.charAt(0).toUpperCase() + activeFilters.severity.slice(1)}
                </Text>
                <TouchableOpacity onPress={() => setActiveFilters(prev => ({...prev, severity: null}))}>
                  <Icon name="close" size={14} color="#666" />
                </TouchableOpacity>
              </View>
            )} */}
            
            <TouchableOpacity style={styles.clearAllButton} onPress={clearFilters}>
              <Text style={styles.clearAllText}>Clear All</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {/* Results Count */}
      {!loading && pestData.length > 0 && (
        <View style={styles.resultsInfo}>
          {/* <Text style={styles.resultsText}>
            Showing {filteredData.length} of {pestData.length} records
            {getActiveFilterCount() > 0 && ' (filtered)'}
          </Text> */}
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
                colors={['#FF9800']}
              />
            }
            ListFooterComponent={() => (
              <View style={styles.bottomSpacing} />
            )}
          />
        )}
      </View>

      {/* Filter Modal */}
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
        <Text style={styles.modalTitle}>Filter Results</Text>
        <TouchableOpacity onPress={() => setShowFilters(false)}>
          <Icon name="close" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.modalBody}>
        {/* Percentage Range Filter - FIXED */}
        <View style={styles.filterSection}>
          <Text style={styles.filterSectionTitle}>
            <Icon name="percent" size={18} color="#333" /> Percentage Range
          </Text>
          
          {/* All Option */}
          <TouchableOpacity
            style={[
              styles.filterOption,
              activeFilters.percentageRange === null && styles.filterOptionSelected,
            ]}
            onPress={() => {
              setActiveFilters(prev => ({
                ...prev,
                percentageRange: null
              }));
            }}
          >
            <View style={styles.filterOptionLeft}>
              <View style={[
                styles.radioOuter,
                activeFilters.percentageRange === null && styles.radioOuterSelected,
              ]}>
                {activeFilters.percentageRange === null && (
                  <View style={styles.radioInner} />
                )}
              </View>
              <Text style={styles.filterOptionText}>All</Text>
            </View>
          </TouchableOpacity>
          
          {/* High (>50%) */}
          <TouchableOpacity
            style={[
              styles.filterOption,
              activeFilters.percentageRange?.min === 50 && 
              activeFilters.percentageRange?.max === 100 && 
              styles.filterOptionSelected,
            ]}
            onPress={() => {
              setActiveFilters(prev => ({
                ...prev,
                percentageRange: { min: 50, max: 100 }
              }));
            }}
          >
            <View style={styles.filterOptionLeft}>
              <View style={[
                styles.radioOuter,
                activeFilters.percentageRange?.min === 50 && 
                activeFilters.percentageRange?.max === 100 && 
                styles.radioOuterSelected,
              ]}>
                {activeFilters.percentageRange?.min === 50 && 
                 activeFilters.percentageRange?.max === 100 && (
                  <View style={styles.radioInner} />
                )}
              </View>
              <Text style={styles.filterOptionText}>High (50%)</Text>
            </View>
            <Text style={styles.filterOptionHint}>50% - 100%</Text>
          </TouchableOpacity>
          
          {/* Medium (20-50%) */}
          <TouchableOpacity
            style={[
              styles.filterOption,
              activeFilters.percentageRange?.min === 20 && 
              activeFilters.percentageRange?.max === 50 && 
              styles.filterOptionSelected,
            ]}
            onPress={() => {
              setActiveFilters(prev => ({
                ...prev,
                percentageRange: { min: 20, max: 50 }
              }));
            }}
          >
            <View style={styles.filterOptionLeft}>
              <View style={[
                styles.radioOuter,
                activeFilters.percentageRange?.min === 20 && 
                activeFilters.percentageRange?.max === 50 && 
                styles.radioOuterSelected,
              ]}>
                {activeFilters.percentageRange?.min === 20 && 
                 activeFilters.percentageRange?.max === 50 && (
                  <View style={styles.radioInner} />
                )}
              </View>
              <Text style={styles.filterOptionText}>Medium (20-50%)</Text>
            </View>
            <Text style={styles.filterOptionHint}>20% - 50%</Text>
          </TouchableOpacity>
          
          {/* Low (<20%) */}
          <TouchableOpacity
            style={[
              styles.filterOption,
              activeFilters.percentageRange?.min === 0 && 
              activeFilters.percentageRange?.max === 20 && 
              styles.filterOptionSelected,
            ]}
            onPress={() => {
              setActiveFilters(prev => ({
                ...prev,
                percentageRange: { min: 0, max: 20 }
              }));
            }}
          >
            <View style={styles.filterOptionLeft}>
              <View style={[
                styles.radioOuter,
                activeFilters.percentageRange?.min === 0 && 
                activeFilters.percentageRange?.max === 20 && 
                styles.radioOuterSelected,
              ]}>
                {activeFilters.percentageRange?.min === 0 && 
                 activeFilters.percentageRange?.max === 20 && (
                  <View style={styles.radioInner} />
                )}
              </View>
              <Text style={styles.filterOptionText}>Low (20%)</Text>
            </View>
            <Text style={styles.filterOptionHint}>0% - 20%</Text>
          </TouchableOpacity>
          
          {/* Custom Range */}
          <TouchableOpacity
            style={[
              styles.filterOption,
              activeFilters.percentageRange === 'custom' && styles.filterOptionSelected,
            ]}
            onPress={() => {
              setActiveFilters(prev => ({
                ...prev,
                percentageRange: 'custom'
              }));
            }}
          >
            <View style={styles.filterOptionLeft}>
              <View style={[
                styles.radioOuter,
                activeFilters.percentageRange === 'custom' && styles.radioOuterSelected,
              ]}>
                {activeFilters.percentageRange === 'custom' && (
                  <View style={styles.radioInner} />
                )}
              </View>
              <Text style={styles.filterOptionText}>Custom Range</Text>
            </View>
          </TouchableOpacity>
          
          {/* Custom Range Input */}
          {activeFilters.percentageRange === 'custom' && (
            <View style={styles.customRangeContainer}>
              <View style={styles.rangeInputRow}>
                <TextInput
                  style={styles.rangeInput}
                  placeholder="Min %"
                  keyboardType="numeric"
                  value={customRange.min}
                  onChangeText={(text) => setCustomRange(prev => ({...prev, min: text}))}
                />
                <Text style={styles.rangeSeparator}>to</Text>
                <TextInput
                  style={styles.rangeInput}
                  placeholder="Max %"
                  keyboardType="numeric"
                  value={customRange.max}
                  onChangeText={(text) => setCustomRange(prev => ({...prev, max: text}))}
                />
                <Text style={styles.rangePercent}>%</Text>
              </View>
            </View>
          )}
        </View>

        {/* Severity Filter */}
        {/* <View style={styles.filterSection}>
          <Text style={styles.filterSectionTitle}>
            <Icon name="warning" size={18} color="#333" /> Severity Level
          </Text>
          {['high', 'medium', 'low'].map((severity) => (
            <TouchableOpacity
              key={severity}
              style={[
                styles.filterOption,
                activeFilters.severity === severity && styles.filterOptionSelected,
              ]}
              onPress={() => {
                setActiveFilters(prev => ({
                  ...prev,
                  severity: activeFilters.severity === severity ? null : severity
                }));
              }}
            >
              <View style={styles.filterOptionLeft}>
                <Icon 
                  name={activeFilters.severity === severity ? "check-box" : "check-box-outline-blank"} 
                  size={22} 
                  color={activeFilters.severity === severity ? "#FF9800" : "#666"} 
                />
                <Text style={styles.filterOptionText}>
                  {severity.charAt(0).toUpperCase() + severity.slice(1)} Severity
                </Text>
              </View>
              <Text style={[
                styles.severityBadge,
                { backgroundColor: 
                  severity === 'high' ? '#D32F2F' : 
                  severity === 'medium' ? '#FF9800' : '#FFC107'
                }
              ]}>
                {severity === 'high' ? '>50%' : 
                 severity === 'medium' ? '20-50%' : '<20%'}
              </Text>
            </TouchableOpacity>
          ))}
        </View> */}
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
          onPress={() => setShowFilters(false)}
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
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
    backgroundColor: '#FF9800',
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
    backgroundColor: '#FF9800',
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
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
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
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 2,
  },
  farmType: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  dateText: {
    fontSize: 12,
    color: '#888888',
    marginBottom: 2,
  },
  percentageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  percentageText: {
    fontSize: 12,
    fontWeight: '600',
    marginRight: 8,
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  severityText: {
    fontSize: 11,
    fontWeight: '500',
  },
  noPestText: {
    fontSize: 12,
    color: '#388E3C',
    fontWeight: '600',
    marginTop: 4,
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
  filterOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  filterOptionSelected: {
    backgroundColor: '#FFF3E0',
  },
  filterOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioOuterSelected: {
    borderColor: '#FF9800',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF9800',
  },
  filterOptionText: {
    fontSize: 15,
    color: '#333',
  },
  filterOptionHint: {
    fontSize: 12,
    color: '#666',
  },
  customRangeContainer: {
    marginTop: 10,
    padding: 15,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  rangeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rangeInput: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    textAlign: 'center',
  },
  rangeSeparator: {
    marginHorizontal: 10,
    color: '#666',
  },
  rangePercent: {
    marginLeft: 5,
    color: '#666',
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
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
    backgroundColor: '#FF9800',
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

export default CropPestHistory;