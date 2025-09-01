import GradientScreen from "@/components/GradientScreen";
import Header from "@/components/Header";
import PrimaryButton from "@/components/PrimaryButton";
import { colors } from "@/utils/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import * as Application from "expo-application";
import * as Clipboard from "expo-clipboard";
import React, { JSX, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const { width: screenWidth } = Dimensions.get("window");
const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 20,
  pill: 999,
};

async function getDeviceIdSafe(): Promise<string> {
  try {
    if (Platform.OS === "android") {
      const id = await Application.getAndroidId();
      return id || `android_${Date.now()}`;
    } else if (Platform.OS === "ios") {
      const id = await Application.getIosIdForVendorAsync();
      return id || `ios_${Date.now()}`;
    } else if (Platform.OS === "web") {
      return `web_${Date.now()}`;
    } else {
      return `device_${Date.now()}`;
    }
  } catch (error) {
    console.warn("Device ID fetch failed:", error);
    return `fallback_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
  }
}

export default function Giveaway(): JSX.Element {
  const [link, setLink] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [coins, setCoins] = useState<number>(0);
  const [token, setToken] = useState<string | null>(null);
  const navigation = useNavigation();

  // ✅ Mounted ref to prevent state updates on unmounted component
  const isMounted = useRef(true);
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const registerUser = async (): Promise<boolean> => {
    try {
      const deviceId = await getDeviceIdSafe();
      const res = await axios.post(
        "https://insta.adinsignia.com/api/register",
        { device_id: deviceId }
      );

      if (res?.data?.success === "success" && isMounted.current) {
        const fullResponse = res.data;
        setToken(fullResponse.data.bearer_token);
        setCoins(Number(fullResponse.data.coin_count));
        await AsyncStorage.setItem(
          "register_response",
          JSON.stringify(fullResponse)
        );
        return true;
      }

      return false;
    } catch (err) {
      console.log("❌ Register API failed:", err);
      return false;
    }
  };

  const startGiveaway = async () => {
    try {
      setLoading(true);
      const registered = await registerUser();
      if (!registered) {
        setLoading(false);
        Alert.alert("Error", "Register failed!");
        return;
      }

      const res = await axios.post(
        "https://instagram.adinsignia.com/new-instagram.php",
        {
          postUrl: link,
          maxComments: 100,
        }
      );

      if (!isMounted.current) return;
      setLoading(false);

      if (res.data?.success === "success") {
        const comments = res.data?.data?.comments || [];
        const postData = res.data?.data?.post || {};

        try {
          const storedData = await AsyncStorage.getItem("giveawayData");
          let parsed = storedData ? JSON.parse(storedData) : [];

          if (!Array.isArray(parsed)) {
            parsed = [parsed];
          }

          const newGiveaway = {
            id: Date.now(),
            postUrl: link,
            comments,
            postData,
            token,
            fullResponse: res.data,
          };
          parsed.unshift(newGiveaway);

          await AsyncStorage.setItem(
            "giveawayData",
            JSON.stringify(parsed)
          );
        } catch (storageErr) {
          console.log("❌ Error saving data:", storageErr);
        }

        navigation.navigate("GiveawayRules", {
          data: { ...res.data, post_url: link },
          comments,
          token,
        } as any);
        // console.log("✅ Giveaway data saved successfully", {
        //   commentsCount: comments.length,
        //   postData,
        // });
      } else {
        Alert.alert("Error", res.data?.message || "Unknown error");
      }
    } catch (err) {
      if (isMounted.current) {
        setLoading(false);
        Alert.alert("Error", "Something went wrong!");
      }
    }
  };

  const handlePaste = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      setLink(text);
    } catch (err) {
      Alert.alert("Error", "Failed to get clipboard text");
    }
  };

  const isWeb = Platform.OS === "web";
  const containerMaxWidth = isWeb ? Math.min(screenWidth * 0.9, 500) : "100%";

  return (
    <GradientScreen>
      <Header title="MENU" coins={coins} />

      <View style={styles.mainContainer}>
        <View
          style={[
            styles.contentCard,
            {
              maxWidth: containerMaxWidth,
              alignSelf: "center",
              width: "100%",
            },
          ]}
        >
          <Text style={styles.title}>Paste your Instagram post link</Text>

          <View style={styles.inputContainer}>
            <TextInput
              placeholder="https://www.instagram.com/..."
              value={link}
              onChangeText={setLink}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.textInput}
            />
            <PrimaryButton
              title="Paste"
              onPress={handlePaste}
              style={styles.pasteButton}
              textStyle={styles.pasteButtonText}
            />
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={colors.purple}
              style={{ marginTop: 20 }}
            />
          ) : (
            <PrimaryButton
              title="NEXT STEP"
              onPress={startGiveaway}
              style={styles.nextButton}
              disabled={!link}
            />
          )}

          <Text style={styles.disclaimerText}>
            You won't be charged until you start the giveaway in the next step.
          </Text>
        </View>
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Platform.OS === "web" ? 20 : 16,
    paddingVertical: 20,
  },
  contentCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: Platform.OS === "web" ? 24 : 16,
    marginBottom: 22,
    ...(Platform.OS === "web"
      ? { boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }
      : { elevation: 4 }),
  },
  title: {
    fontWeight: "900",
    fontSize: Platform.OS === "web" ? 20 : 15,
    marginBottom: 16,
    textAlign: "left",
    color: "#8b3a99",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  textInput: {
    flex: 1,
    backgroundColor: "#F7F7F7",
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 14,
  },
  pasteButton: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    minWidth: 70,
    height: 40,
  },
  pasteButtonText: {
    fontSize: 13,
    fontWeight: "600",
  },
  nextButton: {
    marginTop: 20,
  },
  disclaimerText: {
    marginTop: 12,
    textAlign: "center",
    color: "#666",
    fontSize: 13,
  },
});
