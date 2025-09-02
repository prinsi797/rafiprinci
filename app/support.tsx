import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { JSX, memo, useState } from "react";
import { useTranslation } from "react-i18next";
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
    const { t } = useTranslation();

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
                            <Text style={styles.demoText}>{t("play_demo")}</Text>
                        </View>

                        {/* Support Section */}
                        <Text style={styles.sectionTitle}>{t("support")}</Text>
                        <Row icon="help-circle" label={t("how_to_giveaway")} onPress={() => setShowGiveaway(true)} />
                        <Row icon="chatbubbles-outline" label={t("help")} />
                        <Row icon="star" label={t("rate_us")} />
                        <Row icon="share-social-outline" label={t("share_app")} />

                        {/* History Section */}
                        <Text style={styles.sectionTitle}>{t("history")}</Text>
                        <Row icon="time-outline" label={t("giveaway_history")} onPress={() => router.push("/History")} />

                        {/* Preferences Section */}
                        <Text style={styles.sectionTitle}>{t("preferences")}</Text>
                        <Row icon="globe-outline" label={t("change_language")} onPress={() => router.push("/ChangeLanguage")} />
                        {/* <Row icon="globe-outline" label="Change Language" /> */}

                        {/* Premium Section */}
                        <Text style={styles.sectionTitle}>{t("premium")}</Text>
                        <Row icon="globe-outline" label={t("get_coins")} onPress={() => router.push("/Packages")} />

                        {/* Terms Section */}
                        <Text style={styles.sectionTitle}>{t("terms_conditions")}</Text>
                        <Row icon="document-text-outline" label={t("privacy_policy")} />
                        <Row icon="document-lock-outline" label={t("terms_conditions")} />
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

                    <Text style={styles.modalTitle}>{t("how_to_giveaway")}</Text>

                    {/* Demo again */}
                    <View style={styles.demoBox}>
                        <Ionicons name="play-circle" size={56} color={colors.textLight} />
                        <Text style={styles.demoText}>{t("play_demo")}</Text>
                    </View>

                    {/* Steps */}
                    {[
                        { title: t("first_step"), desc: t("first_step_desc") },
                        { title: t("second_step"), desc: t("second_step_desc") },
                        { title: t("third_step"), desc: t("third_step_desc") },
                        { title: t("fourth_step"), desc: t("fourth_step_desc") },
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
