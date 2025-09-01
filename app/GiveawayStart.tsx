import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

// ✅ Safe JSON parse helper
function safeJSONParse<T>(value: string | undefined, fallback: T): T {
    try {
        return value ? (JSON.parse(value) as T) : fallback;
    } catch (e) {
        console.warn("JSON parse error:", e);
        return fallback;
    }
}

const GiveawayStart = () => {
    const router = useRouter();
    const { countdownTime, postData, winnersData, comments } =
        useLocalSearchParams();

    const [seconds, setSeconds] = useState<number>(
        countdownTime ? Number(countdownTime) || 5 : 5
    );
    const [countdownComplete, setCountdownComplete] = useState(false);
    const [showWinner, setShowWinner] = useState(false);
    const [parsedWinners, setParsedWinners] = useState<any[]>([]);

    const timers = useRef<NodeJS.Timeout[]>([]);

    useEffect(() => {
        // ✅ Parse winners data safely
        const winners = safeJSONParse<any[]>(winnersData as string, []);
        setParsedWinners(winners);

        if (seconds > 0) {
            const interval = setInterval(() => {
                setSeconds((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        setCountdownComplete(true);

                        // Winner show after 1s
                        timers.current.push(
                            setTimeout(() => {
                                setShowWinner(true);

                                // Redirect after 2s
                                timers.current.push(
                                    setTimeout(() => {
                                        router.replace({
                                            pathname: "/Winner",
                                            params: {
                                                winnersData: JSON.stringify(winners),
                                                postData,
                                                comments,
                                            },
                                        });
                                    }, 2000)
                                );
                            }, 1000)
                        );
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(interval);
        }
    }, []);

    // ✅ Cleanup timers on unmount
    useEffect(() => {
        return () => {
            timers.current.forEach((t) => clearTimeout(t));
        };
    }, []);

    return (
        <View style={styles.container}>
            {/* Countdown Screen */}
            {!countdownComplete && (
                <View style={styles.centerContent}>
                    <Text style={styles.countdownText}>{seconds}</Text>
                    <Text style={styles.subText}>Seconds Remaining...</Text>
                </View>
            )}

            {/* Winner Animation Screen */}
            {countdownComplete && !showWinner && (
                <View style={styles.centerContent}>
                    <Text style={styles.title}>🎉 Picking Winners...</Text>
                    <Image
                        source={require("../assets/images/Gift.gif")} // ✅ Make sure file exists
                        style={{ width: 120, height: 120, marginVertical: 20 }}
                    />
                </View>
            )}

            {/* Winner Display Screen */}
            {showWinner && parsedWinners.length > 0 && (
                <View style={styles.centerContent}>
                    <Text style={styles.title}>🏆 Congratulations!</Text>
                    <Text style={styles.winnerName}>
                        {parsedWinners[0]?.username || "Winner"}
                    </Text>
                    <TouchableOpacity
                        style={styles.button}
                        onPress={() =>
                            router.replace({
                                pathname: "/giveaway/Result",
                                params: {
                                    winnersData: JSON.stringify(parsedWinners),
                                    postData,
                                    comments,
                                },
                            })
                        }
                    >
                        <Text style={styles.buttonText}>View Results</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

export default GiveawayStart;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
    },
    centerContent: {
        alignItems: "center",
        justifyContent: "center",
    },
    countdownText: {
        fontSize: 80,
        fontWeight: "bold",
        color: "#ff6347",
    },
    subText: {
        fontSize: 20,
        marginTop: 10,
        color: "#555",
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        marginBottom: 20,
        color: "#333",
    },
    winnerName: {
        fontSize: 32,
        fontWeight: "bold",
        color: "#ff6347",
        marginVertical: 20,
    },
    button: {
        backgroundColor: "#ff6347",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 10,
    },
    buttonText: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "bold",
    },
});
