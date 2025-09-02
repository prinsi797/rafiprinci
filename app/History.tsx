import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// ✅ Safe JSON parse helper
const safeJSONParse = (value: string | null) => {
    try {
        return value ? JSON.parse(value) : [];
    } catch (err) {
        console.warn("⚠️ Error parsing AsyncStorage JSON:", err);
        return [];
    }
};

export default function History() {
    const [historyData, setHistoryData] = useState<any[]>([]);
    const router = useRouter();
    const { t } = useTranslation();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const storedData = await AsyncStorage.getItem("winnerData");
                const parsed = safeJSONParse(storedData);

                const formatted = Array.isArray(parsed)
                    ? parsed
                    : parsed
                        ? [parsed]
                        : [];

                setHistoryData(
                    formatted.map((entry: any, index: number) => ({
                        id: entry?.id || index.toString(),
                        postData: entry?.postData || {},
                        winnerResponse: entry?.winnerResponse || {},
                    }))
                );
            } catch (error) {
                console.error("❌ Error fetching history:", error);
            }
        };

        fetchHistory();
    }, []);

    const renderItem = ({ item }: { item: any }) => {
        const thumbnail =
            item?.postData?.media?.[0]?.thumbnail ??
            item?.postData?.media_url ??
            null;

        return (
            <TouchableOpacity
                style={styles.itemContainer}
                activeOpacity={0.8}
                onPress={() =>
                    router.push({
                        pathname: "/MoreHistory",
                        params: {
                            giveawayId: String(item.id),
                            data: JSON.stringify(item),
                        },
                    })
                }
            >
                <Image
                    source={
                        thumbnail
                            ? { uri: thumbnail }
                            : require("../assets/images/place-holder.png")
                    }
                    style={styles.thumbnail}
                    resizeMode="cover"
                />
                <View style={{ flex: 1 }}>
                    <Text style={styles.username}>
                        {item?.postData?.posted_by?.username || "Unknown"}
                    </Text>
                    <Text style={styles.caption} numberOfLines={2}>
                        {item?.postData?.caption || "No caption available"}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={{ flex: 1, padding: 16 }}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backButton}
                >
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <Text style={styles.title}>{t("giveaway_history")}</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* History List */}
            {historyData.length > 0 ? (
                <FlatList
                    data={historyData}
                    keyExtractor={(item, index) => `${item.id}-${index}`}
                    renderItem={renderItem}
                    initialNumToRender={10}
                    removeClippedSubviews
                    getItemLayout={(_, index) => ({
                        length: 92,
                        offset: 92 * index,
                        index,
                    })}
                />
            ) : (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>No giveaway history found.</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
        marginTop: 40,
    },
    backButton: {
        width: 24,
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        textAlign: "center",
        flex: 1,
    },
    emptyState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    emptyText: {
        fontSize: 18,
        fontWeight: "600",
        color: "#666",
    },
    itemContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
        paddingVertical: 8,
    },
    thumbnail: { width: 80, height: 80, borderRadius: 8, marginRight: 10 },
    username: { fontWeight: "bold", fontSize: 16 },
    caption: { color: "#555", marginTop: 2 },
});
