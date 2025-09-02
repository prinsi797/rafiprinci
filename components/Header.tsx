import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";

export default function Header({
    coins,
    showBack = false,
}: {
    coins?: number;
    showBack?: boolean;
}) {
    const router = useRouter();
    const { t } = useTranslation();
    return (
        <View
            style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                padding: 16,
            }}
        >
            {showBack ? (
                <TouchableOpacity
                    style={{ alignItems: "center" }}
                    onPress={() => router.push("/")}
                >
                    <Ionicons name="arrow-back" size={28} color="#333" />
                    <Text style={{ fontSize: 10 }}>{t("back")}</Text>
                </TouchableOpacity>
            ) : (
                <TouchableOpacity
                    style={{ alignItems: "center" }}
                    onPress={() => router.push("/support")}
                >
                    <Ionicons name="menu" size={28} color="#333" />
                    <Text style={{ fontSize: 10 }}>{t("menu")}</Text>
                </TouchableOpacity>
            )}

            {/* Right: Gift + Coins */}
            <TouchableOpacity
                style={{ alignItems: "center" }}
                onPress={() => router.push("/Packages")}
            >
                <MaterialCommunityIcons
                    name="gift-outline"
                    size={22}
                    color="#333"
                />
                <Text style={{ fontSize: 12, fontWeight: "bold" }}>
                    {coins ?? 0}
                </Text>
            </TouchableOpacity>
        </View>
    );
}
