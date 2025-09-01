import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type FontSize = 'small' | 'medium' | 'large';
type Layout = 'compact' | 'comfortable' | 'spacious';
type AnimationSpeed = 'slow' | 'normal' | 'fast' | 'none';

interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  reminderDays: number;
  soundEnabled: boolean;
}

interface AppearanceSettings {
  fontSize: FontSize;
  layout: Layout;
  animationSpeed: AnimationSpeed;
  showAnimations: boolean;
  compactMode: boolean;
}

interface PrivacySettings {
  autoLogout: boolean;
  autoLogoutTime: number; // in minutes
  biometricAuth: boolean;
  dataEncryption: boolean;
}

interface Settings {
  notifications: NotificationSettings;
  appearance: AppearanceSettings;
  privacy: PrivacySettings;
}

interface SettingsContextType {
  settings: Settings;
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
  updateAppearanceSettings: (settings: Partial<AppearanceSettings>) => void;
  updatePrivacySettings: (settings: Partial<PrivacySettings>) => void;
  resetSettings: () => void;
  exportSettings: () => string;
  importSettings: (settingsJson: string) => boolean;
}

const defaultSettings: Settings = {
  notifications: {
    emailNotifications: true,
    pushNotifications: true,
    reminderDays: 30,
    soundEnabled: true
  },
  appearance: {
    fontSize: 'medium',
    layout: 'comfortable',
    animationSpeed: 'normal',
    showAnimations: true,
    compactMode: false
  },
  privacy: {
    autoLogout: false,
    autoLogoutTime: 30,
    biometricAuth: false,
    dataEncryption: true
  }
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const savedSettings = localStorage.getItem('berkasKu-settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        // Merge with default settings to ensure all properties exist
        return {
          notifications: { ...defaultSettings.notifications, ...parsed.notifications },
          appearance: { ...defaultSettings.appearance, ...parsed.appearance },
          privacy: { ...defaultSettings.privacy, ...parsed.privacy }
        };
      }
    } catch (error) {
      console.error('Error loading settings from localStorage:', error);
    }
    return defaultSettings;
  });

  useEffect(() => {
    // Save settings to localStorage whenever they change
    try {
      localStorage.setItem('berkasKu-settings', JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings to localStorage:', error);
    }
  }, [settings]);

  useEffect(() => {
    // Apply font size to document
    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px'
    };
    document.documentElement.style.fontSize = fontSizeMap[settings.appearance.fontSize];
  }, [settings.appearance.fontSize]);

  useEffect(() => {
    // Apply layout settings to document
    const root = document.documentElement;
    root.classList.toggle('compact-mode', settings.appearance.compactMode);
    root.classList.toggle('no-animations', !settings.appearance.showAnimations);
    
    // Set animation speed
    const speedMap = {
      slow: '0.5s',
      normal: '0.3s',
      fast: '0.15s',
      none: '0s'
    };
    root.style.setProperty('--animation-duration', speedMap[settings.appearance.animationSpeed]);
  }, [settings.appearance]);

  const updateNotificationSettings = (newSettings: Partial<NotificationSettings>) => {
    setSettings(prev => ({
      ...prev,
      notifications: { ...prev.notifications, ...newSettings }
    }));
  };

  const updateAppearanceSettings = (newSettings: Partial<AppearanceSettings>) => {
    setSettings(prev => ({
      ...prev,
      appearance: { ...prev.appearance, ...newSettings }
    }));
  };

  const updatePrivacySettings = (newSettings: Partial<PrivacySettings>) => {
    setSettings(prev => ({
      ...prev,
      privacy: { ...prev.privacy, ...newSettings }
    }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
  };

  const exportSettings = (): string => {
    return JSON.stringify(settings, null, 2);
  };

  const importSettings = (settingsJson: string): boolean => {
    try {
      const imported = JSON.parse(settingsJson);
      // Validate the structure
      if (imported && typeof imported === 'object') {
        setSettings({
          notifications: { ...defaultSettings.notifications, ...imported.notifications },
          appearance: { ...defaultSettings.appearance, ...imported.appearance },
          privacy: { ...defaultSettings.privacy, ...imported.privacy }
        });
        return true;
      }
    } catch (error) {
      console.error('Error importing settings:', error);
    }
    return false;
  };

  const value = {
    settings,
    updateNotificationSettings,
    updateAppearanceSettings,
    updatePrivacySettings,
    resetSettings,
    exportSettings,
    importSettings
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

// Export types for use in other components
export type { FontSize, Layout, AnimationSpeed, NotificationSettings, AppearanceSettings, PrivacySettings, Settings };