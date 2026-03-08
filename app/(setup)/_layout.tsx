import { Slot, useRouter } from 'expo-router';

export default function SetupLayout() {
    const router = useRouter();
  // for now, we'll redirect to the welcome screen
 // useEffect(() => {
//    router.replace('/(home)/home' as any);
//  }, []);

  return (
    <Slot />
  );
}