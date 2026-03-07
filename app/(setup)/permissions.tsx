import OneLogo from '@/components/ui/logo';
import * as Camera from 'expo-camera';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function SetupScreen() {
  const router = useRouter();
  // why all indivisual?
  const [cameraStatus, requestCameraPermission] = Camera.useCameraPermissions();
  const [locationStatus, requestLocationPermission] = Location.useForegroundPermissions();
  const [microphoneStatus, requestMicrophonePermission] = Camera.useMicrophonePermissions();
  const isButtonEnabled = cameraStatus?.status === 'granted' && locationStatus?.status === 'granted' && microphoneStatus?.status === 'granted';
    
  // Claude handled the layout for this screen--the permissions backend was a bit tricky and handled by me.
  return (
    <View style={styles.main_container}>
    <OneLogo size={0.8} />
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heading}>
            Permissions
        </Text>
        <Text style={styles.subtitle}>
          To use One, we need to access your location, microphone, and camera.
        </Text>

        <View style={styles.permissionsList}>
          {/* Permission button FUNCTIONALITY was done by Claude (it's rather repetitive), but the core understanding still stems from me.*/}
          <TouchableOpacity
            style={styles.permissionRow}
            onPress={requestCameraPermission}
            disabled={cameraStatus?.granted}
          >
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionTitle}>Camera</Text>
              <Text style={styles.permissionDesc}>Stream video to dispatchers</Text>
            </View>
            <View style={[styles.permissionBadge, cameraStatus?.granted && styles.permissionBadgeGranted]}>
              <Text style={[styles.permissionBadgeText, cameraStatus?.granted && styles.permissionBadgeTextGranted]}>
                {cameraStatus?.granted ? 'Granted' : 'Allow'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.permissionRow}
            onPress={requestMicrophonePermission}
            disabled={microphoneStatus?.granted}
          >
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionTitle}>Microphone</Text>
              <Text style={styles.permissionDesc}>Stream audio to dispatchers</Text>
            </View>
            <View style={[styles.permissionBadge, microphoneStatus?.granted && styles.permissionBadgeGranted]}>
              <Text style={[styles.permissionBadgeText, microphoneStatus?.granted && styles.permissionBadgeTextGranted]}>
                {microphoneStatus?.granted ? 'Granted' : 'Allow'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.permissionRow}
            onPress={requestLocationPermission}
            disabled={locationStatus?.granted}
          >
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionTitle}>Location</Text>
              <Text style={styles.permissionDesc}>Share where you are</Text>
            </View>
            <View style={[styles.permissionBadge, locationStatus?.granted && styles.permissionBadgeGranted]}>
              <Text style={[styles.permissionBadgeText, locationStatus?.granted && styles.permissionBadgeTextGranted]}>
                {locationStatus?.granted ? 'Granted' : 'Allow'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity disabled={!isButtonEnabled} style={isButtonEnabled ? styles.button : styles.disabledButton} onPress={() => router.replace('/(setup)/info' as any)}>
        <Text style={[styles.buttonText, !isButtonEnabled && styles.disabledButtonText]}>{isButtonEnabled ? 'Continue' : 'Grant permissions to continue'}</Text>
      </TouchableOpacity>
    </View>
    </View>
  );
}

/* AI Citation: Claude helped debug */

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
  permissionsList: {
    gap: 10,
    marginTop: 12,
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  permissionInfo: {
    flex: 1,
    gap: 2,
  },
  permissionTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: '#fff',
  },
  permissionDesc: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.4)',
  },
  permissionBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  permissionBadgeGranted: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  permissionBadgeText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: '#fff',
  },
  permissionBadgeTextGranted: {
    color: 'rgba(255, 255, 255, 0.3)',
  },
});