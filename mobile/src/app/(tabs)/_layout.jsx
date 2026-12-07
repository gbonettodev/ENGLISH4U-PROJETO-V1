import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { colors } from '@/constants/theme';
export default function MainTabs() {
    return (<Tabs screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: '#A5B4FC',
            tabBarInactiveTintColor: '#94A3B8',
            tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
            tabBarStyle: { height: 68, paddingTop: 7, paddingBottom: 7, backgroundColor: colors.navy, borderTopColor: colors.borderDark },
        }}>
      <Tabs.Screen name="estudar" options={{ title: 'Questões', tabBarLabel: 'Estudar', tabBarIcon: ({ color, size }) => <SymbolView name={{ ios: 'books.vertical.fill', android: 'menu_book', web: 'menu_book' }} tintColor={color} size={size}/> }}/>
      <Tabs.Screen name="minhas" options={{ title: 'Minhas questões', tabBarLabel: 'Minhas', tabBarIcon: ({ color, size }) => <SymbolView name={{ ios: 'bookmark.fill', android: 'bookmark', web: 'bookmark' }} tintColor={color} size={size}/> }}/>
      <Tabs.Screen name="sobre" options={{ title: 'Sobre', tabBarLabel: 'Sobre', tabBarIcon: ({ color, size }) => <SymbolView name={{ ios: 'info.circle.fill', android: 'info', web: 'info' }} tintColor={color} size={size}/> }}/>
    </Tabs>);
}
