import { Tabs } from 'expo-router';
import { palette } from '../../constants/palette';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: palette.pinkDark,
      tabBarInactiveTintColor: palette.muted,
      tabBarStyle: { backgroundColor: palette.surface, borderTopColor: palette.border, height: 62, paddingTop: 6, paddingBottom: 6 },
      tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarLabel: 'Início' }} />
      <Tabs.Screen name="materias" options={{ title: 'Matérias', tabBarLabel: 'Matérias' }} />
      <Tabs.Screen name="tarefas" options={{ title: 'Tarefas', tabBarLabel: 'Tarefas' }} />
      <Tabs.Screen name="planner" options={{ title: 'Planner', tabBarLabel: 'Planner' }} />
      <Tabs.Screen name="caderno" options={{ title: 'Caderno', tabBarLabel: 'Caderno' }} />
      <Tabs.Screen name="foco" options={{ title: 'Foco', tabBarLabel: 'Foco' }} />
      <Tabs.Screen name="progresso" options={{ title: 'Progresso', tabBarLabel: 'Progresso' }} />
    </Tabs>
  );
}
