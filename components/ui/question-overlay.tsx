import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import EventSource from "react-native-sse";

const API_BASE = "http://10.180.8.96:3000";
const QUESTION_SYNC_INTERVAL_MS = 2500;

type Question = {
    id: string;
    text: string;
    sentAt: string;
    answer?: "yes" | "no";
    answeredAt?: string;
};

type AlertData = {
    id: string;
    questions?: Question[];
};

type QuestionEventName = "init" | "question" | "answer";

export default function QuestionOverlay({ alertId }: { alertId: string }) {
    const [pendingQuestions, setPendingQuestions] = useState<Question[]>([]);
    const [answering, setAnswering] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const answeredIds = useRef(new Set<string>());
    const question = pendingQuestions[0] ?? null;

    const syncPendingQuestions = (questions: Question[]) => {
        const nextPending = questions
            .filter((q) => !answeredIds.current.has(q.id) && q.answer == null)
            .sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime());

        setPendingQuestions(nextPending);
    };

    const addPendingQuestion = (q: Question) => {
        if (answeredIds.current.has(q.id) || q.answer != null) return;

        setPendingQuestions((current) => {
            if (current.some((existing) => existing.id === q.id)) {
                return current;
            }

            return [...current, q].sort(
                (a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime(),
            );
        });
    };

    useEffect(() => {
        if (!question?.id) return;

        fadeAnim.setValue(0);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [fadeAnim, question?.id]);

    // connect to SSE stream and filter events for our alertId
    useEffect(() => {
        if (!alertId) return;

        let cancelled = false;
        const es = new EventSource<QuestionEventName>(`${API_BASE}/api/events`);
        const syncQuestionsFromServer = async () => {
            try {
                const response = await fetch(`${API_BASE}/api/alerts/${alertId}`);
                if (!response.ok) return;

                const alert: AlertData = await response.json();
                if (cancelled || alert.id !== alertId || !alert.questions) return;

                syncPendingQuestions(alert.questions);
            } catch {
                // keep the existing queue if polling fails
            }
        };

        // init dump contains all alerts — find ours and check for unanswered questions
        es.addEventListener("init", (event) => {
            try {
                if (!event.data) return;
                const alerts: AlertData[] = JSON.parse(event.data);
                const ours = alerts.find((a) => a.id === alertId);
                if (!ours?.questions) return;

                syncPendingQuestions(ours.questions);
            } catch {
                // ignore malformed init
            }
        });

        // new question broadcast — only show if it's for our alert
        es.addEventListener("question", (event) => {
            try {
                if (!event.data) return;
                const data = JSON.parse(event.data);
                if (data.id !== alertId) return;

                const q: Question = data.question ?? data;
                if (q.id && q.text) addPendingQuestion(q);
            } catch {
                // ignore malformed events
            }
        });

        es.addEventListener("answer", (event) => {
            try {
                if (!event.data) return;
                const data = JSON.parse(event.data);
                if (data.id !== alertId || !data.questionId) return;

                answeredIds.current.add(data.questionId);
                setPendingQuestions((current) =>
                    current.filter((pending) => pending.id !== data.questionId),
                );
            } catch {
                // ignore malformed events
            }
        });

        void syncQuestionsFromServer();
        const interval = setInterval(() => {
            void syncQuestionsFromServer();
        }, QUESTION_SYNC_INTERVAL_MS);

        return () => {
            cancelled = true;
            clearInterval(interval);
            es.close();
        };
    }, [alertId]);

    const answer = async (value: boolean) => {
        if (!question || answering) return;

        const questionToAnswer = question;
        setAnswering(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const v = value ? "yes" : "no";

        try {
            await fetch(`${API_BASE}/api/alerts/${alertId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "answer",
                    questionId: questionToAnswer.id,
                    answer: v,
                }),
            });

            answeredIds.current.add(questionToAnswer.id);

            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }).start(() => {
                setPendingQuestions((current) =>
                    current.filter((pending) => pending.id !== questionToAnswer.id),
                );
            });
        } catch {
            // silent fail
        } finally {
            setAnswering(false);
        }
    };

    if (!question) return null;

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <View style={styles.card}>
                <Text style={styles.label}>DISPATCH</Text>
                <Text style={styles.questionText}>{question.text}</Text>
                <View style={styles.buttons}>
                    <Pressable
                        style={[styles.button, styles.noButton, answering && styles.disabled]}
                        onPress={() => answer(false)}
                        disabled={answering}
                    >
                        <Text style={styles.buttonText}>NO</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.button, styles.yesButton, answering && styles.disabled]}
                        onPress={() => answer(true)}
                        disabled={answering}
                    >
                        <Text style={styles.buttonText}>YES</Text>
                    </Pressable>
                </View>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        bottom: 140,
        left: 16,
        right: 16,
        zIndex: 10,
    },
    card: {
        backgroundColor: "rgba(10, 10, 10, 0.92)",
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.08)",
        padding: 20,
    },
    label: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 11,
        letterSpacing: 2,
        color: "#e8000d",
        marginBottom: 8,
    },
    questionText: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 17,
        color: "#fff",
        lineHeight: 24,
        marginBottom: 16,
    },
    buttons: {
        flexDirection: "row",
        gap: 12,
    },
    button: {
        flex: 1,
        height: 52,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
    },
    yesButton: {
        backgroundColor: "rgba(255, 255, 255, 0.15)",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.12)",
    },
    noButton: {
        backgroundColor: "rgba(232, 0, 13, 0.9)",
    },
    buttonText: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 15,
        letterSpacing: 1,
        color: "#fff",
    },
    disabled: {
        opacity: 0.45,
    },
});
