/* AI Citation: Claude helped with debugging the AsyncStorage API -- the docs are WRONG!!!! */
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = 'personal_information';

export const storePersonalInformation = async (information: any) => {
  await AsyncStorage.setItem(KEY, JSON.stringify(information));
};

export const getPersonalInformation = async () => {
  const value = await AsyncStorage.getItem(KEY);
  return value ? JSON.parse(value) : null;
};