import { View, Text, TouchableOpacity } from 'react-native'
import React from 'react'
import styles from '../../assets/styles/home.styles';
import { useAuthStore } from '../../store/authStore';

const index = () => {

  const { logout } = useAuthStore();

  return (
    <View>
      <TouchableOpacity onPress={logout}>
          <Text>Logout</Text>
      </TouchableOpacity>
    </View>
  )
}

export default index