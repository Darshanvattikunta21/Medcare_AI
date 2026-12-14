const BIOMETRIC_VAULT_KEY = "medicare_biometric_vault";

type AsyncStorageLike = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

const memoryStore = new Map<string, string>();
const memoryFallbackStorage: AsyncStorageLike = {
  getItem: async (key) => memoryStore.get(key) ?? null,
  setItem: async (key, value) => {
    memoryStore.set(key, value);
  },
  removeItem: async (key) => {
    memoryStore.delete(key);
  }
};

function getStorage(): AsyncStorageLike {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("@react-native-async-storage/async-storage");
    return (mod?.default ?? mod) as AsyncStorageLike;
  } catch {
    return memoryFallbackStorage;
  }
}

type LocalAuthModule = {
  hasHardwareAsync: () => Promise<boolean>;
  isEnrolledAsync: () => Promise<boolean>;
  supportedAuthenticationTypesAsync: () => Promise<number[]>;
  authenticateAsync: (options?: {
    promptMessage?: string;
    cancelLabel?: string;
    fallbackLabel?: string;
    disableDeviceFallback?: boolean;
  }) => Promise<{ success: boolean; error?: string }>;
  AuthenticationType?: {
    FINGERPRINT?: number;
    FACIAL_RECOGNITION?: number;
    IRIS?: number;
  };
};

let LocalAuth: LocalAuthModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  LocalAuth = require("expo-local-authentication") as LocalAuthModule;
} catch {
  LocalAuth = null;
}

export type BiometricVaultEntry = {
  email: string;
  name: string;
  role?: string;
  token: string;
};

export type BiometricStatus = {
  available: boolean;
  enrolled: boolean;
  label: string;
};

export async function getBiometricStatus(): Promise<BiometricStatus> {
  if (!LocalAuth) {
    return { available: false, enrolled: false, label: "Fingerprint" };
  }

  try {
    const [hasHardware, isEnrolled, types] = await Promise.all([
      LocalAuth.hasHardwareAsync(),
      LocalAuth.isEnrolledAsync(),
      LocalAuth.supportedAuthenticationTypesAsync()
    ]);

    const fpType = LocalAuth.AuthenticationType?.FINGERPRINT ?? 1;
    const faceType = LocalAuth.AuthenticationType?.FACIAL_RECOGNITION ?? 2;
    let label = "Biometric";
    if (types.includes(fpType)) {
      label = "Fingerprint";
    } else if (types.includes(faceType)) {
      label = "Face Unlock";
    }

    return { available: hasHardware, enrolled: isEnrolled, label };
  } catch {
    return { available: false, enrolled: false, label: "Fingerprint" };
  }
}

export async function authenticateWithBiometrics(
  promptMessage = "Verify your fingerprint to continue"
): Promise<{
  ok: boolean;
  reason?: "unsupported" | "not_enrolled" | "cancelled" | "failed";
  message?: string;
}> {
  if (!LocalAuth) {
    return {
      ok: false,
      reason: "unsupported",
      message: "Biometric module is unavailable in this environment."
    };
  }

  try {
    const status = await getBiometricStatus();
    if (!status.available) {
      return {
        ok: false,
        reason: "unsupported",
        message: "This device does not have biometric hardware."
      };
    }

    if (!status.enrolled) {
      return {
        ok: false,
        reason: "not_enrolled",
        message: "No fingerprint is enrolled on your phone yet. Add one in your phone's Security settings."
      };
    }

    const res = await LocalAuth.authenticateAsync({
      promptMessage,
      cancelLabel: "Cancel",
      fallbackLabel: "Use Device PIN",
      disableDeviceFallback: false
    });

    if (res.success) {
      return { ok: true };
    }

    const err = res.error ?? "";
    if (err.includes("cancel")) {
      return { ok: false, reason: "cancelled", message: "Fingerprint verification cancelled." };
    }
    return {
      ok: false,
      reason: "failed",
      message: "Fingerprint did not match. Please try again."
    };
  } catch {
    return {
      ok: false,
      reason: "failed",
      message: "Unable to open fingerprint prompt."
    };
  }
}

export async function saveBiometricVault(entry: BiometricVaultEntry): Promise<void> {
  await getStorage().setItem(BIOMETRIC_VAULT_KEY, JSON.stringify(entry));
}

export async function getBiometricVault(): Promise<BiometricVaultEntry | null> {
  try {
    const raw = await getStorage().getItem(BIOMETRIC_VAULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BiometricVaultEntry>;
    if (!parsed?.token || !parsed?.email) return null;
    return parsed as BiometricVaultEntry;
  } catch {
    return null;
  }
}

export async function clearBiometricVault(): Promise<void> {
  try {
    await getStorage().removeItem(BIOMETRIC_VAULT_KEY);
  } catch {
    // Non-critical
  }
}

