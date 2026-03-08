import { MediaStream, RTCView } from "@cloudflare/react-native-webrtc";
import {
    RealtimeKitProvider,
    useRealtimeKitClient,
    useRealtimeKitMeeting,
    useRealtimeKitSelector,
} from "@cloudflare/realtimekit-react-native";
import QuestionOverlay from "@/components/ui/question-overlay";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from 'expo-location';
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";

// this is genuinely the most atrocious code i've ever written. please forgive me.

const API_URL = "http://10.180.8.96:3000/api/join";

/*
    AI Citation: Claude was used for camera functionality as a means of understanding through the documentation,
    but the design and core functionality was handled by us. THIS WAS THE WORST PART OF THE PROJECT.
    By the way, GPT-5.4 was used for debugging some *weird* issues with the camera/SDK.
*/
type MediaDeviceLike = {
    deviceId?: string;
    kind?: string;
    label?: string;
};

const FRONT_CAMERA_REGEX = /front|user|facetime/i;
const BACK_CAMERA_REGEX = /back|rear|environment|world/i;

function normalizeDeviceList(value: unknown): MediaDeviceLike[] {
    if (Array.isArray(value)) {
        return value.filter((device): device is MediaDeviceLike => {
            if (!device || typeof device !== "object") return false;
            const kind = "kind" in device ? String(device.kind ?? "") : "";
            return kind.length === 0 || kind.includes("video");
        });
    }

    if (!value || typeof value !== "object") return [];

    const maybeWrappedDevices = value as {
        devices?: unknown;
        videoDevices?: unknown;
        items?: unknown;
    };

    return normalizeDeviceList(
        maybeWrappedDevices.devices ?? maybeWrappedDevices.videoDevices ?? maybeWrappedDevices.items,
    );
}

async function getVideoDevices(meeting: { self?: Record<string, unknown> } | null): Promise<MediaDeviceLike[]> {
    if (!meeting?.self) return [];

    const self = meeting.self as {
        getVideoDevices?: () => unknown;
        getAllDevices?: () => unknown;
    };

    const devices = self.getVideoDevices
        ? await Promise.resolve(self.getVideoDevices())
        : await Promise.resolve(self.getAllDevices?.());

    return normalizeDeviceList(devices);
}

function pickCameraDevice(
    devices: MediaDeviceLike[],
    target: "front" | "back",
): MediaDeviceLike | undefined {
    const regex = target === "front" ? FRONT_CAMERA_REGEX : BACK_CAMERA_REGEX;
    return devices.find((device) => regex.test(device.label ?? ""));
}

function getCurrentVideoDeviceId(meeting: { self?: Record<string, unknown> } | null): string | undefined {
    if (!meeting?.self) return undefined;

    const self = meeting.self as {
        getCurrentDevices?: () => unknown;
    };

    const currentDevices = self.getCurrentDevices?.();
    if (!currentDevices) return undefined;

    if (Array.isArray(currentDevices)) {
        const activeVideo = currentDevices.find((device) => {
            if (!device || typeof device !== "object") return false;
            return String((device as MediaDeviceLike).kind ?? "").includes("video");
        }) as MediaDeviceLike | undefined;

        return activeVideo?.deviceId;
    }

    if (typeof currentDevices !== "object") return undefined;

    const maybeDevices = currentDevices as {
        video?: MediaDeviceLike;
        camera?: MediaDeviceLike;
        videoInput?: MediaDeviceLike;
    };

    return maybeDevices.video?.deviceId
        ?? maybeDevices.camera?.deviceId
        ?? maybeDevices.videoInput?.deviceId;
}

