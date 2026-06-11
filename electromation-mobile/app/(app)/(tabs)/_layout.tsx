import { Tabs } from 'expo-router';
import { View, Text, Pressable } from 'react-native';
import { Home, Plus, Clock, Bell, Settings } from 'lucide-react-native';
import { useAppSelector } from '../../../src/store/hooks';

export default function TabsLayout() {
  const unreadCount = useAppSelector((s) =>
    s.notifications.items.filter((n) => !n.is_read).length
  );

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      <Tabs
        tabBar={({ state, descriptors, navigation }) => {
          return (
            <View 
              className="absolute bottom-12 left-0 right-0 px-6 py-4 flex-row justify-between items-center bg-[#EEF0F8]"
              style={{ paddingBottom: Platform.OS === 'ios' ? 20 : 12 }}
            >
              {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const label = options.title !== undefined ? options.title : route.name;
                const isFocused = state.index === index;

                const onPress = () => {
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });

                  if (!isFocused && !event.defaultPrevented) {
                    navigation.navigate(route.name, route.params);
                  }
                };

                // Icons map matching web
                const renderIcon = (focused: boolean) => {
                  const color = focused ? '#ffffff' : '#111827';
                  const strokeWidth = focused ? 2.5 : 2;
                  switch (route.name) {
                    case 'index':
                      return <Home size={22} color={color} strokeWidth={strokeWidth} />;
                    case 'add':
                      return <Plus size={22} color={color} strokeWidth={strokeWidth} />;
                    case 'automations':
                      return <Clock size={22} color={color} strokeWidth={strokeWidth} />;
                    case 'notifications':
                      return (
                        <View className="relative">
                          <Bell size={22} color={color} strokeWidth={strokeWidth} />
                          {unreadCount > 0 && (
                            <View className="absolute -top-1.5 -right-1.5 bg-red-500 rounded-full h-4 min-w-[16px] items-center justify-center px-1">
                              <Text className="text-[0.625rem] text-white font-bold leading-none">
                                {unreadCount > 9 ? '9+' : unreadCount}
                              </Text>
                            </View>
                          )}
                        </View>
                      );
                    case 'settings':
                      return <Settings size={22} color={color} strokeWidth={strokeWidth} />;
                    default:
                      return null;
                  }
                };

                return (
                  <Pressable
                    key={route.key}
                    onPress={onPress}
                    className={`w-14 h-14 rounded-[20px] items-center justify-center shadow-sm ${
                      isFocused ? 'bg-[#2e5bf0]' : 'bg-white'
                    }`}
                    style={{
                      shadowColor: isFocused ? '#2e5bf0' : '#000',
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: isFocused ? 0.3 : 0.05,
                      shadowRadius: 10,
                    }}
                  >
                    {renderIcon(isFocused)}
                  </Pressable>
                );
              })}
            </View>
          );
        }}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="add" options={{ title: 'Add' }} />
        <Tabs.Screen name="automations" options={{ title: 'Automations' }} />
        <Tabs.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
      </Tabs>

      {/* Brand Footer */}
      <View className="absolute bottom-0 left-0 right-0 h-12 bg-[#2e5bf0] flex-row items-center justify-center">
        <View className="flex-row items-center gap-2">
          <Text className="text-white font-semibold tracking-wide text-sm">Electromations</Text>
        </View>
      </View>
    </View>
  );
}

import { Platform } from 'react-native';
