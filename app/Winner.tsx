import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Linking,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import GradientScreen from "../components/GradientScreen";

type Commenter = {
    username?: string;
    profile_pic?: string;
    profile_url?: string;
    is_verified?: boolean;
};

type WinnerUser = {
    username?: string;
    profile_pic_url?: string;
    profile_url?: string;
    is_verified?: boolean;
};

type WinnerItem = {
    user?: WinnerUser;
    text?: string;
};

const safeText = (value: unknown) => {
    if (typeof value === "string") return value;
    if (typeof value === "number") return String(value);
    return "";
};

const safeImageUri = (uri?: string) =>
    uri && /^https?:\/\//i.test(uri) ? uri : undefined;

export default function PickWinner() {
    const router = useRouter();

    const [allComments, setAllComments] = useState<Commenter[]>([]);
    const [winners, setWinners] = useState<WinnerItem[]>([]);
    const [substitutes, setSubstitutes] = useState<WinnerItem[]>([]);
    const [postData, setPostData] = useState<any>(null);
    const [isScrolling, setIsScrolling] = useState(true);

    const listRef = useRef<FlatList<Commenter>>(null);
    const scrollIntervalRef = useRef<NodeJS.Timer | null>(null);
    const stopTimerRef = useRef<NodeJS.Timeout | null>(null);
    const { t } = useTranslation();
    // Load stored data safely
    useEffect(() => {
        let mounted = true;

        (async () => {
            try {
                const storedWinner = await AsyncStorage.getItem("winnerData");
                if (!mounted) return;

                if (storedWinner) {
                    const parsed = JSON.parse(storedWinner);
                    const list = Array.isArray(parsed) ? parsed : [parsed];
                    const latest = list[0];

                    setWinners(latest?.winnerResponse?.winners ?? []);
                    setSubstitutes(latest?.winnerResponse?.substitutes ?? []);
                    setPostData(latest?.postData ?? null);

                    const commenters: Commenter[] =
                        latest?.postData?.comments?.map((c: any) => ({
                            username: c?.user?.username,
                            profile_pic: c?.user?.profile_pic_url,
                            profile_url: c?.user?.profile_url,
                            is_verified: c?.user?.is_verified,
                        })) ?? [];

                    setAllComments(commenters);
                }
            } catch (e) {
                console.log("Error loading local data:", e);
            }
        })();

        return () => {
            mounted = false;
        };
    }, []);

    // Auto-scroll commenters (guard indices + cleanup)
    useEffect(() => {
        if (!allComments.length || !isScrolling) return;

        let index = 0;

        scrollIntervalRef.current = setInterval(() => {
            const size = allComments.length || 1;
            const target = index % size;

            try {
                listRef.current?.scrollToIndex({
                    index: target,
                    animated: true,
                });
            } catch {
                // If not measured yet, just scroll to start as a fallback
                listRef.current?.scrollToOffset({ offset: 0, animated: true });
            }

            index++;
        }, 100); // not too fast to avoid thrashing

        // stop after 4s
        stopTimerRef.current = setTimeout(() => {
            if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
            scrollIntervalRef.current = null;
            setIsScrolling(false);
        }, 4000);

        return () => {
            if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
            if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
            scrollIntervalRef.current = null;
            stopTimerRef.current = null;
        };
    }, [allComments, isScrolling]);

    const getItemLayout = useCallback(
        (_: Commenter[] | null | undefined, index: number) => ({
            length: 84, // ~avatar + padding width
            offset: 84 * index,
            index,
        }),
        []
    );

    const openProfile = useCallback(async (profileUrl?: string, username?: string) => {
        try {
            const fallback = username ? `https://www.instagram.com/${username}` : undefined;
            const url = (profileUrl?.startsWith("http") ? profileUrl : fallback) ?? fallback;

            if (!url) return;

            const supported = await Linking.canOpenURL(url);
            if (!supported && Platform.OS === "android") {
                // Try to open Instagram app scheme as a last resort
                const igUrl = username ? `instagram://user?username=${username}` : undefined;
                if (igUrl) {
                    const igSupported = await Linking.canOpenURL(igUrl);
                    if (igSupported) {
                        await Linking.openURL(igUrl);
                        return;
                    }
                }
            }
            await Linking.openURL(url);
        } catch (error) {
            Alert.alert("Profile Open Error", "Could not open profile.");
        }
    }, []);

    if (!allComments.length) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
                <Text>Loading commenters...</Text>
            </View>
        );
    }

    return (
        <GradientScreen>
            <View style={{ flex: 1, paddingVertical: 12 }}>
                {isScrolling && (
                    <FlatList
                        ref={listRef}
                        data={allComments}
                        keyExtractor={(_, i) => String(i)}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        initialNumToRender={12}
                        windowSize={10}
                        removeClippedSubviews
                        getItemLayout={getItemLayout}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.profileWrapper}
                                onPress={() => openProfile(item?.profile_url, item?.username)}
                                activeOpacity={0.7}
                            >
                                {safeImageUri(item?.profile_pic) ? (
                                    <Image
                                        source={{ uri: item!.profile_pic! }}
                                        style={styles.avatar}
                                        onError={() => { }}
                                    />
                                ) : (
                                    <View style={[styles.avatar, styles.avatarFallback]} />
                                )}
                                <Text style={styles.username}>{safeText(item?.username)}</Text>
                            </TouchableOpacity>
                        )}
                    />
                )}

                {!isScrolling && (
                    <View style={{ paddingHorizontal: 16 }}>
                        <Text style={styles.doneTitle}>🎉 Giveaway Completed</Text>

                        {postData && (
                            <View style={styles.postRow}>
                                {safeImageUri(postData?.media?.[0]?.thumbnail) && (
                                    <Image
                                        source={{ uri: postData.media[0].thumbnail }}
                                        style={styles.postImage}
                                    />
                                )}
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={styles.postUser}>
                                        @{safeText(postData?.posted_by?.username)}
                                    </Text>
                                    <Text style={styles.postCaption} numberOfLines={3}>
                                        {safeText(postData?.caption)}
                                    </Text>
                                </View>
                            </View>
                        )}

                        <Text style={styles.sectionTitle}>🎉 Winners</Text>
                        {winners.map((w, idx) => {
                            const username = w?.user?.username ?? "";
                            const text = w?.text ?? "";
                            const profileUrl =
                                w?.user?.profile_url ?? (username ? `https://www.instagram.com/${username}` : undefined);
                            const rank =
                                idx + 1 === 1
                                    ? "1st"
                                    : idx + 1 === 2
                                        ? "2nd"
                                        : idx + 1 === 3
                                            ? "3rd"
                                            : `${idx + 1}th`;

                            return (
                                <View key={`win-${idx}`} style={styles.winnerContainer}>
                                    <View style={styles.winnerRow}>
                                        <View style={styles.rankBadge}>
                                            <Text style={styles.rankText}>{rank}</Text>
                                        </View>

                                        <TouchableOpacity
                                            onPress={() => openProfile(profileUrl, username)}
                                            style={styles.avatarContainer}
                                        >
                                            {safeImageUri(w?.user?.profile_pic_url) ? (
                                                <Image
                                                    source={{ uri: w!.user!.profile_pic_url! }}
                                                    style={styles.winnerAvatar}
                                                />
                                            ) : (
                                                <View style={[styles.winnerAvatar, styles.avatarFallback]} />
                                            )}
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() => openProfile(profileUrl, username)}
                                            style={styles.winnerInfo}
                                        >
                                            <Text style={styles.winnerName}>
                                                {safeText(username)} {w?.user?.is_verified ? "✅" : ""}
                                            </Text>
                                            {!!text && (
                                                <Text style={styles.winnerText} numberOfLines={2}>
                                                    {safeText(text)}
                                                </Text>
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            );
                        })}

                        {!!substitutes.length && (
                            <>
                                <Text style={styles.sectionTitle}>✨ Alternate Winners</Text>
                                {substitutes.map((w, idx) => {
                                    const username = w?.user?.username ?? "";
                                    const profileUrl =
                                        w?.user?.profile_url ??
                                        (username ? `https://www.instagram.com/${username}` : undefined);
                                    const text = w?.text ?? "";
                                    const rankNumber = winners.length + idx + 1;
                                    const rank =
                                        rankNumber === 1
                                            ? "1st"
                                            : rankNumber === 2
                                                ? "2nd"
                                                : rankNumber === 3
                                                    ? "3rd"
                                                    : `${rankNumber}th`;

                                    return (
                                        <View key={`sub-${idx}`} style={styles.winnerContainer}>
                                            <View style={styles.winnerRow}>
                                                <View style={styles.rankBadge}>
                                                    <Text style={styles.rankText}>{rank}</Text>
                                                </View>

                                                <TouchableOpacity
                                                    onPress={() => openProfile(profileUrl, username)}
                                                    style={styles.avatarContainer}
                                                >
                                                    {safeImageUri(w?.user?.profile_pic_url) ? (
                                                        <Image
                                                            source={{ uri: w!.user!.profile_pic_url! }}
                                                            style={styles.winnerAvatar}
                                                        />
                                                    ) : (
                                                        <View style={[styles.winnerAvatar, styles.avatarFallback]} />
                                                    )}
                                                </TouchableOpacity>

                                                <TouchableOpacity
                                                    onPress={() => openProfile(profileUrl, username)}
                                                    style={styles.winnerInfo}
                                                >
                                                    <Text style={styles.winnerName}>
                                                        {safeText(username)} {w?.user?.is_verified ? "✅" : ""}
                                                    </Text>
                                                    {!!text && (
                                                        <Text style={styles.winnerText} numberOfLines={2}>
                                                            {safeText(text)}
                                                        </Text>
                                                    )}
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    );
                                })}
                            </>
                        )}

                        <TouchableOpacity
                            style={styles.endButton}
                            onPress={() => router.replace("/")} // go back to home (expo-router)
                        >
                            <Text style={styles.endButtonText}>End Giveaway</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </GradientScreen>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: "center", alignItems: "center" },

    profileWrapper: {
        width: 84,
        alignItems: "center",
        paddingHorizontal: 6,
    },
    avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#eee" },
    avatarFallback: { backgroundColor: "#e1e1e1" },
    username: { fontSize: 12, marginTop: 6, maxWidth: 72, textAlign: "center" },

    doneTitle: {
        fontSize: 20,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 20,
        marginTop: 10,
    },

    postRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 16 },
    postImage: { width: 90, height: 90, borderRadius: 8, backgroundColor: "#eee" },
    postUser: { fontWeight: "bold", fontSize: 16, marginBottom: 4 },
    postCaption: { color: "#555" },

    sectionTitle: { fontSize: 18, fontWeight: "bold", marginTop: 12, marginBottom: 10 },

    winnerContainer: {
        marginBottom: 10,
        backgroundColor: "#fff",
        borderRadius: 10,
        paddingVertical: 8,
        paddingHorizontal: 10,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        elevation: 1,
    },
    winnerRow: { flexDirection: "row", alignItems: "center" },
    rankBadge: {
        width: 38,
        height: 38,
        borderRadius: 19,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#eee",
        marginRight: 10,
    },
    rankText: { fontWeight: "bold" },
    avatarContainer: { marginRight: 10 },
    winnerAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#eee" },
    winnerInfo: { flex: 1 },
    winnerName: { fontWeight: "bold", fontSize: 15 },
    winnerText: { color: "#555", marginTop: 2 },

    endButton: {
        marginTop: 24,
        backgroundColor: "#8B3A99",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
    },
    endButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
