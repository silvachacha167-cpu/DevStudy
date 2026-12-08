import { SQLiteProvider } from 'expo-sqlite';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initializeDatabase } from '../database/database';
import { palette } from '../constants/palette';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="studygirl.db" onInit={initializeDatabase}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }} />
    </SQLiteProvider>
  );
}
