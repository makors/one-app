import { Stack, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, TouchableOpacity } from 'react-native';

export default function HomeLayout() {
    const router = useRouter();

    // Stacks the home screen and settings screen (half handled by Claude as "busywork," it's quite annoying!)
    return (
        <Stack
            screenOptions={{
                headerTitle: '',
                headerTransparent: false,
                headerStyle: { backgroundColor: '#0a0a0a' },
                headerShadowVisible: false,
                headerTintColor: '#fff',
            }}
        >
            <Stack.Screen
                name="home"
                options={{
                    headerBackVisible: false,
                    headerRight: () => (
                        <TouchableOpacity style={styles.headerButton} activeOpacity={0.7} onPress={() => router.push('/(home)/settings' as any)}>
                            <SymbolView name="gearshape" size={20} tintColor="#fff" />
                        </TouchableOpacity>
                    ),
                }}
            />
            <Stack.Screen
                name="camera"
                options={{
                    headerShown: false,
                    gestureEnabled: false,
                    animation: 'fade',
                }}
            />
            <Stack.Screen
                name="ghost_camera"
                options={{
                    headerShown: false,
                    gestureEnabled: false,
                    animation: 'fade',
                }}
            />
            <Stack.Screen
                name="settings"
                options={{
                    presentation: 'modal',
                    headerTitle: 'Settings',
                    headerStyle: { backgroundColor: '#0a0a0a' },
                    headerRight: () => (
                        <TouchableOpacity style={styles.headerButton} activeOpacity={0.7} onPress={() => router.back()}>
                            <SymbolView name="checkmark" size={18} tintColor="#fff" />
                        </TouchableOpacity>
                    ),
                }}
            />
        </Stack>
    );
}

const styles = StyleSheet.create({
    headerButton: {
        marginRight: 4,
        padding: 8,
    },
});
