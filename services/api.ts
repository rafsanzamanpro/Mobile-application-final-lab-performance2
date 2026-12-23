// services/api.ts
import axios from "axios";
import Constants from "expo-constants";

// Phone e Expo Go chalale Mac er IP Expo theke auto neoa hoy (same Wi-Fi lagbe).
// Web browser e hostUri = localhost, tai shekhaneo kaj kore.
const host = Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
const BASE_URL = `http://${host}:3000`;

export const api = axios.create({
    baseURL: BASE_URL,
    timeout: 8000, // fail after 8 seconds
    headers: {
        "Content-Type": "application/json",
    },
});
