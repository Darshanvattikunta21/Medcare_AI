import * as ExpoHaptics from "expo-haptics";

export const { ImpactFeedbackStyle, NotificationFeedbackType } = ExpoHaptics;

/** Safely triggers haptic impact feedback without throwing if unsupported on device. */
export async function impactAsync(style?: ExpoHaptics.ImpactFeedbackStyle): Promise<void> {
  try {
    await ExpoHaptics.impactAsync(style);
  } catch {
    // Haptics may be unavailable on emulators or Expo Go on some Android devices
  }
}

/** Safely triggers haptic notification feedback without throwing if unsupported on device. */
export async function notificationAsync(type?: ExpoHaptics.NotificationFeedbackType): Promise<void> {
  try {
    await ExpoHaptics.notificationAsync(type);
  } catch {
    // Haptics may be unavailable on emulators or Expo Go on some Android devices
  }
}

/** Safely triggers haptic selection feedback without throwing if unsupported on device. */
export async function selectionAsync(): Promise<void> {
  try {
    await ExpoHaptics.selectionAsync();
  } catch {
    // Haptics may be unavailable on emulators or Expo Go on some Android devices
  }
}
