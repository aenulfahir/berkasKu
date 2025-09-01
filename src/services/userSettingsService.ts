import { supabase } from '../lib/supabase';

export interface UserSettings {
  id?: string;
  user_id: string;
  display_settings: {
    fontSize: number;
    layout: 'grid' | 'list';
    animationSpeed: number;
    showAnimations: boolean;
    compactMode: boolean;
  };
  notification_settings: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    soundNotifications: boolean;
    reminderDays: number;
  };
  privacy_settings: {
    autoLogout: boolean;
    biometricAuth: boolean;
    dataEncryption: boolean;
  };
  theme: 'light' | 'dark';
  language: 'en' | 'id';
  created_at?: string;
  updated_at?: string;
}

export class UserSettingsService {
  static async getUserSettings(userId: string): Promise<UserSettings | null> {
    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error fetching user settings:', error);
      return null;
    }
  }

  static async saveUserSettings(settings: UserSettings): Promise<UserSettings> {
    try {
      const { data, error } = await supabase
        .from('user_settings')
        .upsert({
          user_id: settings.user_id,
          display_settings: settings.display_settings,
          notification_settings: settings.notification_settings,
          privacy_settings: settings.privacy_settings,
          theme: settings.theme,
          language: settings.language,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error saving user settings:', error);
      throw error;
    }
  }

  static async deleteUserSettings(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_settings')
        .delete()
        .eq('user_id', userId);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error deleting user settings:', error);
      throw error;
    }
  }

  static async syncSettingsToSupabase(
    userId: string,
    localSettings: {
      theme: 'light' | 'dark';
      language: 'en' | 'id';
      display: {
        fontSize: number;
        layout: 'grid' | 'list';
        animationSpeed: number;
        showAnimations: boolean;
        compactMode: boolean;
      };
      notifications: {
        emailNotifications: boolean;
        pushNotifications: boolean;
        soundNotifications: boolean;
        reminderDays: number;
      };
      privacy: {
        autoLogout: boolean;
        biometricAuth: boolean;
        dataEncryption: boolean;
      };
    }
  ): Promise<UserSettings> {
    const userSettings: UserSettings = {
      user_id: userId,
      display_settings: {
        fontSize: localSettings.display.fontSize,
        layout: localSettings.display.layout,
        animationSpeed: localSettings.display.animationSpeed,
        showAnimations: localSettings.display.showAnimations,
        compactMode: localSettings.display.compactMode,
      },
      notification_settings: {
        emailNotifications: localSettings.notifications.emailNotifications,
        pushNotifications: localSettings.notifications.pushNotifications,
        soundNotifications: localSettings.notifications.soundNotifications,
        reminderDays: localSettings.notifications.reminderDays,
      },
      privacy_settings: {
        autoLogout: localSettings.privacy.autoLogout,
        biometricAuth: localSettings.privacy.biometricAuth,
        dataEncryption: localSettings.privacy.dataEncryption,
      },
      theme: localSettings.theme,
      language: localSettings.language,
    };

    return await this.saveUserSettings(userSettings);
  }

  static convertToLocalSettings(userSettings: UserSettings) {
    return {
      theme: userSettings.theme,
      language: userSettings.language,
      display: {
        fontSize: userSettings.display_settings.fontSize,
        layout: userSettings.display_settings.layout,
        animationSpeed: userSettings.display_settings.animationSpeed,
        showAnimations: userSettings.display_settings.showAnimations,
        compactMode: userSettings.display_settings.compactMode,
      },
      notifications: {
        emailNotifications: userSettings.notification_settings.emailNotifications,
        pushNotifications: userSettings.notification_settings.pushNotifications,
        soundNotifications: userSettings.notification_settings.soundNotifications,
        reminderDays: userSettings.notification_settings.reminderDays,
      },
      privacy: {
        autoLogout: userSettings.privacy_settings.autoLogout,
        biometricAuth: userSettings.privacy_settings.biometricAuth,
        dataEncryption: userSettings.privacy_settings.dataEncryption,
      },
    };
  }
}