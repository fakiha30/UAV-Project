
// GeofenceService.js - FINAL WORKING VERSION
// const API_BASE_URL = 'http://10.227.107.101:5000';
const API_BASE_URL="http://10.31.65.101:5000";

export const GeofenceService = {
  // Create Geofence API
  createGeofence: async (geofenceData) => {
    try {
      console.log('🚀 [1/2] Creating geofence entry...');
      
      console.log(geofenceData.id);

      const response = await fetch(`${API_BASE_URL}/createGeofence/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: geofenceData.id,
          name: geofenceData.name,
          farmer_id: geofenceData.farmer_id
        })
      });

      const responseText = await response.text();
      
      if (!response.ok) {
        console.log('❌ createGeofence API Error:', responseText);
        throw new Error(`Failed to create geofence: ${responseText}`);
      }

      const result = JSON.parse(responseText);
      console.log('✅ [1/2] Geofence created:', result);
      return { success: true, data: result };
      
    } catch (error) {
      console.log('❌ createGeofence Error:', error.message);
      throw error;
    }
  },

  // Save Geofence Points API - WORKING FORMAT
  saveGeofencePoints: async (geofenceId, points) => {
    try {
      console.log('💾 [2/2] Saving geofence points...');
      console.log('📊 Points count:', points.length);
      
      // Convert UUID to uppercase as per your successful Postman test
      const formattedGeofenceId = geofenceId.toUpperCase();
      
      // Prepare points array in EXACT format that works
      const geofencePoints = points.map(point => ({
        lat: parseFloat(point.lat),  // Ensure it's a number
        lng: parseFloat(point.lng)   // Ensure it's a number
      }));

      // Create EXACT payload that works (as per your Postman test)
      const payload = {
        geofence_id: formattedGeofenceId,  // UPPERCASE UUID
        geofencePoints: geofencePoints     // Array of {lat, lng}
      };

      console.log('📦 Payload being sent:', JSON.stringify(payload, null, 2));
      
      const response = await fetch(`${API_BASE_URL}/allocateGeofencePoints/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      const responseText = await response.text();
      console.log('📨 Server response:', responseText);
      
      if (!response.ok) {
        console.log('❌ allocateGeofencePoints API Error:', responseText);
        throw new Error(`Failed to save points: ${responseText}`);
      }

      const result = JSON.parse(responseText);
      console.log('✅ [2/2] Points saved successfully:', result);
      return { 
        success: true, 
        data: result 
      };

    } catch (error) {
      console.log('❌ saveGeofencePoints Error:', error.message);
      throw new Error(`Points save failed: ${error.message}`);
    }
  },

  // Combined method: Create geofence AND save points
  createGeofenceWithPoints: async (geofenceName, farmerId, points) => {
    try {
      console.log('🎯 Starting complete geofence creation process...');
      
      // Step 1: Generate UUID
      const geofenceId = generateUUID();
      const formattedGeofenceId = geofenceId.toUpperCase();
      
      console.log('🆔 Generated Geofence ID:', formattedGeofenceId);
      
      // Step 2: Create geofence entry
      const geofenceData = {
        id: formattedGeofenceId,
        name: geofenceName,
        farmer_id: farmerId
      };
      
      const createResult = await GeofenceService.createGeofence(geofenceData);
      
      if (!createResult.success) {
        throw new Error('Failed to create geofence entry');
      }
      
      console.log('✅ Step 1: Geofence entry created');
      
      // Step 3: Save points
      const pointsResult = await GeofenceService.saveGeofencePoints(formattedGeofenceId, points);
      
      if (!pointsResult.success) {
        throw new Error('Failed to save geofence points');
      }
      
      console.log('✅ Step 2: Geofence points saved');
      
      return {
        success: true,
        data: {
          geofenceId: formattedGeofenceId,
          geofenceName: geofenceName,
          pointsCount: points.length,
          message: 'Geofence created and points saved successfully'
        }
      };
      
    } catch (error) {
      console.log('❌ Complete geofence creation failed:', error.message);
      throw error;
    }
  },

  // Get Geofences by Farmer ID
  getGeofenceByFarmerId: async (farmerId) => {
    try {
      console.log('📡 Fetching geofences for farmer ID:', farmerId);
      
      const response = await fetch(`${API_BASE_URL}/getGeofence/${farmerId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Geofences fetched successfully');
      return result;
      
    } catch (error) {
      console.log('❌ getGeofenceByFarmerId Error:', error.message);
      throw error;
    }
  }
};

// UUID Generator
export const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};