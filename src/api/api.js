import axios from 'axios';

// const API_BASE_URL = 'http://10.146.18.101:5000';
// const API_BASE_URL = "http://172.16.124.128:5000";
// const API_BASE_URL= "http://10.227.107.101:5000";
const API_BASE_URL="http://10.31.65.101:5000";


export class Drone {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.adminId = data.admin_id;
        this.capacity = data.capacity;
        this.range = data.range;
        this.isAssigned = data.isAssigned;
    }
}



export class Farmer {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.username = data.username;
        this.dateRegistered = data.date_registered;
        this.droneId = data.drone_id;
        this.droneName = data.drone_name; // Keep drone_name
        this.adminId = data.admin_id;
    }
}

/**
 * Authenticates a user (admin or farmer) against the backend.
 * @param {string} role - The user's role ('admin' or 'farmer').
 * @param {string} username - The user's username.
 * @param {string} password - The user's password.
 * @returns {Promise<object>} The response data from the backend.
 */


const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const authenticateAdmin = async (username, password) => {
    try {
        
        const response = await api.get(`${API_BASE_URL}/authenticateAdmin/${username}/${password}`);
        return response.data;
    } catch (error) {
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            return { message: error.response.data.message || 'Server error. Please try again.' };
        } else if (error.request) {
            // The request was made but no response was received
            console.error('Network error:', error.message);
            return { message: 'No response from the server. Please check your network connection.' };
        } else {
            // Something happened in setting up the request that triggered an Error
            console.error('Request error:', error.message);
            return { message: 'An unknown error occurred.' };
        }
    }
};

export const authenticateFarmer = async (username, password) => {
    try {
        const response = await api.get('/authenticateFarmer/'+ username + '/' + password);
        return response.data;
    } catch (error) {
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            return { message: error.response.data.message || 'Server error. Please try again.' };
        } else if (error.request) {
            // The request was made but no response was received
            console.error('Network error:', error.message);
            return { message: 'No response from the server. Please check your network connection.' };
        } else {
            // Something happened in setting up the request that triggered an Error
            console.error('Request error:', error.message);
            return { message: 'An unknown error occurred.' };
        }
    }
};

/**
 * Registers a new admin user.
 * @param {string} name - The admin's full name.
 * @param {string} username - The admin's desired username.
 * @param {string} password - The admin's desired password.
 * @returns {Promise<object>} The response data from the backend.
 */
export const registerAdmin = async (name, username, password) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/createAdmin/`, { name, username, password });
        return response.data;
    } catch (error) {
        if (error.response) {
            // Throw the message received from the server if registration failed (e.g., username already exists)
            throw new Error(error.response.data.message || 'Registration failed due to a server error.');
        }
        // Throw a generic error for network or unknown issues
        throw new Error('Network or server issue. Please try again later.');
    }
};

/**
 * Registers a new farmer user.
 * @param {string} name - The farmer's full name.
 * @param {string} username - The farmer's desired username.
 * @param {string} password - The farmer's desired password.
 * @param {number} droneId - The farmer's assigned drone ID.
 * @param {number} adminId - The ID of the admin creating the farmer.
 * @returns {Promise<object>} The response data from the backend.
 */
export const registerFarmer = async (name, username, password, droneId, adminId) => {
    try {
        const date_registered = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
        const response = await axios.post('${API_BASE_URL}/createFarmer/', { 
            name, 
            username, 
            password, 
            date_registered,
            drone_id: droneId, 
            admin_id: adminId 
        });
        return response.data;
    } catch (error) {
        if (error.response) {
            throw new Error(error.response.data.message || 'Registration failed.');
        }
        throw new Error('Network or server issue. Please try again later.');
    }        
};

// This function handles the API call to add a new drone to the backend.
export const addDrone = async (droneData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/addDrone/`, droneData);
        // The backend returns a status code of 200 on success.
        // We'll return the entire response data for the screen to handle.
        return response.data;
    } catch (error) {
        // Log the full error to the console for debugging.
        console.error('API call to add drone failed:', error);

        // Throw a new error with a user-friendly message for the component.
        throw new Error(error.response?.data?.message || 'Failed to add drone due to a network error.');
    }
};

export const getDronesByAdminId = async (adminId) => {
    // Add a check to ensure a valid adminId is provided
    if (!adminId) {
        throw new Error('No Admin ID found. Please log in again.');
    }

    try {
        const response = await axios.get(`${API_BASE_URL}/getDrones/${adminId}`);
        if (response.data) {
            const drones = response.data.map(droneData => new Drone(droneData));
            // Sort the drones in descending order of their ID to show the newest ones first
            return drones.sort((a, b) => b.id - a.id);
        }
        return [];
    } catch (error) {
        if (error.response) {
            console.error('API Error Response:', error.response.data);
            throw new Error(error.response.data.message || 'Failed to fetch drones.');
        }
        console.error('Network Error:', error.message);
            throw new Error('Network or server issue.');
    }
};

/**
 * Deletes a drone by its ID.
 * @param {number} droneId - The ID of the drone to delete.
 * @returns {Promise<object>} The response data from the backend.
 */
