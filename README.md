# 🚁 UAV Based Agricultural Monitoring App

A React Native mobile application for precision agriculture using UAV technology with AI-powered monitoring and real-time analytics.

---

## ✨ Key Features

### 🔍 **Detection & Monitoring**
- **Water Theft Detection** - Using Lucas-Kanade optical flow algorithm
- **Pest Detection** - HSV color-based detection system
- **Water Stress Monitoring** - Crop health assessment
- **Geofence Management** - Virtual boundaries for fields

### 📱 **Application Modules**
- **Drone Control** -  drone management
- **Dashboard** - analytics and reports
- **Historical Data** - Pest, water stress, and theft history

### 🎨 **User Experience**
- **Cross-Platform** - Works on both Android & iOS
- **Modern UI/UX** - Clean and intuitive interface
---

## 🚀 Quick Start Guide

### **Step 1: Clone Repository**
git clone https://github.com/fakiha30/UAV-Project.git
cd UAV-Project

### **Step 2: Install Dependencies**
npm install
# or
yarn install

### **Step 3: iOS Setup (Mac only)**
cd ios
pod install
cd ..

### **Step 4: Start Metro Bundler**
npx react-native start
# Keep this terminal open

### **Step 5: Run Application**
# For Android
npx react-native run-android

# For iOS (Mac only)
npx react-native run-ios

### **Technology Stack - Frontend (Mobile)**
React Native CLI - Official CLI for native development

React Navigation - Stack & Tab navigation

React Native WebView - OST map integration

Axios - API communication

### **Technology Stack - Computer Vision & AI**
Lucas-Kanade Algorithm - Optical flow for water theft detection

HSV Color Detection - Pest identification using color segmentation

OpenCV - Image processing backend

### **Technology Stack - Backend Integration**
Flask REST API - Python backend server

MySQL - Database

### **Configuration - Environment Setup**
Create .env file:

API_BASE_URL=https://your-backend-api.com

### **Configuration - Android Specific Setup**
cd android

./gradlew clean

cd ..

### **Configuration - iOS Specific Setup**
cd ios

pod deintegrate

pod install

cd ..

### **Troubleshooting - Common React Native CLI Issues**
Metro Bundler Not Starting

npx react-native start --reset-cache

Android Build Failed

cd android

./gradlew clean

cd ..

npx react-native run-android

iOS Build Failed

cd ios

pod install --repo-update

cd ..

npx react-native run-ios


### **Testing the App - Development Build**
npx react-native run-android --variant=debug

npx react-native run-ios --simulator="iPhone 14"


### **Author**
GitHub: @fakiha30

Project: UAV Based Agricultural Monitoring App

### **Acknowledgments**
React Native Community for CLI tools and documentation

OpenStreetMap for free mapping tiles

OpenCV for computer vision algorithms

Academic Advisors for guidance on agricultural requirements

HSV & Lucas-Kanade algorithm 

### **Support This Project**
If this project helps in precision agriculture, give it a ⭐ on GitHub!
