import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import styles from '../../assets/styles/signup.styles'
import { Ionicons } from '@expo/vector-icons'
import COLORS from '../../constants/colors'
import { router } from 'expo-router';
import { useAuthStore } from './../../store/authStore';

const SignupScreen = () => {

  const [username , setUsername] = useState('');
  const [email , setEmail] = useState('');
  const [password , setPassword] = useState('');
  const [showPassword , setShowPassword] = useState(false);
  const{ user , isLoading , register , token} =  useAuthStore();

//   useEffect(() => {
//   if (user && token) {
//     console.log("Updated user:", user);
//     console.log("Updated token:", token);
//   }
// }, [user, token]);

  const handleSignup = async() => {
    const result = await register(email,username,password);

    if(!result.success) Alert.alert("error" , result.error); 

    setEmail("");
    setPassword("");
    setUsername("");

    router.push('/');
  };

  return (
    <KeyboardAvoidingView
        style={{flex : 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >

        <View style={styles.container}>
            <View style={styles.card}>
                {/* Headers */}
                <View style={styles.header}>
                      <Text style={styles.title}>BookWorm</Text>
                      <Text style={styles.subtitle}>Share your favourite reads</Text>
                </View>
                
                {/* Form start */}
                <View style={styles.formContainer}>
                    {/* Username */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Username</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons
                                name='person-outline'
                                size={20}
                                color={COLORS.primary}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder='Ajay jadhav'
                                placeholderTextColor={COLORS.placeholderText}
                                value={username}
                                onChangeText={setUsername}
                                autoCapitalize='none'
                            />
                        </View>
                    </View>

                    {/* email */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Email</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons
                                name='mail-outline'
                                size={20}
                                color={COLORS.primary}
                                style={styles.inputIcon}
                            />

                            <TextInput
                                style={styles.input}
                                placeholder='ajay1234@gmail.com'
                                placeholderTextColor={COLORS.placeholderText}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType='email-address'
                                autoCapitalize='none'
                            />
                        </View>
                    </View>

                    {/* Password */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Password</Text>
                        <View style={styles.inputContainer}>
                            <Ionicons
                                name='lock-open-outline'
                                style={styles.inputIcon}
                                color={COLORS.primary}
                                size={20}
                            />

                            <TextInput
                                style={styles.input}
                                placeholder='Pass@1234'
                                placeholderTextColor={COLORS.placeholderText}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                            />

                            <Ionicons
                                style={styles.eyeIcon}
                                name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                                color={COLORS.primary}
                                size={20}
                                onPress={() => setShowPassword(!showPassword)}
                            />
                        </View>
                    </View>
                    
                    {/* Signup button */}
                    <TouchableOpacity
                        onPress={handleSignup}
                        style={styles.button}
                        disabled={isLoading}
                    >
                      { isLoading ? (
                            <ActivityIndicator color={COLORS.white}></ActivityIndicator>
                          ) : (
                            <Text style={styles.buttonText}>Signup</Text>
                          )

                      }
                    </TouchableOpacity>

                    {/* footer */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already have an account</Text>
                        <TouchableOpacity
                            onPress={() => router.back()}
                        >
                            <Text style={styles.link}>Login</Text>
                        </TouchableOpacity>     
                    </View>

                </View>

            </View>
        </View>

    </KeyboardAvoidingView>
  )
}

export default SignupScreen