export const deleteDrone = async (droneId) => {
    try {
        const response = await axios.delete(`${API_BASE_URL}/deleteDrone/${droneId}`);
        return response.data;
    } catch (error) {
        if (error.response) {
            throw new Error(error.response.data.message || 'Failed to delete drone.');
        }
        throw new Error('Network or server issue.');
    }
};
/**
 * Fetches all farmers associated with a specific admin ID.
 * @param {number} adminId - The ID of the admin.
 * @returns {Promise<Array<Farmer>>} A promise that resolves to an array of Farmer instances.
 */


export const getFarmersByAdminId = async (adminId) => {
    if (!adminId) throw new Error('No Admin ID found.');

    try {
        const response = await api.get(`/getFarmers/${adminId}`);
        if (response.data && Array.isArray(response.data)) {
            // Keep all API fields including drone_name
            return response.data.sort((a, b) => b.id - a.id);
        }
        return [];
    } catch (error) {
        console.error('Error fetching farmers:', error.response || error.message);
        return [];
    }
};

export const deleteFarmer = async (farmerId) => {
    try {
        const response = await api.delete(`/deleteFarmer/${farmerId}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting farmer:', error.response || error.message);
        throw new Error('Failed to delete farmer.');
    }
};


export const unAssignDrone = async (droneId) => {
    try {
        console.log(`Unassigning drone ${droneId}...`);
        
        // Check if endpoint exists
        const response = await axios.put(`${API_BASE_URL}/unAssignDrone/${droneId}/`);
        
        console.log('Drone unassign response:', response.data);
        return {
            success: true,
            message: `Drone #${droneId} unassigned successfully`,
            data: response.data
        };
        
    } catch (error) {
        console.error('Error unassigning drone:', error.response || error.message);
        
        // Different error handling based on response
        if (error.response?.status === 404) {
            throw new Error(`Unassign drone endpoint not found. Please check backend.`);
        } else if (error.response?.status === 400) {
            throw new Error(`Drone #${droneId} might not exist.`);
        } else {
            throw new Error(`Failed to unassign drone #${droneId}: ${error.message}`);
        }
    }
};
export const getWaterTheftHistory = async (adminId) => {
  try {
    console.log(`Fetching water theft history for admin ID: ${adminId}`);
    console.log(`URL: ${API_BASE_URL}/getWaterTheftHistory/${adminId}`);
    
    const response = await fetch(`${API_BASE_URL}/getWaterTheftHistory/${adminId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      let errorMessage = `HTTP Error: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorMessage;
      } catch (e) {
        const text = await response.text();
        errorMessage = text || errorMessage;
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    console.log('Raw API Response:', JSON.stringify(data, null, 2));
    console.log('Data type:', typeof data);
    console.log('Is array?', Array.isArray(data));
    console.log('Items count:', data.length);
    
    return {
      success: true,
      data: data,
      count: data.length
    };
    
  } catch (error) {
    console.error('Error in getWaterTheftHistory API:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch water theft history.',
      data: []
    };
  }
};

// api.js mein ye function add karein:
export const deleteGeofence = async (geofenceId) => {
    try {
        console.log(`Deleting geofence ${geofenceId}...`);
        
        const response = await axios.delete(`${API_BASE_URL}/deleteGeofence/${geofenceId}`);
        
        console.log('Geofence delete response:', response.data);
        return {
            success: true,
            message: 'Geofence deleted successfully',
            data: response.data
        };
        
    } catch (error) {
        console.error('Error deleting geofence:', error.response || error.message);
        
        if (error.response?.status === 404) {
            throw new Error('Geofence not found or already deleted.');
        } else {
            throw new Error(`Failed to delete geofence: ${error.message}`);
        }
    }
};

export const assignDrone = async (droneId, farmerId) => {
  try {
    console.log(`Assigning drone ${droneId} to farmer ${farmerId}`);
    
    const response = await axios.put(`${API_BASE_URL}/assignDrone/${droneId}/${farmerId}`);
    
    console.log('Assign drone response:', response.data);
    
    return {
      success: true,
      message: 'Drone assigned successfully',
      data: response.data
    };
    
  } catch (error) {
    console.error('Error assigning drone:', error.response || error.message);
    
    let errorMessage = 'Failed to assign drone';
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    }
    
    return {
      success: false,
      message: errorMessage,
      error: error.response || error
    };
  }
};
export const unassignDrone = async (droneId, farmerId) => {
  try {
    console.log(`Unassigning drone ${droneId} from farmer ${farmerId}`);
    
    const response = await axios.put(`${API_BASE_URL}/unAssignDrone/${droneId}/${farmerId}`);
    
    console.log('Unassign drone response:', response.data);
    
    return {
      success: true,
      message: 'Drone unassigned successfully',
      data: response.data
    };
    
  } catch (error) {
    console.error('Error unassigning drone:', error.response || error.message);
    
    let errorMessage = 'Failed to unassign drone';
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    }
    
    return {
      success: false,
      message: errorMessage,
      error: error.response || error
    };
  }
};