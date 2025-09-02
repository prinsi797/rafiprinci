import { Drawer } from "expo-router/drawer";
import { I18nextProvider } from "react-i18next";
import { Text } from "react-native";
import "../utils/i18n";
import i18n from "../utils/i18n";

export default function RootLayout() {
  return (
    <I18nextProvider i18n={i18n}>
      <Drawer screenOptions={{ headerShown: false }}>
        <Drawer.Screen
          name="index"
          options={{ drawerLabel: () => <Text>Home</Text> }}
        />
        <Drawer.Screen
          name="support"
          options={{ drawerLabel: () => <Text>Support</Text> }}
        />
        <Drawer.Screen
          name="Winner"
          options={{ drawerLabel: () => <Text>Pick Winner</Text> }}
        />
      </Drawer>
    </I18nextProvider>
  );
}
