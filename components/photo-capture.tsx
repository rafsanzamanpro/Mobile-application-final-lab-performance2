// components/photo-capture.tsx
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useRef, useState } from "react";
import { ActivityIndicator, Image, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { showAlert } from "../services/alert";

interface PhotoCaptureProps {
    value: string | null; // photo as data URI, or null
    onChange: (photo: string | null) => void;
}

export default function PhotoCapture({ value, onChange }: PhotoCaptureProps) {
    const [permission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef<CameraView>(null);
    const [cameraOpen, setCameraOpen] = useState(false);
    const [isTaking, setIsTaking] = useState(false);

    const openCamera = async () => {
        // permission dorkar hole tokhoni chawa hoy, app start e na
        const granted = permission?.granted || (await requestPermission()).granted;
        if (granted) setCameraOpen(true);
        else showAlert("Camera permission needed", "Allow camera access for this app in your device settings to take a profile photo.");
    };

    // Feature 1: gallery theke chobi, same data URI format
    const pickFromLibrary = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.2, base64: true });
            const asset = result.canceled ? null : result.assets[0];
            if (!asset?.base64) return;
            const type = Platform.OS === "web" ? (asset.mimeType ?? "image/jpeg") : "image/jpeg";
            onChange(`data:${type};base64,${asset.base64}`);
        } catch {
            showAlert("Error", "Could not open the photo library.");
        }
    };

    // permanently denied: OS ar dialog dekhabe na
    const blocked = permission && !permission.granted && !permission.canAskAgain;

    const takePhoto = async () => {
        if (!cameraRef.current || isTaking) return;
        setIsTaking(true);
        try {
            // low quality = choto upload
            const photo = await cameraRef.current.takePictureAsync({ quality: 0.2, base64: true });
            if (photo?.base64) {
                // web e base64 er shathe prefix already thakte pare
                onChange(photo.base64.startsWith("data:") ? photo.base64 : `data:image/jpeg;base64,${photo.base64}`);
            }
            setCameraOpen(false);
        } catch {
            showAlert("Error", "Could not take the photo. Please try again.");
        } finally {
            setIsTaking(false);
        }
    };

    if (cameraOpen) {
        return (
            <View style={styles.container}>
                <Text style={styles.label}>Profile Photo</Text>
                <CameraView ref={cameraRef} style={styles.camera} facing="front" />
                <View style={styles.row}>
                    <Pressable style={[styles.button, styles.primary]} onPress={takePhoto} disabled={isTaking}>
                        {isTaking ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryText}>Capture</Text>}
                    </Pressable>
                    <Pressable style={[styles.button, styles.secondary]} onPress={() => setCameraOpen(false)}>
                        <Text style={styles.secondaryText}>Cancel</Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Profile Photo</Text>
            <View style={styles.row}>
                {value ? (
                    <Image source={{ uri: value }} style={styles.preview} />
                ) : (
                    <View style={[styles.preview, styles.placeholder]}>
                        <Text style={styles.placeholderText}>No photo</Text>
                    </View>
                )}
                <View style={styles.column}>
                    <Pressable style={[styles.button, styles.primary]} onPress={openCamera}>
                        <Text style={styles.primaryText}>{value ? "Retake Photo" : "Take Photo"}</Text>
                    </Pressable>
                    <Pressable style={[styles.button, styles.secondary]} onPress={pickFromLibrary}>
                        <Text style={styles.secondaryText}>Choose from Library</Text>
                    </Pressable>
                    {blocked && Platform.OS !== "web" && (
                        <Pressable style={[styles.button, styles.secondary]} onPress={() => Linking.openSettings()}>
                            <Text style={styles.secondaryText}>Open Settings</Text>
                        </Pressable>
                    )}
                    {value && (
                        <Pressable style={[styles.button, styles.secondary]} onPress={() => onChange(null)}>
                            <Text style={styles.secondaryText}>Remove</Text>
                        </Pressable>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginBottom: 20 },
    label: { fontSize: 13, fontWeight: "600", color: "#0D1F4E", marginBottom: 8 },
    row: { flexDirection: "row", alignItems: "center", gap: 12 },
    column: { gap: 8 },
    camera: { height: 300, borderRadius: 12, overflow: "hidden", marginBottom: 12 },
    preview: { width: 88, height: 88, borderRadius: 44 },
    placeholder: { backgroundColor: "#E2E8F0", alignItems: "center", justifyContent: "center" },
    placeholderText: { fontSize: 11, color: "#64748B" },
    button: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
    primary: { backgroundColor: "#0D9488" },
    primaryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
    secondary: { backgroundColor: "#F0F4F8" },
    secondaryText: { color: "#0D1F4E", fontWeight: "600", fontSize: 13 },
});
