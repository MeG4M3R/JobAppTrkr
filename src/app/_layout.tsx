import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ApplicationsProvider } from '@/context/applications-context';

export default function RootLayout() {
  return (
    <ApplicationsProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: '#F7F8FC' },
          headerTintColor: '#19233C',
          contentStyle: { backgroundColor: '#F7F8FC' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Job Applications' }} />
        <Stack.Screen name="application/[id]" options={{ title: 'Application' }} />
      </Stack>
    </ApplicationsProvider>
  );
}
