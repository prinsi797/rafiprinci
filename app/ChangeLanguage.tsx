import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Text, TouchableOpacity, View } from "react-native";

const languages = [
    { code: "en", label: "English", flag: "🇬🇧" },
    { code: "hi", label: "हिंदी", flag: "🇮🇳" },
    { code: "ru", label: "Русский", flag: "🇷🇺" }
];

export default function ChangeLanguage() {
    const { i18n, t } = useTranslation();
    const [selected, setSelected] = useState(i18n.language);
    const router = useRouter();

    const selectLanguage = (code: string) => {
        setSelected(code);
    };

    const applyLanguage = async () => {
        await i18n.changeLanguage(selected);
        await AsyncStorage.setItem("appLanguage", selected);
        router.back();
    };

    return (
        <View style={{ flex: 1, backgroundColor: "#fce4ec" }}>
            {/* Custom Header */}
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 15,
                    paddingHorizontal: 10,
                    marginTop: 30,
                }}
            >
                {/* Back Button */}
                <TouchableOpacity onPress={() => router.back()} style={{ padding: 5 }}>
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>

                {/* Title Center */}
                <View style={{ flex: 1, alignItems: "center", marginRight: 30 }}>
                    <Text style={{ fontSize: 18, fontWeight: "bold" }}>
                        {t("change_language")}
                    </Text>
                </View>
            </View>

            {/* Language List */}
            <View style={{ flex: 1, padding: 20 }}>
                <FlatList
                    data={languages}
                    keyExtractor={(item) => item.code}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={{
                                backgroundColor: "white",
                                padding: 16,
                                borderRadius: 10,
                                flexDirection: "row",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: 10
                            }}
                            onPress={() => selectLanguage(item.code)}
                        >
                            <Text style={{ fontSize: 16 }}>
                                {item.flag} {item.label}
                            </Text>
                            {selected === item.code && (
                                <Ionicons name="checkmark" size={22} color="green" />
                            )}
                        </TouchableOpacity>
                    )}
                />

                {/* Done Button */}
                <TouchableOpacity
                    style={{
                        backgroundColor: "purple",
                        padding: 15,
                        borderRadius: 10,
                        alignItems: "center",
                        marginTop: 20
                    }}
                    onPress={applyLanguage}
                >
                    <Text style={{ color: "white", fontSize: 16 }}>{t("done")}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
