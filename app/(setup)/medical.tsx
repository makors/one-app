import OneLogo from '@/components/ui/logo';
import { getPersonalInformation, storePersonalInformation } from '@/lib/PersonalInformationStorage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function MedicalScreen() {
    const router = useRouter();
    const [medicalConditions, setMedicalConditions] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    

    useEffect(() => {
        getPersonalInformation().then((personalInformation) => {
            if (personalInformation) {
                setMedicalConditions(personalInformation.medicalConditions ?? '');
            }
        });
    }, []);

    // Claude handled the layout for this screen--and some debugging of the form inputs.
    return (
        <KeyboardAvoidingView
            style={styles.keyboardAvoiding}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.main_container}>
                    <OneLogo size={0.8} />

                    <View style={styles.container}>
                        <View>
                            <View style={styles.hero}>
                                <Text style={styles.heading}>
                                    Medical Conditions
                                </Text>
                                <Text style={styles.subtitle}>
                                    This field is optional; but if you have any medical conditions, please list them here.
                                </Text>
                            </View>

                            <View style={styles.form_container}>
                                <View style={styles.field}>
                                    <Text style={styles.label}>Medical Conditions</Text>
                                    <TextInput style={styles.input} placeholder="Diabetes, hypertension, etc." placeholderTextColor="rgba(255, 255, 255, 0.3)" onChangeText={(text) => {
                                        setMedicalConditions(text);
                                        getPersonalInformation().then((info) => {
                                            storePersonalInformation({ ...info, medicalConditions: text });
                                        });
                                    }} value={medicalConditions} onFocus={() => setIsFocused(true)} onBlur={() => setIsFocused(false)} />
                                </View>
                            </View>
                        </View>

                        {!isFocused && <View style={styles.buttonRow}>
                            <TouchableOpacity style={[styles.button, styles.backButton]} onPress={() => { router.back() }}>
                                <Text style={styles.backButtonText}>Go Back</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.button, styles.nextButton]} onPress={() => { router.replace('/(setup)/welcome' as any) }}>
                                <Text style={styles.buttonText}>Complete setup</Text>
                            </TouchableOpacity>
                        </View>}
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    keyboardAvoiding: {
        flex: 1,
        backgroundColor: '#0a0a0a',
    },
    scrollContent: {
        flexGrow: 1,
    },
    main_container: {
        flex: 1,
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
    buttonRow: {
        marginTop: 'auto',
        flexDirection: 'row',
        gap: 10,
    },
    button: {
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
    },
    backButton: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
    },
    backButtonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 17,
        color: 'rgba(255, 255, 255, 0.5)',
    },
    nextButton: {
        flex: 2,
        backgroundColor: '#fff',
    },
    buttonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 17,
        color: '#0a0a0a',
    },
    form_container: {
        gap: 20,
        marginTop: 24,
    },
    field: {
        gap: 6,
    },
    label: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.5)',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    input: {
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        fontFamily: 'Inter_400Regular',
        fontSize: 15,
        color: '#fff',
    },
});
