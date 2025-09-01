import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Platform,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import GradientScreen from "../components/GradientScreen";

// Type definitions for better type safety
interface PackageItem {
    id: number;
    product_id: string;
    title: string;
    coins: number;
    giveaway: number;
    total_price: number;
    pkg_image_url: string;
    label_popular?: string;
    label_color?: string;
}

interface ApiResponse {
    success: string;
    data: PackageItem[];
    message?: string;
}

export default function Package() {
    const [packs, setPacks] = useState<PackageItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selected, setSelected] = useState<number | null>(null);
    const [purchasing, setPurchasing] = useState(false);
    const { width } = useWindowDimensions();
    const router = useRouter();

    const fetchPacks = useCallback(async (isRefresh = false) => {
        try {
            if (!isRefresh) {
                setLoading(true);
            }

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

            const response = await fetch("https://insta.adinsignia.com/api/getcoupon", {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const json: ApiResponse = await response.json();

            if (json.success === "success" && Array.isArray(json.data)) {
                setPacks(json.data);
            } else {
                throw new Error(json.message || "Invalid response format");
            }
        } catch (error) {
            console.error("Error fetching data:", error);

            if (error.name === 'AbortError') {
                Alert.alert("⏱️ Timeout", "Request timed out. Please check your connection.");
            } else {
                Alert.alert("❌ Error", "Failed to load packages. Please try again.");
            }
        } finally {
            setLoading(false);
            if (isRefresh) {
                setRefreshing(false);
            }
        }
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchPacks(true);
    }, [fetchPacks]);

    useEffect(() => {
        let isMounted = true;

        const loadData = async () => {
            if (isMounted) {
                await fetchPacks();
            }
        };

        loadData();

        return () => {
            isMounted = false;
        };
    }, [fetchPacks]);

    const handlePurchase = async () => {
        if (purchasing) return; // Prevent double clicks

        try {
            setPurchasing(true);

            const storedResponse = await AsyncStorage.getItem("register_response");
            if (!storedResponse) {
                Alert.alert("❌ Error", "User not registered. Please login again.");
                return;
            }

            let parsed;
            try {
                parsed = JSON.parse(storedResponse);
            } catch (parseError) {
                Alert.alert("❌ Error", "Invalid user data. Please login again.");
                return;
            }

            const token = parsed?.data?.bearer_token;
            if (!token) {
                Alert.alert("❌ Error", "Authentication token missing. Please re-register.");
                return;
            }

            const selectedPack = packs.find((p) => p.id === selected);
            if (!selectedPack) {
                Alert.alert("❌ Error", "Please select a package first.");
                return;
            }

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

            const response = await axios.post(
                "https://insta.adinsignia.com/api/purchasecoin",
                {
                    product_id: selectedPack.product_id
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                        "Accept": "application/json",
                    },
                    timeout: 15000,
                    signal: controller.signal,
                }
            );
            clearTimeout(timeoutId);

            if (response.data?.success === "success") {
                Alert.alert("🎉 Purchase Successful", response.data.message || "Your purchase was completed successfully!");

            } else {
                Alert.alert("⚠️ Purchase Failed", response.data?.message || "Something went wrong with your purchase.");
            }
        } catch (error: any) {
            console.error("❌ Purchase error:", error);

            if (error.code === 'ECONNABORTED' || error.name === 'AbortError') {
                Alert.alert("⏱️ Timeout", "Purchase request timed out. Please try again.");
            } else if (error.response) {
                // Server responded with error status
                const message = error.response.data?.message || `Server error: ${error.response.status}`;
                Alert.alert("❌ Server Error", message);
            } else if (error.request) {
                // Network error
                Alert.alert("🌐 Network Error", "Please check your internet connection and try again.");
            } else {
                Alert.alert("❌ Error", "Purchase request failed. Please try again.");
            }
        } finally {
            setPurchasing(false);
        }
    };

    const handleBackHome = useCallback(() => {
        try {
            router.replace("/");
        } catch (error) {
            console.error("Navigation error:", error);
        }
    }, [router]);

    const renderPackageItem = useCallback(({ item }: { item: PackageItem }) => (
        <TouchableOpacity
            onPress={() => setSelected(item.id)}
            style={[
                styles.card,
                selected === item.id && styles.selectedCard,
            ]}
            activeOpacity={0.8}
        >
            {item.label_popular && (
                <View
                    style={[
                        styles.popularBadge,
                        { backgroundColor: item.label_color || "#8B3A99" },
                    ]}
                >
                    <Text style={styles.popularText}>
                        {item.label_popular.toUpperCase()}
                    </Text>
                </View>
            )}

            <View style={styles.cardContent}>
                <Image
                    source={{
                        uri: item.pkg_image_url,
                        cache: 'force-cache'
                    }}
                    style={styles.image}
                    defaultSource={require('../assets/images/place-holder.png')}
                    onError={(error) => console.log('Image load error:', error)}
                />
                <View style={styles.info}>
                    <Text style={styles.packTitle} numberOfLines={2}>
                        {item.title}
                    </Text>
                    <Text style={styles.coinGiveaway}>
                        {item.coins} COINS - {item.giveaway} GIVEAWAY
                    </Text>
                </View>
                <Text style={styles.price}>₹{item.total_price}</Text>
            </View>
        </TouchableOpacity>
    ), [selected]);

    if (loading) {
        return (
            <GradientScreen>
                <View style={[styles.container, styles.centered]}>
                    <ActivityIndicator size="large" color="#8B3A99" />
                    <Text style={styles.loadingText}>Loading packages...</Text>
                </View>
            </GradientScreen>
        );
    }

    return (
        <GradientScreen>
            <View style={styles.container}>
                <View
                    style={[
                        styles.responsiveContainer,
                        Platform.OS === "web" && {
                            width: "100%",
                            maxWidth: 900,
                            alignSelf: "center",
                            overflow: "hidden",
                        },
                    ]}
                >
                    {/* Header */}
                    <View style={styles.customHeader}>
                        <TouchableOpacity
                            onPress={handleBackHome}
                            style={styles.homeButton}
                            activeOpacity={0.7}
                        >
                            <Icon name="home" size={20} color="#333" />
                            <Text style={styles.homeText}>Home</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.header}>
                        <Text style={styles.mainTitle}>Pick Your Winners</Text>
                        <Text style={styles.subtitle}>
                            Fair, random & instant results every time.
                        </Text>
                        <Text style={styles.giveawayText}>GIVEAWAY : 6 COIN</Text>
                    </View>

                    <Text style={styles.title}>Get Coin Packs</Text>

                    {packs.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Icon name="package-outline" size={50} color="#999" />
                            <Text style={styles.emptyText}>No packages available</Text>
                            <TouchableOpacity
                                onPress={() => fetchPacks()}
                                style={styles.retryButton}
                            >
                                <Text style={styles.retryText}>Retry</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <FlatList
                            data={packs}
                            keyExtractor={(item) => item.id.toString()}
                            contentContainerStyle={{ paddingBottom: 100 }}
                            renderItem={renderPackageItem}
                            refreshControl={
                                <RefreshControl
                                    refreshing={refreshing}
                                    onRefresh={onRefresh}
                                    colors={["#8B3A99"]}
                                />
                            }
                            showsVerticalScrollIndicator={false}
                            removeClippedSubviews={true}
                            maxToRenderPerBatch={10}
                            windowSize={10}
                        />
                    )}

                    <TouchableOpacity
                        style={[
                            styles.button,
                            (!selected || purchasing) && styles.buttonDisabled
                        ]}
                        onPress={handlePurchase}
                        disabled={!selected || purchasing}
                        activeOpacity={0.8}
                    >
                        {purchasing ? (
                            <View style={styles.buttonContent}>
                                <ActivityIndicator size="small" color="#fff" />
                                <Text style={[styles.buttonText, { marginLeft: 10 }]}>
                                    Processing...
                                </Text>
                            </View>
                        ) : (
                            <Text style={styles.buttonText}>Purchase Package</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </GradientScreen>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
    },
    centered: {
        justifyContent: "center",
        alignItems: "center",
    },
    responsiveContainer: {
        flex: 1,
    },
    customHeader: {
        paddingVertical: 10,
        paddingHorizontal: 5,
    },
    homeButton: {
        alignItems: "center",
        padding: 5,
    },
    homeText: {
        fontSize: 10,
        marginTop: 2,
    },
    header: {
        alignItems: "center",
        marginBottom: 20,
    },
    mainTitle: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#333",
        textAlign: "center",
    },
    subtitle: {
        fontSize: 14,
        color: "#666",
        textAlign: "center",
        marginTop: 5,
    },
    giveawayText: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#8B3A99",
        marginTop: 10,
        textAlign: "center",
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 15,
        color: "#333",
        textAlign: "center",
    },
    loadingText: {
        marginTop: 10,
        color: "#666",
        fontSize: 16,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 50,
    },
    emptyText: {
        fontSize: 18,
        color: "#999",
        marginTop: 10,
        textAlign: "center",
    },
    retryButton: {
        marginTop: 20,
        backgroundColor: "#8B3A99",
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 5,
    },
    retryText: {
        color: "#fff",
        fontWeight: "bold",
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 10,
        padding: 15,
        marginBottom: 15,
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        borderWidth: 2,
        borderColor: "transparent",
    },
    selectedCard: {
        borderColor: "#8B3A99",
        backgroundColor: "#f9f5ff",
    },
    popularBadge: {
        position: "absolute",
        top: -5,
        right: 10,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        zIndex: 1,
    },
    popularText: {
        color: "#fff",
        fontSize: 10,
        fontWeight: "bold",
    },
    cardContent: {
        flexDirection: "row",
        alignItems: "center",
    },
    image: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 15,
    },
    info: {
        flex: 1,
    },
    packTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 5,
    },
    coinGiveaway: {
        fontSize: 12,
        color: "#8B3A99",
        fontWeight: "500",
    },
    price: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
    },
    button: {
        backgroundColor: "#8B3A99",
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 10,
        marginBottom: 20,
    },
    buttonDisabled: {
        backgroundColor: "#aaa",
    },
    buttonContent: {
        flexDirection: "row",
        alignItems: "center",
    },
    buttonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
});