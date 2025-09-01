import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { JSX, memo, useState } from "react";
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import GradientScreen from "../components/GradientScreen";
import Header from "../components/Header";
import { colors, radius } from "../utils/theme";

type RowProps = {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress?: () => void;
};

const Row = memo(({ icon, label, onPress }: RowProps): JSX.Element => (
    <Pressable onPress={onPress} style={styles.row}>
        <View style={styles.rowLeft}>
            <Ionicons name={icon} size={20} />
            <View style={{ width: 12 }} />
            <Text style={styles.rowLabel}>{label}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} />
    </Pressable>
));

export default function Support(): JSX.Element {
    const [showGiveaway, setShowGiveaway] = useState(false);
    const router = useRouter();

    return (
        <>
            <GradientScreen>
                <Header coins={15} />

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.container}>
                        {/* Demo Box */}
                        <View style={styles.demoBox}>
                            <Ionicons name="play-circle" size={56} color={colors.textLight} />
                            <Text style={styles.demoText}>Play demo</Text>
                        </View>

                        {/* Support Section */}
                        <Text style={styles.sectionTitle}>SUPPORT</Text>
                        <Row icon="help-circle" label="How to Giveaway?" onPress={() => setShowGiveaway(true)} />
                        <Row icon="chatbubbles-outline" label="Help" />
                        <Row icon="star" label="Rate Us On Google Play" />
                        <Row icon="share-social-outline" label="Share App" />

                        {/* History Section */}
                        <Text style={styles.sectionTitle}>HISTORY</Text>
                        {/* <Row icon="time-outline" label="Giveaway History" onPress={() => router.push("/History")} /> */}

                        {/* Preferences Section */}
                        <Text style={styles.sectionTitle}>PREFERENCES</Text>
                        <Row icon="globe-outline" label="Change Language" />

                        {/* Premium Section */}
                        <Text style={styles.sectionTitle}>PREMIUM</Text>
                        <Row icon="card-outline" label="Get Coins" />

                        {/* Terms Section */}
                        <Text style={styles.sectionTitle}>TERMS AND AGREEMENT</Text>
                        <Row icon="document-text-outline" label="Privacy Policy" />
                        <Row icon="document-lock-outline" label="Terms & Condition" />
                    </View>
                </ScrollView>
            </GradientScreen>

            {/* Modal */}
            <Modal visible={showGiveaway} animationType="slide">
                <View style={styles.modalContainer}>
                    <TouchableOpacity
                        onPress={() => setShowGiveaway(false)}
                        style={styles.modalClose}
                    >
                        <Ionicons name="close" size={28} />
                    </TouchableOpacity>

                    <Text style={styles.modalTitle}>How to Giveaway?</Text>

                    {/* Demo again */}
                    <View style={styles.demoBox}>
                        <Ionicons name="play-circle" size={56} color={colors.textLight} />
                        <Text style={styles.demoText}>Play demo</Text>
                    </View>

                    {/* Steps */}
                    {[
                        { title: "First Step", desc: "Open Instagram and find post." },
                        { title: "Second Step", desc: "Click 3 buttons at the upper right side." },
                        { title: "Third Step", desc: "Copy link." },
                        { title: "Fourth Step", desc: "Open this app again and paste the link." },
                    ].map((step, idx) => (
                        <View key={idx} style={styles.stepBox}>
                            <Text style={styles.stepTitle}>{step.title}</Text>
                            <Text>{step.desc}</Text>
                        </View>
                    ))}
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 40,
        alignItems: "center",
    },
    container: {
        width: "100%",
        maxWidth: 600,
        paddingHorizontal: 20,
    },
    demoBox: {
        backgroundColor: colors.white,
        height: 160,
        borderRadius: radius.xl,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 18,
    },
    demoText: {
        marginTop: 8,
        fontWeight: "900",
        color: colors.textLight,
    },
    sectionTitle: {
        fontWeight: "900",
        marginVertical: 10,
    },
    row: {
        backgroundColor: colors.white,
        padding: 16,
        borderRadius: radius.xl,
        marginBottom: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    rowLeft: {
        flexDirection: "row",
        alignItems: "center",
    },
    rowLabel: {
        fontWeight: "700",
    },
    modalContainer: {
        flex: 1,
        backgroundColor: "#fddde6",
        padding: 20,
        paddingTop: 50,
    },
    modalClose: {
        position: "absolute",
        top: 40,
        right: 20,
    },
    modalTitle: {
        fontWeight: "900",
        fontSize: 22,
        marginBottom: 20,
    },
    stepBox: {
        backgroundColor: "white",
        padding: 16,
        borderRadius: radius.xl,
        marginBottom: 10,
    },
    stepTitle: {
        fontWeight: "900",
        marginBottom: 4,
    },
});
