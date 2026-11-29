import Constants from 'expo-constants';

type Extra = {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  googleWebClientId?: string;
  googleIosClientId?: string;
  googleAndroidClientId?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

/** Read public Expo env / app.json extra. Never put service-role keys here. */
export const env = {
  supabaseUrl:
    process.env.EXPO_PUBLIC_SUPABASE_URL ?? extra.supabaseUrl ?? '',
  supabaseAnonKey:
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? extra.supabaseAnonKey ?? '',
  googleWebClientId:
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ??
    extra.googleWebClientId ??
    '',
  googleIosClientId:
    process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ??
    extra.googleIosClientId ??
    '',
  googleAndroidClientId:
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ??
    extra.googleAndroidClientId ??
    '',
};

export function missingSecrets(): string[] {
  const required: Array<[keyof typeof env, string]> = [
    ['supabaseUrl', 'EXPO_PUBLIC_SUPABASE_URL'],
    ['supabaseAnonKey', 'EXPO_PUBLIC_SUPABASE_ANON_KEY'],
    ['googleWebClientId', 'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID'],
  ];
  return required.filter(([key]) => !env[key]).map(([, name]) => name);
}
