// Declarations of the app-side modules the documentation's code blocks import, for the doc check only: React Native,
// Expo and @exponentialcms/react are not dependencies of this package. Only what the blocks use is declared, with the
// types those modules really have, so a block that compiles here compiles in an app.
declare module 'react-native' {
  import type { ComponentType, ReactNode } from 'react';
  export type StyleProp = Record<string, unknown> | undefined;
  export const Text: ComponentType<{ style?: StyleProp; onPress?: (() => void) | undefined; accessibilityRole?: string | undefined; numberOfLines?: number; selectable?: boolean; children?: ReactNode }>;
  export const View: ComponentType<{ style?: StyleProp; children?: ReactNode }>;
  export const ScrollView: ComponentType<{ style?: StyleProp; contentContainerStyle?: StyleProp; children?: ReactNode }>;
  export type ImageURISource = { uri: string; width?: number; height?: number };
  export const Image: ComponentType<{
    source: ImageURISource | ImageURISource[] | number;
    style?: StyleProp;
    alt?: string | undefined;
    accessible?: boolean | undefined;
    accessibilityLabel?: string | undefined;
    resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center' | undefined;
    testID?: string | undefined;
  }>;
  export const ActivityIndicator: ComponentType<{ size?: 'small' | 'large' }>;
  export const Linking: {
    openURL(url: string): Promise<void>;
    getInitialURL(): Promise<string | null>;
    addEventListener(type: 'url', handler: (event: { url: string }) => void): { remove(): void };
  };
  export const Platform: { OS: 'ios' | 'android' | 'web' };
  export const StyleSheet: { create<T extends Record<string, Record<string, unknown>>>(styles: T): T };
  export const useWindowDimensions: () => { width: number; height: number };
}

declare module 'expo-secure-store' {
  export function getItemAsync(key: string): Promise<string | null>;
  export function setItemAsync(key: string, value: string): Promise<void>;
  export function deleteItemAsync(key: string): Promise<void>;
}

declare module 'expo/fetch' {
  export function fetch(input: string, init?: RequestInit): Promise<Response>;
}

declare module 'expo-router' {
  export function useLocalSearchParams<T extends Record<string, string>>(): Partial<T>;
  export const router: { push(href: string): void; replace(href: string): void };
}

declare module '@react-native-async-storage/async-storage' {
  const AsyncStorage: {
    getItem(key: string): Promise<string | null>;
    setItem(key: string, value: string): Promise<void>;
    removeItem(key: string): Promise<void>;
  };
  export default AsyncStorage;
}

declare module '@exponentialcms/react' {
  import type { ReactNode } from 'react';
  import type { ClientResult, ExponentialClient, ExponentialError, TypedDocument } from '@exponentialcms/client';
  export function ExponentialProvider(props: { client: ExponentialClient; children?: ReactNode }): ReactNode;
  export function useQuery<TData = unknown, TVariables extends Record<string, unknown> = Record<string, unknown>>(
    document: TypedDocument<TData, TVariables> | string,
    variables?: TVariables,
    options?: { skip?: boolean; devtoolsLabel?: string },
  ): { data: TData | undefined; result: ClientResult<TData> | undefined; error: ExponentialError | Error | undefined; loading: boolean; refetch: () => void };
}
