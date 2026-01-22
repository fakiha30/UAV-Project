// api/pestApi.js - Complete file
import { Platform } from 'react-native';

// const BASE_URL = 'http://10.227.107.101:5000';
const BASE_URL="http://10.31.65.101:5000";

// Helper function to create FormData
const createVideoFormData = (videoUri) => {
  const formData = new FormData();
  
  const filename = videoUri.split('/').pop();
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `video/${match[1]}` : 'video/mp4';
  const uri = Platform.OS === 'ios' ? videoUri.replace('file://', '') : videoUri;

  formData.append('video', {
    uri: uri,
    type: type,
    name: filename || 'field_video.mp4',
  });

  return formData;
};

// Main Pest Detection API
export const detectPests = async ({
  videoFile,
  farmerID,
  geofenceID,
  farmerName,
  geofenceName,
  adminID,
  onProcessingProgress,
  pestId = '0',      // NEW: Add default value
  spray = '',
}) => {
  try {
    console.log('🚀 Pest Detection API Called');
    
    // Validate required parameters
    if (!videoFile) throw new Error('Video file is required');
    if (!farmerID) throw new Error('Farmer ID is required');
    if (!geofenceID) throw new Error('Geofence ID is required');
    if (!adminID) throw new Error('Admin ID is required');

    const formData = createVideoFormData(videoFile);
    
    // // Create URL with query params
    // const url = `${BASE_URL}/detectPests?` + new URLSearchParams({
    //   farmer_id: farmerID.toString(),
    //   geofence_id: geofenceID,
    //   farmer_name: farmerName || '',
    //   geofence_name: geofenceName || '',
    //   admin_id: adminID.toString(),
    // }).toString();

        const url = `${BASE_URL}/detectPests?farmer_id=${farmerID}&geofence_id=${geofenceID}&farmer_name=${farmerName}&geofence_name=${geofenceName}&admin_id=${adminID}&pest_id=${pestId}&spray=${encodeURIComponent(spray)}`;

    console.log('📤 Sending request to:', url);

    // Initial progress
    onProcessingProgress?.(0.1);

    // Make API call
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('📥 Response Status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Server Error:', errorText);
      throw new Error(`Server error: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ API Success:', result.message);

    // Final progress
    onProcessingProgress?.(1.0);

    return {
      success: true,
      message: result.message,
      image: result.image,
      pestDetected: result.message?.toLowerCase().includes('detected') || false,
    };

  } catch (error) {
    console.error('❌ Pest Detection Failed:', error);
    
    return {
      success: false,
      error: error.message || 'Pest detection failed. Please try again.',
      pestDetected: false,
    };
  }
};

// api/api.js میں یہ functions شامل کریں:
export const getPestHistory = async (adminId) => {
  try {
    const response = await fetch(`${BASE_URL}/getPestHistory/${adminId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching pest history:', error);
    throw error;
  }
};

export const getPestImage = async (pestId) => {
  try {
    const response = await fetch(`${BASE_URL}/getPestImage/${pestId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching pest image:', error);
    throw error;
  }
};

// Get Pest History Logs
export const getPestHistoryLogs = async (pestId) => {
  try {
    console.log('📥 Fetching pest logs for ID:', pestId);
    
    const response = await fetch(`${BASE_URL}/getPestHistoryLogs/${pestId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Get Pest Logs Error:', errorText);
      throw new Error(`Server error: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Pest Logs Received:', result.length || 0, 'records');
    
    return result;

  } catch (error) {
    console.error('❌ Fetch Pest Logs Failed:', error);
    throw error;
  }
};

export const getPestLogImage = async (logId) => {
  try {
    console.log('🖼️ Fetching pest log image for ID:', logId);
    
    const response = await fetch(`${BASE_URL}/getPestLogImage/${logId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ Pest Log Image Received:', data.resulting_image ? 'Yes' : 'No');
    
    return data;
  } catch (error) {
    console.error('❌ Error fetching pest log image:', error);
    throw error;
  }
};


// Export as object (optional)
export const pestApi = {
  detectPests,
  getPestHistory,
  getPestImage,
  getPestHistoryLogs,
  getPestLogImage

};