import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, TouchableWithoutFeedback } from "react-native";

const SIZE = 200;
const HOLD_DURATION = 3000;
const HAPTIC_INTERVAL = 900;

export default function PanicButton({ ghostMode = false }: { ghostMode: boolean }) {
    const [holding, setHolding] = useState(false);
    const [countdown, setCountdown] = useState(3);
    const progress = useRef(new Animated.Value(0)).current;
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const startTimeRef = useRef<number>(0);
    const router = useRouter();

    const resetState = useCallback(() => {
        setHolding(false);
        setCountdown(3);
        progress.setValue(0);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, [progress]);

    const triggerHaptic = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, []);

    // AI Citation: Claude was used for the animations (as a means of teaching), and some of the timing code
    // Styling, design, and functionality were all handled by us
    const onPressIn = useCallback(() => {
        setHolding(true);
        setCountdown(3);

        triggerHaptic();
        startTimeRef.current = Date.now();

        intervalRef.current = setInterval(() => {
            const elapsed = Date.now() - startTimeRef.current;
            const remaining = Math.ceil((HOLD_DURATION - elapsed) / 1000);
            if (remaining <= 0) {
                setCountdown(0);
                if (intervalRef.current) clearInterval(intervalRef.current);
            } else {
                setCountdown(remaining);
            }
            triggerHaptic();
        }, 100);

        Animated.timing(progress, {
            toValue: 1,
            duration: HOLD_DURATION,
            easing: Easing.linear,
            useNativeDriver: false,
        }).start(({ finished }) => {
            if (finished) {
                // Alert triggered
                Haptics.notificationAsync(
                    Haptics.NotificationFeedbackType.Warning
                );
                resetState();
                if (ghostMode) {
                    router.push('/(home)/ghost_camera' as any);
                } else {
                    router.push('/(home)/camera' as any);
                }
            }
        });
    }, [ghostMode, progress, resetState, router, triggerHaptic]);

    const onPressOut = useCallback(() => {
        progress.stopAnimation();
        resetState();
    }, [progress, resetState]);

    useEffect(() => {
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    const borderColor = progress.interpolate({
        inputRange: [0, 1],
        outputRange: ghostMode ? ["rgba(255, 255, 255, 0.08)", "rgba(255, 255, 255, 0.08)"] : ["rgba(255, 255, 255, 0.08)", "rgba(232, 0, 13, 0.6)"],
    });

    return (
        <TouchableWithoutFeedback onPressIn={onPressIn} onPressOut={onPressOut}>
            <Animated.View style={[styles.button, { borderColor }]}>
                <Text style={[styles.label, holding && styles.labelActive]}>
                    {ghostMode ? "" : (holding ? countdown : "SOS")}
                </Text>
            </Animated.View>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    button: {
        width: SIZE,
        height: SIZE,
        borderRadius: SIZE / 2,
        borderWidth: 3.5,
        borderColor: "rgba(255, 255, 255, 0.08)",
        alignItems: "center",
        justifyContent: "center",
    },
    label: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 26,
        letterSpacing: 4,
        color: "rgba(255, 255, 255, 0.25)",
    },
    labelActive: {
        fontSize: 36,
        letterSpacing: 0,
        color: "rgba(232, 0, 13, 0.8)",
    },
});
