// AI Citation: Claude helped us implement the setting screen (which in essence, is just a form)--but it's mostly boilerplate
// ; builds off most of the past screens

import { getPersonalInformation, storePersonalInformation } from '@/lib/PersonalInformationStorage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

function formatDob(raw: string): string {
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export default function SettingsScreen() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [dob, setDob] = useState('');
    const [medicalConditions, setMedicalConditions] = useState('');
    const [ghostMode, setGhostMode] = useState(false);

    useEffect(() => {
        getPersonalInformation().then((info) => {
            if (info) {
                setName(info.name || '');
                setDob(info.dob || '');
                setMedicalConditions(info.medicalConditions || '');
            }
        });
        AsyncStorage.getItem('ghost_mode').then((v) => setGhostMode(v === 'true'));
    }, []);

    const save = async (updates: Record<string, string>) => {
        const current = await getPersonalInformation();
        await storePersonalInformation({ ...current, ...updates });
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.sectionLabel}>Personal Information</Text>
                <View style={styles.card}>
                    <View style={styles.field}>
                        <Text style={styles.label}>Name</Text>
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={(t) => { setName(t); save({ name: t }); }}
                            placeholder="Enter your name"
                            placeholderTextColor="rgba(255, 255, 255, 0.3)"
                        />
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.field}>
                        <Text style={styles.label}>Date of Birth</Text>
                        <TextInput
                            style={styles.input}
                            value={dob}
                            onChangeText={(t) => { const f = formatDob(t); setDob(f); save({ dob: f }); }}
                            placeholder="MM/DD/YYYY"
                            placeholderTextColor="rgba(255, 255, 255, 0.3)"
                            keyboardType="number-pad"
                            maxLength={10}
                        />
                    </View>
                </View>

                <Text style={styles.sectionLabel}>Medical Information</Text>
                <View style={styles.card}>
                    <View style={styles.field}>
                        <Text style={styles.label}>Conditions</Text>
                        <TextInput
                            style={[styles.input, { minHeight: 60, lineHeight: 22 }]}
                            value={medicalConditions}
                            onChangeText={(t) => { setMedicalConditions(t); save({ medicalConditions: t }); }}
                            placeholder="List any conditions (optional)"
                            placeholderTextColor="rgba(255, 255, 255, 0.3)"
                            multiline
                            textAlignVertical="top"
                        />
                    </View>
                </View>

                <Text style={styles.sectionLabel}>App</Text>
                <View style={styles.card}>
                    <View style={styles.row}>
                        <View style={[styles.iconBox, { backgroundColor: 'rgba(255, 255, 255, 0.1)' }]}>
                            <SymbolView name="eye.slash" size={16} tintColor="#fff" />
                        </View>
                        <View style={styles.rowInfo}>
                            <Text style={styles.rowTitle}>Ghost Mode</Text>
                            <Text style={styles.rowDesc}>When recording, make the screen black; also shows a stealthier UI</Text>
                        </View>
                        <Switch
                            value={ghostMode}
                            onValueChange={(v) => { setGhostMode(v); AsyncStorage.setItem('ghost_mode', v.toString()); }}
                            trackColor={{ false: 'rgba(255, 255, 255, 0.1)', true: '#34c759' }}
                            thumbColor="#fff"
                            ios_backgroundColor="rgba(255, 255, 255, 0.1)"
                        />
                    </View>
                </View>

                <View style={{ marginTop: 32 }}>
                    <View style={styles.card}>
                        <TouchableOpacity style={styles.row} activeOpacity={0.7} onPress={async () => { await AsyncStorage.clear(); router.replace('/(setup)' as any); }}>
                            <View style={[styles.iconBox, { backgroundColor: 'rgba(255, 69, 58, 0.15)' }]}>
                                <SymbolView name="trash" size={16} tintColor="#ff453a" />
                            </View>
                            <View style={styles.rowInfo}>
                                <Text style={[styles.rowTitle, { color: '#ff453a' }]}>Reset App</Text>
                                <Text style={styles.rowDesc}>Clear all data and start over</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0a0a0a',
    },
    scrollContent: {
        paddingTop: 16,
        paddingHorizontal: 20,
    },
    sectionLabel: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.35)',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 24,
        marginBottom: 8,
        paddingHorizontal: 4,
    },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
        borderRadius: 14,
        overflow: 'hidden',
    },
    field: {
        padding: 14,
        paddingHorizontal: 16,
    },
    label: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.4)',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    input: {
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        color: '#fff',
        padding: 0,
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        marginLeft: 16,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: 12,
    },
    rowInfo: {
        flex: 1,
        gap: 2,
    },
    rowTitle: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 16,
        color: '#fff',
    },
    rowDesc: {
        fontFamily: 'Inter_400Regular',
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.35)',
    },
    iconBox: {
        width: 30,
        height: 30,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
