import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const safeImage = (uri?: string) =>
    uri && uri.startsWith("http")
        ? { uri }
        : require("../assets/images/place-holder.png");

export default function MoreHistory() {
    const { data } = useLocalSearchParams();
    const [winnerData, setWinnerData] = useState<any>(null);
    const router = useRouter();
    const { t } = useTranslation();

    useEffect(() => {
        if (data) {
            try {
                const parsed = JSON.parse(data as string);
                setWinnerData(parsed);
            } catch (err) {
                console.error("❌ Error parsing passed data:", err);
            }
        }
    }, [data]);

    if (!winnerData) {
        return (
            <View style={styles.container}>
                <Text>Loading winner details...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t("giveaway_details")}</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Post Info */}
                <View style={styles.postCard}>
                    <Image
                        source={safeImage(winnerData.postData?.media?.[0]?.thumbnail)}
                        style={styles.postThumbnail}
                    />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.caption} numberOfLines={3}>
                            {winnerData.postData?.caption || "No caption available"}
                        </Text>
                        <View style={styles.commentRow}>
                            <Ionicons name="chatbubble-outline" size={18} color="#444" />
                            <Text style={styles.commentCount}>
                                {winnerData.postData?.comments_count ?? 0} comments
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Winners */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>🎉 Winners</Text>
                    {(winnerData?.winnerResponse?.winners ?? []).length > 0 ? (
                        winnerData.winnerResponse.winners.map(
                            (item: any, index: number) => (
                                <View key={`winner-${index}`} style={styles.winnerItem}>
                                    <Image
                                        source={safeImage(item.user?.profile_pic_url)}
                                        style={styles.avatar}
                                    />
                                    <View>
                                        <Text style={styles.username}>
                                            @{item.user?.username || "unknown"}
                                        </Text>
                                        {item.text && (
                                            <Text style={{ fontSize: 12, color: "#666" }}>
                                                {item.text}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                            )
                        )
                    ) : (
                        <Text>No winners found</Text>
                    )}
                </View>

                {/* Substitutes */}
                {winnerData?.winnerResponse?.substitutes?.length > 0 && (
                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>✨ Substitutes</Text>
                        {winnerData.winnerResponse.substitutes.map(
                            (item: any, index: number) => (
                                <View key={`sub-${index}`} style={styles.winnerItem}>
                                    <Image
                                        source={safeImage(item.user?.profile_pic_url)}
                                        style={styles.avatar}
                                    />
                                    <Text style={styles.username}>
                                        @{item.user?.username || "unknown"}
                                    </Text>
                                </View>
                            )
                        )}
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, marginTop: 40, backgroundColor: "#fafafa" },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "bold",
        textAlign: "center",
        flex: 1,
    },
    postCard: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: 10,
        marginBottom: 16,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
    },
    postThumbnail: {
        width: 80,
        height: 80,
        borderRadius: 6,
        backgroundColor: "#eee",
    },
    caption: {
        fontSize: 14,
        color: "#333",
        marginBottom: 20,
    },
    commentRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    commentCount: {
        fontSize: 13,
        color: "#555",
        marginLeft: 6,
    },
    sectionTitle: { fontSize: 16, fontWeight: "bold", marginTop: 20, marginBottom: 10 },
    card: {
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: 12,
        marginBottom: 16,
        elevation: 1,
    },
    winnerItem: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
    avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 10, backgroundColor: "#ddd" },
    username: { fontSize: 15, fontWeight: "500" },
});
