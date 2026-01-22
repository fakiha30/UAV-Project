import axios from 'axios';
import { Platform } from 'react-native';

// const API_BASE_URL = 'http://10.227.107.101:5000';
const API_BASE_URL="http://10.31.65.101:5000";


// Water Theft Detection API Service
class apiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.api = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Helper function to create FormData for video upload
   */
  createVideoFormData = (videoUri) => {
    const formData = new FormData();
    
    // Get filename from URI
    const filename = videoUri.split('/').pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `video/${match[1]}` : 'video/mp4';

    // Create file object for FormData
    formData.append('video', {
      uri: Platform.OS === 'ios' ? videoUri.replace('file://', '') : videoUri,
      type: type,
      name: filename,
    });

    return formData;
  };

  /**
   * Main water theft detection function
   */
  detectWaterTheft = async ({
    videoFile,
    videoDay,
    videoStart,
    videoEnd,
    allowedDay,
    allowedStart,
    allowedEnd,
    farmerID,
    geofenceID,
    farmerName,
    geofenceName,
    adminID,
    onProcessingProgress,
  }) => {
    try {
      console.log('Starting water theft detection...');
      
      const formData = this.createVideoFormData(videoFile);

      // Prepare parameters
      const params = {
        video_day: videoDay,
        video_start: videoStart,
        video_end: videoEnd,
        allowed_day: allowedDay,
        allowed_start: allowedStart,
        allowed_end: allowedEnd,
        farmer_id: farmerID,
        geofence_id: geofenceID,
        farmer_name: farmerName,
        geofence_name: geofenceName,
        admin_id: adminID,
      };

      console.log('API Parameters:', params);

      // Initial progress
      if (onProcessingProgress) {
        onProcessingProgress(0.1);
      }

      // Make API call
      const response = await axios.post(`${this.baseURL}/detectWater`, formData, {
        params: params,
        headers: {
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json',
        },
        timeout: 300000, // 5 minutes timeout
        onUploadProgress: (progressEvent) => {
          if (onProcessingProgress && progressEvent.total) {
            const progress = (progressEvent.loaded / progressEvent.total) * 0.8;
            onProcessingProgress(progress);
          }
        },
      });

      // Final progress
      if (onProcessingProgress) {
        onProcessingProgress(1.0);
      }

      console.log('API Response:', response.data);
      return response.data;

    } catch (error) {
      console.error('Water theft API error:', error);
      
      let errorMessage = 'Failed to process video. Please try again.';
      
      if (error.response) {
        errorMessage = error.response.data?.message || 
                      error.response.data?.error || 
                      `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = 'No response from server. Please check your internet connection.';
      } else if (error.message.includes('timeout')) {
        errorMessage = 'Request timeout. The video might be too large.';
      }

      throw new Error(errorMessage);
    }
  };

  /**
   * Test API connection
   */
  testConnection = async () => {
    try {
      const response = await axios.get(`${this.baseURL}/`, { timeout: 5000 });
      return { success: true, message: 'Server is reachable' };
    } catch (error) {
      return { 
        success: false, 
        message: error.message || 'Cannot connect to server' 
      };
    }
  };
}

// Export singleton instance
const waterTheftAPIService = new WaterTheftAPIService();

// api/api.js mein yeh function add karein
export const getWaterTheftRecent = async (adminId) => {
  try {
    const response = await getWaterTheftHistory(adminId);
    if (response.success) {
      // Return only latest 3 records
      const latestThree = response.data.slice(0, 3);
      return {
        success: true,
        data: latestThree,
        count: latestThree.length
      };
    }
    return response;
  } catch (error) {
    return {
      success: false,
      error: error.message,
      data: []
    };
  }
};
export default waterTheftAPIService;