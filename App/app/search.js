import { Redirect, useLocalSearchParams } from 'expo-router';

export default function SearchScreen() {
  const params = useLocalSearchParams();
  return <Redirect href={{ pathname: '/(tabs)/discovery', params }} />;
}
