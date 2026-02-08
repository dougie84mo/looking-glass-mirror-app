import { create } from 'zustand';
import { Device } from '../types/models';

interface DeviceState {
  devices: Device[];
  selectedDevice: Device | null;
  setDevices: (devices: Device[]) => void;
  setSelectedDevice: (device: Device | null) => void;
  updateDeviceStatus: (deviceId: string, status: Device['status']) => void;
}

export const useDeviceStore = create<DeviceState>((set) => ({
  devices: [],
  selectedDevice: null,
  
  setDevices: (devices) => set({ devices }),
  
  setSelectedDevice: (device) => set({ selectedDevice: device }),
  
  updateDeviceStatus: (deviceId, status) =>
    set((state) => ({
      devices: state.devices.map((device) =>
        device.id === deviceId ? { ...device, status } : device
      ),
      selectedDevice:
        state.selectedDevice?.id === deviceId
          ? { ...state.selectedDevice, status }
          : state.selectedDevice,
    })),
}));
