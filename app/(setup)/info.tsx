import OneLogo from '@/components/ui/logo';
import { getPersonalInformation, storePersonalInformation } from '@/lib/PersonalInformationStorage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { InputAccessoryView, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// this is so confusing, what does it even do? how? hm. (claude)
function formatDob(raw: string): string {
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export default function SetupScreen() {
    const router = useRouter();
    const [dob, setDob] = useState('');
    const [name, setName] = useState('');
    const dobAccessoryViewId = 'dob-done-accessory';

    useEffect(() => {
        getPersonalInformation().then((personalInformation) => {
            if (personalInformation) {
                setDob(personalInformation.dob);
                setName(personalInformation.name);
            }
        });
    }, []);
    // Claude handled the layout (incl. views) for this screen--and some debugging of the form inputs.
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
                                    Personal Information
                                </Text>
                                <Text style={styles.subtitle}>
                                    We'll send your name and DOB to dispatchers in case of an emergency.
                                </Text>
                            </View>

                            <View style={styles.form_container}>
                                <View style={styles.field}>
                                    <Text style={styles.label}>Name</Text>
                                    <TextInput style={styles.input} placeholder="John Doe" placeholderTextColor="rgba(255, 255, 255, 0.3)" onChangeText={(text) => setName(text)} value={name} />
                                </View>
                                <View style={styles.field}>
                                    <Text style={styles.label}>Date of Birth</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="MM/DD/YYYY"
                                        placeholderTextColor="rgba(255, 255, 255, 0.3)"
                                        keyboardType="number-pad"
                                        inputAccessoryViewID={Platform.OS === 'ios' ? dobAccessoryViewId : undefined}
                                        maxLength={10}
                                        value={dob}
                                        onChangeText={(text) => setDob(formatDob(text))}
                                    />
                                </View>
                            </View>
                        </View>

                        <TouchableOpacity style={[styles.button, (!name || !dob) && styles.disabledButton]} disabled={!name || !dob} onPress={async () => { await storePersonalInformation({ name, dob }); router.push('/(setup)/medical' as any) }}>
                            <Text style={[styles.buttonText, (!name || !dob) && styles.disabledButtonText]}>{!name || !dob ? 'Complete all fields to continue' : 'Next'}</Text>
                        </TouchableOpacity>
                    </View>

                    {Platform.OS === 'ios' && (
                        <InputAccessoryView nativeID={dobAccessoryViewId}>
                            <View style={styles.inputAccessory}>
                                <TouchableOpacity onPress={Keyboard.dismiss} style={styles.doneButton}>
                                    <Text style={styles.doneButtonText}>Done</Text>
                                </TouchableOpacity>
                            </View>
                        </InputAccessoryView>
                    )}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    main_container: {
        flex: 1,
        backgroundColor: '#0a0a0a',
        paddingHorizontal: 32,
        paddingTop: 180,
    },
    keyboardAvoiding: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    container: {
        flex: 1,
        paddingTop: 24,
        paddingBottom: 60,
    },
    hero: {
        gap: 16,
    },
    // heading = white, super big hero
    heading: {
        fontFamily: 'Inter_400Regular',
        fontSize: 36,
        lineHeight: 46,
        color: '#fff',
    },
    // gray
    subtitle: {
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        lineHeight: 24,
        color: 'rgba(255, 255, 255, 0.45)',
    },
    button: {
        marginTop: 'auto',
        backgroundColor: '#fff',
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
    },
    disabledButton: {
        marginTop: 'auto',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
    },
    buttonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 17,
        color: '#0a0a0a',
    },
    disabledButtonText: {
        color: 'rgba(255, 255, 255, 0.25)',
    },
    form_container: {
        gap: 20,
        marginTop: 24,
    },
    field: {
        gap: 6,
    },
    // Generic label styling, partly handled by Claude/ChatGPT.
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
    inputText: {
        fontFamily: 'Inter_400Regular',
        fontSize: 15,
        color: '#fff',
    },
    inputPlaceholder: {
        fontFamily: 'Inter_400Regular',
        fontSize: 15,
        color: 'rgba(255, 255, 255, 0.3)',
    },
    // Documentation + slight edits by Claude... IT'S SO ANNOYING!!!
    inputAccessory: {
        backgroundColor: '#111',
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: 'rgba(255, 255, 255, 0.15)',
        paddingHorizontal: 16,
        paddingVertical: 10,
        alignItems: 'flex-end',
    },
    doneButton: {
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    doneButtonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 16,
        color: '#fff',
    },
});