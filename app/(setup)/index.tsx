import OneLogo from '@/components/ui/logo';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function SetupScreen() {
  const router = useRouter();

  // Claude handled the layout for this screen--most text/stylistic decisions were handled w/ careful consideration.
  return (
    <View style={styles.main_container}>
        <OneLogo size={0.8} />
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heading}>
          One second.{'\n'}One push.{'\n'}One community.
        </Text>
        <Text style={styles.subtitle}>
          When you can't call for help,{'\n'}One speaks for you.
        </Text>
      </View>
      <TouchableOpacity style={styles.button} onPress={() => router.push('/(setup)/permissions' as any)}>
        <Text style={styles.buttonText}>Get Started</Text>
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
        paddingTop: 240,
      },
  container: {
    flex: 1,
    justifyContent: 'space-between',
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