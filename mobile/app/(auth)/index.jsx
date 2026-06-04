import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import styles from "../../assets/styles/login.styles";
import React, { useEffect, useState } from "react";
import COLORS from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { Link } from 'expo-router';
import { useAuthStore } from "../../store/authStore";

const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login , isloading} = useAuthStore();

  const handleLogin = async() => {

    const result = await login(email , password);

    if(!result.success) Alert.alert("Error" , result.error);
  };

  return (
    <KeyboardAvoidingView
        style={{flex : 1}}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
        <View style={styles.container}>
          {/* Illustration */}
          <View style={styles.topIllustration}>
            <Image
              source={require("../../assets/images/i.png")}
              style={styles.illustrationImage}
              resizeMode="contain"
            />
          </View>

          {/* Card */}
          <View style={styles.card}>
            <View style={styles.formContainer}>
              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <View style={styles.inputContainer}>
                  <Ionicons
                    name="mail-outline"
                    size={28}
                    color={COLORS.primary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your email"
                    placeholderTextColor={COLORS.placeholderText}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputContainer}>
                  <Ionicons
                    name="lock-open-outline"
                    size={20}
                    color={COLORS.primary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your password"
                    placeholderTextColor={styles.placeholderTextColor}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                  />

                  {/* Eye button */}
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                  >
                    <Ionicons
                      name={showPassword ? "eye-outline" : "eye-off-outline"}
                      size={20}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Login button */}
              <TouchableOpacity
                style={styles.button}
                onPress={handleLogin}
                disabled={isloading} // if isLoading is true then button is diabled
              >
                {isloading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Login</Text>
                )}
              </TouchableOpacity>

              {/* Footer */}
              <View style={styles.footer}>
                  <Text style={styles.footerText}>Don't have an account?</Text>
                  <Link href='/signup'asChild>
                      <TouchableOpacity>
                            <Text style={styles.link}>Sign Up</Text>
                      </TouchableOpacity>
                  </Link>
              </View>
            </View>
          </View>
        </View>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