function MeetingView({ onLeaveMeeting, leaving, alertId }: { onLeaveMeeting: () => void; leaving: boolean; alertId: string }) {
    const { meeting } = useRealtimeKitMeeting();
    const roomJoined = useRealtimeKitSelector((m) => m.self?.roomJoined);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const videoTrack = useRealtimeKitSelector((m) => m.self?.videoTrack as any);
    const [isFrontCamera, setIsFrontCamera] = useState(true);
    const [mediaError, setMediaError] = useState("");
    const [previewStreamURL, setPreviewStreamURL] = useState<string | null>(null);
    const [currentVideoDeviceId, setCurrentVideoDeviceId] = useState<string | undefined>();
    const switching = useRef(false);
    const mediaStarted = useRef(false);

    useEffect(() => {
        if (!videoTrack) {
            setPreviewStreamURL(null);
            return;
        }

        try {
            const stream = new MediaStream([videoTrack]);
            setPreviewStreamURL(stream.toURL());
        } catch (error) {
            console.warn("Failed to create local preview stream:", error);
            setPreviewStreamURL(null);
        }
    }, [videoTrack]);

    useEffect(() => {
        if (!meeting || !roomJoined || mediaStarted.current || leaving) return;

        mediaStarted.current = true;
        let cancelled = false;
        (async () => {
            try {
                const devices = await getVideoDevices(meeting);
                if (cancelled || leaving) return;
                const frontCamera = pickCameraDevice(devices, "front");

                if (frontCamera) {
                    await Promise.resolve(meeting.self.setDevice(frontCamera as MediaDeviceInfo));
                    if (cancelled || leaving) return;
                    setCurrentVideoDeviceId(frontCamera.deviceId);
                } else {
                    if (cancelled || leaving) return;
                    setCurrentVideoDeviceId(getCurrentVideoDeviceId(meeting));
                }

                if (cancelled || leaving) return;
                await meeting.self.enableVideo();
                if (cancelled || leaving) return;
                await meeting.self.enableAudio();
                if (cancelled || leaving) return;
                setMediaError("");
            } catch (e) {
                if (cancelled || leaving) return;
                console.warn("Failed to enable media:", e);
                const message = e instanceof Error ? e.message : "Unable to start local media";
                setMediaError(message);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [meeting, roomJoined, leaving]);

    const switchCamera = async () => {
        if (switching.current) return;
        if (!meeting) return;

        switching.current = true;
        try {
            const devices = await getVideoDevices(meeting);
            const targetSide = isFrontCamera ? "back" : "front";
            const preferredDevice = pickCameraDevice(devices, targetSide);
            const activeDeviceId = currentVideoDeviceId ?? getCurrentVideoDeviceId(meeting);
            const fallbackDevice = devices.find((device) => device.deviceId !== activeDeviceId);
            const nextDevice = preferredDevice ?? fallbackDevice;

            if (!nextDevice) {
                throw new Error("No alternate camera available");
            }

            await Promise.resolve(meeting.self.setDevice(nextDevice as MediaDeviceInfo));
            setCurrentVideoDeviceId(nextDevice.deviceId);
            setIsFrontCamera((prev) => !prev);
            setMediaError("");
        } catch (e) {
            console.warn("Camera switch failed:", e);
            const message = e instanceof Error ? e.message : "Unable to switch camera";
            setMediaError(message);
        } finally {
            switching.current = false;
        }
    };

    return (
        <View style={styles.container}>
            {previewStreamURL && (
                <RTCView
                    streamURL={previewStreamURL}
                    style={StyleSheet.absoluteFill}
                    objectFit="cover"
                    mirror={isFrontCamera}
                    zOrder={0}
                    pointerEvents="none"
                />
            )}
            <View style={styles.statusBar}>
                <View style={[styles.dot, { backgroundColor: "#e8000d" }]} />
                <Text style={styles.statusText}>STREAMING TO DISPATCH</Text>
            </View>
            <Pressable
                style={[styles.leaveButton, leaving && styles.actionButtonDisabled]}
                onPress={onLeaveMeeting}
                disabled={leaving}
            >
                <Text style={styles.leaveButtonText}>
                    {leaving ? "Ending..." : "End stream"}
                </Text>
            </Pressable>
            <Pressable
                style={[
                    styles.switchButton,
                    (!previewStreamURL || leaving) && styles.actionButtonDisabled,
                ]}
                onPress={switchCamera}
                disabled={!previewStreamURL || switching.current || leaving}
            >
                <Ionicons name="camera-reverse-outline" size={28} color="#fff" />
            </Pressable>
            {mediaError ? (
                <Text style={styles.inlineError}>{mediaError}</Text>
            ) : null}
            {alertId ? <QuestionOverlay alertId={alertId} /> : null}
        </View>
    );
}

export default function CameraScreen() {
    const [client, initClient] = useRealtimeKitClient();
    const [status, setStatus] = useState<"connecting" | "joined" | "error">("connecting");
    const [errorMsg, setErrorMsg] = useState("");
    const [leaving, setLeaving] = useState(false);
    const [alertId, setAlertId] = useState<string>("");
    const initiated = useRef(false);
    const router = useRouter();

    const cleanupMeeting = async () => {
        try {
            const meetingClient = client as {
                leaveRoom?: () => Promise<unknown> | unknown;
                disconnect?: () => Promise<unknown> | unknown;
                destroy?: () => Promise<unknown> | unknown;
            } | null;

            if (meetingClient?.leaveRoom) {
                await Promise.resolve(meetingClient.leaveRoom());
            } else if (meetingClient?.disconnect) {
                await Promise.resolve(meetingClient.disconnect());
            } else if (meetingClient?.destroy) {
                await Promise.resolve(meetingClient.destroy());
            }
        } catch (err) {
            console.warn("Failed to leave meeting cleanly:", err);
        }
    };

    // refactored to use the alert properly (callbacks are AWFUL!)
    const leaveMeeting = () => {
        if (leaving) return;

        Alert.alert(
            "End stream",
            "Are you sure you want to end the stream? This will notify dispatch and end the stream.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "End stream",
                    style: "destructive",
                    onPress: () => {
                        setLeaving(true);
                        router.push("/(home)/home" as any);
                        void cleanupMeeting();
                    },
                },
            ],
        );
    };

    // must fetch here rather than in a useEffect b/c it won't go in time
    const getCurrentLocationCoords = async (): Promise<Location.LocationObjectCoords | null> => {
        const { status: permissionStatus } = await Location.requestForegroundPermissionsAsync();
        if (permissionStatus !== "granted") {
            console.warn("Location permission denied; continuing without location");
            return null;
        }

        const currentLocation = await Location.getCurrentPositionAsync({});
        return currentLocation.coords;
    };

    // fetch auth token and init the client (runs once)
    useEffect(() => {
        if (initiated.current) return;
        initiated.current = true;

        (async () => {
            try {
                // get user settings
                const userSettings = await AsyncStorage.getItem('personal_information');
                if (!userSettings) {
                    throw new Error("No user settings found");
                }

                const userSettingsObject = JSON.parse(userSettings); // ugh why did i do thi
                userSettingsObject.location = await getCurrentLocationCoords();

                const res = await fetch(API_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ...userSettingsObject, ghost: false }),
                });

                if (!res.ok) {
                    const body = await res.text();
                    throw new Error(`API ${res.status}: ${body}`);
                }

                const { authToken, alertId: id } = await res.json();

                if (!authToken) {
                    throw new Error("No authToken returned from API");
                }

                if (id) setAlertId(id);

                // initClient updates the `client` state internally
                initClient({
                    authToken,
                    defaults: {
                        video: false,
                        audio: false,
                    },
                });
            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : "Unknown error";
                console.error("Failed to init meeting:", message);
                setErrorMsg(message);
                setStatus("error");
            }
        })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // once the client is ready, join the meeting
    useEffect(() => {
        if (!client || status !== "connecting" || leaving) return;

        let cancelled = false;

        client.joinRoom().then(() => {
            if (cancelled || leaving) return;
            setStatus("joined");
        }).catch((err: unknown) => {
            if (cancelled || leaving) return;
            const message = err instanceof Error ? err.message : "Unknown error";
            console.error("Failed to join meeting:", message);
            setErrorMsg(message);
            setStatus("error");
        });

        return () => {
            cancelled = true;
        };
    }, [client, status, leaving]);

    if (status === "error") {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>Failed to connect</Text>
                <Text style={styles.errorDetail}>{errorMsg}</Text>
            </View>
        );
    }

    if (status === "connecting") {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#e8000d" />
                <Text style={styles.connectingText}>Connecting to dispatch...</Text>
            </View>
        );
    }

    if (!client) return null;

    return (
        <RealtimeKitProvider value={client}>
            <MeetingView onLeaveMeeting={leaveMeeting} leaving={leaving} alertId={alertId} />
        </RealtimeKitProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0a0a0a",
        alignItems: "center",
        justifyContent: "center",
    },
    statusBar: {
        position: "absolute",
        top: 60,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    statusText: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        letterSpacing: 2,
        color: "#e8000d",
    },
    connectingText: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 14,
        color: "rgba(255, 255, 255, 0.5)",
        marginTop: 16,
    },
    errorText: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 18,
        color: "#e8000d",
    },
    errorDetail: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: "rgba(255, 255, 255, 0.4)",
        marginTop: 8,
        paddingHorizontal: 32,
        textAlign: "center",
    },
    switchButton: {
        position: "absolute",
        bottom: 60,
        right: 24,
        zIndex: 2,
        backgroundColor: "rgba(255, 255, 255, 0.15)",
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
    },
    leaveButton: {
        position: "absolute",
        left: 24,
        right: 96,
        bottom: 60,
        zIndex: 2,
        minHeight: 56,
        borderRadius: 28,
        backgroundColor: "rgba(232, 0, 13, 0.9)",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 20,
    },
    leaveButtonText: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 15,
        color: "#fff",
    },
    actionButtonDisabled: {
        opacity: 0.45,
    },
    inlineError: {
        position: "absolute",
        bottom: 132,
        paddingHorizontal: 24,
        textAlign: "center",
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: "#ffd6d8",
    },
});
