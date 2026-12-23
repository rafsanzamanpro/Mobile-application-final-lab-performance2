// app/scan-id.tsx
import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { setScannedId } from "../services/scan-result";

export default function ScanIdScreen() {
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const accepted = useRef(false); // ekbar accept hole porer scan ignore

  const handleScan = ({ data }: { data: string }) => {
    const id = data.trim();
    if (accepted.current || !/^\d{2}-\d{5}-\d$/.test(id)) return; // NN-NNNNN-N chara baki ignore
    accepted.current = true;
    setScannedId(id);
    router.back();
  };

  if (!permission) return <View style={styles.center} />;

  if (!permission.granted) {
    const openSettings = !permission.canAskAgain && Platform.OS !== "web";
    return (
      <View style={styles.center}>
        <Text style={styles.message}>
          Camera access is needed to scan your student ID.
        </Text>
        <Pressable
          style={styles.button}
          onPress={() =>
            openSettings ? Linking.openSettings() : requestPermission()
          }
        >
          <Text style={styles.buttonText}>
            {openSettings ? "Open Settings" : "Allow Camera"}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <CameraView
      style={styles.camera}
      facing="back"
      barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
      onBarcodeScanned={handleScan}
    />
  );
}

const styles = StyleSheet.create({
  camera: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#FFFFFF",
  },
  message: {
    fontSize: 14,
    color: "#0D1F4E",
    textAlign: "center",
    marginBottom: 16,
  },
  button: {
    backgroundColor: "#0D9488",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
});
