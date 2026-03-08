import { ThemedText } from '@/components/themed-text';
import OneLogo from '@/components/ui/logo';
import PanicButton from '@/components/ui/panic-button';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

/* Citation: GPT-5.4 fixed bugs when they arose concerning Ghost Mode, otherwise handled by us. */

export default function HomeScreen() {
    const [ghostMode, setGhostMode] = useState(false);

    useFocusEffect(
        useCallback(() => {
            AsyncStorage.getItem("ghost_mode").then((value) => {
                setGhostMode(value === "true");
            });
        }, []),
    );

    return (
        <View style={styles.container}>
            {!ghostMode ? <OneLogo size={0.785} /> : null}
            <View style={styles.center}>
                <PanicButton ghostMode={ghostMode} />
            </View>
            {ghostMode ? (
                <ThemedText style={styles.panicButtonInstructionsGhostMode}>
                    press and hold on the circle for 3 seconds.
                </ThemedText>
            ) : (
                <ThemedText style={styles.panicButtonInstructions}>
                    Press and hold for 3 seconds to silently trigger an alert.
                </ThemedText> )}
        </View>
    );
}

// Claude handled some styling here, but most of it was taken care of by us.
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0a0a0a',
        alignItems: 'center',
        paddingHorizontal: 32,
        paddingTop: 150,
    },
    center: {
        flex: 1,
        paddingTop: 30,
    },
    panicButtonInstructions: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        lineHeight: 20,
        color: 'rgba(255, 255, 255, 0.35)',
        textAlign: 'center',
        maxWidth: 250,
        marginBottom: 48,
    },
    panicButtonInstructionsGhostMode: {
        fontFamily: 'Inter_400Regular',
        fontSize: 12,
        lineHeight: 14,
        color: 'rgba(255, 255, 255, 0.25)',
        textAlign: 'center',
        maxWidth: 250,
        marginBottom: 48,
    },
});
