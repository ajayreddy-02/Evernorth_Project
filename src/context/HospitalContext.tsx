import React, { createContext, useContext, useState, useEffect } from 'react';
import { Hospital, Notification } from '../types';

interface HospitalContextType {
  hospitals: Hospital[];
  notifications: Notification[];
  emergencyAlerts: Notification[];
  updateBedAvailability: (hospitalId: string, bedType: string, available: number) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  markNotificationRead: (id: string) => void;
  addEmergencyAlert: (alert: Omit<Notification, 'id' | 'timestamp'>) => void;
  getHospitalStats: () => any;
}

const HospitalContext = createContext<HospitalContextType | undefined>(undefined);

// Mock hospital data
const mockHospitals: Hospital[] = [
  {
    id: 'h1',
    name: 'City General Hospital',
    address: '123 Main St, City Center',
    phone: '+1 (555) 123-4567',
    coordinates: { lat: 40.7128, lng: -74.0060 },
    beds: {
      general: { total: 150, available: 45 },
      icu: { total: 30, available: 8 },
      specialty: { total: 25, available: 12 },
      er: { total: 20, available: 5 }
    },
    facilities: ['MRI', 'CT Scan', 'X-Ray', 'Laboratory', 'Pharmacy', 'Surgery'],
    waitTime: 25,
    status: 'available'
  },
  {
    id: 'h2',
    name: 'St. Mary Medical Center',
    address: '456 Oak Ave, Downtown',
    phone: '+1 (555) 987-6543',
    coordinates: { lat: 40.7589, lng: -73.9851 },
    beds: {
      general: { total: 200, available: 18 },
      icu: { total: 40, available: 2 },
      specialty: { total: 35, available: 0 },
      er: { total: 25, available: 3 }
    },
    facilities: ['MRI', 'CT Scan', 'X-Ray', 'Laboratory', 'Pharmacy', 'Surgery', 'Cardiac Care'],
    waitTime: 45,
    status: 'limited'
  },
  {
    id: 'h3',
    name: 'Regional Medical Complex',
    address: '789 Health Blvd, Medical District',
    phone: '+1 (555) 456-7890',
    coordinates: { lat: 40.7831, lng: -73.9712 },
    beds: {
      general: { total: 300, available: 0 },
      icu: { total: 50, available: 0 },
      specialty: { total: 45, available: 0 },
      er: { total: 30, available: 0 }
    },
    facilities: ['MRI', 'CT Scan', 'X-Ray', 'Laboratory', 'Pharmacy', 'Surgery', 'Trauma Center', 'Burn Unit'],
    waitTime: 90,
    status: 'full'
  },
  {
    id: 'h4',
    name: 'Metropolitan General Hospital',
    address: '321 Medical Plaza, Uptown',
    phone: '+1 (555) 234-5678',
    coordinates: { lat: 40.7505, lng: -73.9934 },
    beds: {
      general: { total: 180, available: 65 },
      icu: { total: 35, available: 12 },
      specialty: { total: 28, available: 8 },
      er: { total: 22, available: 7 }
    },
    facilities: ['MRI', 'CT Scan', 'X-Ray', 'Laboratory', 'Pharmacy', 'Surgery', 'Maternity Ward', 'Pediatrics'],
    waitTime: 30,
    status: 'available'
  },
  {
    id: 'h5',
    name: 'Riverside Emergency Center',
    address: '567 River Road, Riverside',
    phone: '+1 (555) 345-6789',
    coordinates: { lat: 40.7282, lng: -74.0776 },
    beds: {
      general: { total: 120, available: 25 },
      icu: { total: 20, available: 5 },
      specialty: { total: 15, available: 3 },
      er: { total: 35, available: 12 }
    },
    facilities: ['CT Scan', 'X-Ray', 'Laboratory', 'Pharmacy', 'Emergency Surgery', 'Trauma Center'],
    waitTime: 20,
    status: 'available'
  }
];

const mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Bed Availability Update',
    message: 'ICU beds are running low at City General Hospital',
    type: 'warning',
    timestamp: new Date(),
    read: false
  },
  {
    id: '2',
    title: 'New Equipment Added',
    message: 'MRI machine is now operational in Wing C',
    type: 'success',
    timestamp: new Date(Date.now() - 3600000),
    read: false
  },
  {
    id: '3',
    title: 'System Maintenance',
    message: 'Scheduled maintenance completed successfully',
    type: 'info',
    timestamp: new Date(Date.now() - 7200000),
    read: true
  },
  {
    id: '4',
    title: 'Emergency Alert',
    message: 'Mass casualty incident - all available beds needed',
    type: 'error',
    timestamp: new Date(Date.now() - 1800000),
    read: false
  }
];

const mockEmergencyAlerts: Notification[] = [
  {
    id: 'e1',
    title: 'Code Red Alert',
    message: 'Multiple ambulances en route to City General Hospital',
    type: 'error',
    timestamp: new Date(),
    read: false
  },
  {
    id: 'e2',
    title: 'Capacity Warning',
    message: 'St. Mary Medical Center approaching full capacity',
    type: 'warning',
    timestamp: new Date(Date.now() - 900000),
    read: false
  }
];

export function HospitalProvider({ children }: { children: React.ReactNode }) {
  const [hospitals, setHospitals] = useState<Hospital[]>(mockHospitals);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [emergencyAlerts, setEmergencyAlerts] = useState<Notification[]>(mockEmergencyAlerts);

  const updateBedAvailability = (hospitalId: string, bedType: string, available: number) => {
    setHospitals(prev => prev.map(hospital => {
      if (hospital.id === hospitalId) {
        const updatedHospital = {
          ...hospital,
          beds: {
            ...hospital.beds,
            [bedType]: {
              ...hospital.beds[bedType as keyof typeof hospital.beds],
              available
            }
          }
        };
        
        // Update hospital status based on total availability
        const totalBeds = Object.values(updatedHospital.beds).reduce((sum, bed) => sum + bed.total, 0);
        const availableBeds = Object.values(updatedHospital.beds).reduce((sum, bed) => sum + bed.available, 0);
        const occupancyRate = (totalBeds - availableBeds) / totalBeds;
        
        updatedHospital.status = occupancyRate >= 0.95 ? 'full' : occupancyRate >= 0.8 ? 'limited' : 'available';
        
        return {
          ...updatedHospital
        };
      }
      return hospital;
    }));
  };

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date()
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const addEmergencyAlert = (alert: Omit<Notification, 'id' | 'timestamp'>) => {
    const newAlert: Notification = {
      ...alert,
      id: `e${Date.now()}`,
      timestamp: new Date()
    };
    setEmergencyAlerts(prev => [newAlert, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(notif => 
      notif.id === id ? { ...notif, read: true } : notif
    ));
    setEmergencyAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, read: true } : alert
    ));
  };

  const getHospitalStats = () => {
    const totalHospitals = hospitals.length;
    const totalBeds = hospitals.reduce((sum, h) => sum + Object.values(h.beds).reduce((bedSum, bed) => bedSum + bed.total, 0), 0);
    const availableBeds = hospitals.reduce((sum, h) => sum + Object.values(h.beds).reduce((bedSum, bed) => bedSum + bed.available, 0), 0);
    const averageWaitTime = hospitals.reduce((sum, h) => sum + h.waitTime, 0) / totalHospitals;
    const availableHospitals = hospitals.filter(h => h.status === 'available').length;
    
    return {
      totalHospitals,
      totalBeds,
      availableBeds,
      occupancyRate: Math.round(((totalBeds - availableBeds) / totalBeds) * 100),
      averageWaitTime: Math.round(averageWaitTime),
      availableHospitals
    };
  };

  return (
    <HospitalContext.Provider value={{
      hospitals,
      notifications,
      emergencyAlerts,
      updateBedAvailability,
      addNotification,
      addEmergencyAlert,
      markNotificationRead,
      getHospitalStats
    }}>
      {children}
    </HospitalContext.Provider>
  );
}

export function useHospital() {
  const context = useContext(HospitalContext);
  if (context === undefined) {
    throw new Error('useHospital must be used within a HospitalProvider');
  }
  return context;
}