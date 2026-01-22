// api/waterStressApi.js
// API_BASE_URL="http://10.227.107.101:5000";
const API_BASE_URL="http://10.31.65.101:5000";

// Water Stress Detection API
export const detectStress = async (data) => {
  try {
    const formData = new FormData();
    
    // Video file append karein
    formData.append('video', {
      uri: data.videoFile,
      type: 'video/mp4',
      name: 'stress_video.mp4'
    });

    // Query parameters
    const params = new URLSearchParams({
      farmer_id: data.farmerID,
      geofence_id: data.geofenceID,
      farmer_name: data.farmerName,
      geofence_name: data.geofenceName,
      admin_id: data.adminID
    });

    const response = await fetch(`${API_BASE_URL}/detectStress?${params}`, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Water Stress Detection Error:', error);
    throw error;
  }
};

// Water Stress Image API
export const getStressImage = async (stressId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/getStressImage/${stressId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching stress image:', error);
    throw error;
  }
};

// Water Stress History API
export const getStressHistory = async (adminId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/getStressHistory/${adminId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching stress history:', error);
    throw error;
  }
};