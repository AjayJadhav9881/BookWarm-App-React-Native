import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './../constants/api';

export const useAuthStore = create((set) => ({
    user : null,
    token : null,
    isLoading : false,

    register : async(email,username,password) => {
                                    // For when we run on real device  https://react-native-bookworm-e6x3.onrender.com
        set({isLoading : true})
        try {
            const response = await fetch(`${API_URL}/auth/register` , {
                method : "POST",
                headers : {
                    "Content-Type" : "application/json",
                },
                body : JSON.stringify({
                    email,
                    username,
                    password
                }),
            })

            const data = await response.json();

            if(!response.ok) throw new Error(data.message || "Something went wrong");

            // now we store the token and data which will return from the register api
            // store in AsyncStorage
            await AsyncStorage.setItem("user" , JSON.stringify(data.user));
            await AsyncStorage.setItem("token" , data.token);

            // Now we set that data to our global states 
            set({ user:data.user, token:data.token , isLoading:false });

            // console.log(JSON.stringify(data.user));
            // console.log(data.token);

            return( {success : true} );

        } catch (error) {   
            set({ isLoading : false })
            return { success : false , error : error.message }
        }
    },

    checkAuth : async() => {
        try {
            const token = await AsyncStorage.getItem("token");
            const userJson = await AsyncStorage.getItem("user");        // it will be as a json 

            const user = userJson ? JSON.parse(userJson) : null;

            set({ token , user });
        } catch (error) {
            console.log('Auth check failed', error);
        }
    },

    login : async(email , password) =>{
        
        set({ isLoading : true });
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method : 'POST',
                headers : {
                    "Content-Type" : "application/json",
                },
                body : JSON.stringify({
                    email,
                    password
                })
            })

            const data = await response.json();

            if(!response.ok) throw new Error(data.message || "Something went wrong");

            AsyncStorage.setItem("user" , JSON.stringify(data.user));
            AsyncStorage.setItem("token" , data.token);

            set({ token : data.token , user : data.user , isLoading : false });

            return { success : true }

        } catch (error) {
            set({isLoading : false});
            return { success : false , error : error.message }
        }

    },

    logout : async() => {
        try {
            AsyncStorage.removeItem("token");
            AsyncStorage.removeItem("user");

            set({ user : null , token : null });
        } catch (error) {
            console.log('Failed to logout', error)
        }
    }
}))