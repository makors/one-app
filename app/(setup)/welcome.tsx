import OneLogo from '@/components/ui/logo';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Written by Claude
const STEPS = [
    {
        number: '1',
        title: 'Hold the button',
        description: 'Press and hold for 3 seconds to silently trigger an alert.',
    },
    {
        number: '2',
        title: 'We stream everything',
        description: 'Audio, video, and your location are sent to dispatchers in real-time.',
    },
    {
        number: '3',
        title: 'Help arrives',
        description: 'AI triages your situation so responders know exactly what\'s happening.',
    },
];

export default function WelcomeScreen() {
    const router = useRouter();

    return (
        <View style={styles.main_container}>
            <OneLogo size={0.8} />

            <View style={styles.container}>
                <View>
                    <View style={styles.hero}>
                        <Text style={styles.heading}>
                            Welcome to One
                        </Text>
                        <Text style={styles.subtitle}>
                            Here's how it works:
                        </Text>
                    </View>

                    <View style={styles.stepsList}>
                        {STEPS.map((step) => (
                            <View key={step.number} style={styles.stepRow}>
                                <View style={styles.stepCircle}>
                                    <Text style={styles.stepNumber}>{step.number}</Text>
                                </View>
                                <View style={styles.stepContent}>
                                    <Text style={styles.stepTitle}>{step.title}</Text>
                                    <Text style={styles.stepDesc}>{step.description}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                <TouchableOpacity style={styles.button} onPress={() => { router.replace('/(home)/home' as any) }}>
                    <Text style={styles.buttonText}>Get Started</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    main_container: {
        flex: 1,
        backgroundColor: '#0a0a0a',
        paddingHorizontal: 32,
        paddingTop: 180,
    },
    container: {
        flex: 1,
        paddingTop: 24,
        paddingBottom: 60,
    },
    hero: {
        gap: 16,
    },
    heading: {
        fontFamily: 'Inter_400Regular',
        fontSize: 36,
        lineHeight: 46,
        color: '#fff',
    },
    subtitle: {
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        lineHeight: 24,
        color: 'rgba(255, 255, 255, 0.45)',
    },
    stepsList: {
        gap: 20,
        marginTop: 32,
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 16,
    },
    stepCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepNumber: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 18,
        color: '#fff',
    },
    stepContent: {
        flex: 1,
        gap: 4,
        paddingTop: 2,
    },
    stepTitle: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 16,
        color: '#fff',
    },
    stepDesc: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        lineHeight: 20,
        color: 'rgba(255, 255, 255, 0.4)',
    },
    button: {
        marginTop: 'auto',
        backgroundColor: '#fff',
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
    },
    buttonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 17,
        color: '#0a0a0a',
    },
});
