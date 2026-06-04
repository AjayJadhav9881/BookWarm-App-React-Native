import { View, Text, KeyboardAvoidingView, Platform, ScrollView, TextInput, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native'
import React, { useState } from 'react'
import styles from '../../assets/styles/create.styles';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { useAuthStore } from './../../store/authStore';
import { API_URL } from '../../constants/api';
import { router } from 'expo-router';

const Create = () => {

  const [title , setTitle] = useState("");
  const [caption , setCaption] = useState("");
  const [rating , setRating] = useState(3);
  const [image , setImage] = useState(null);  // store image URI to show on screen
  const [imageBase64 , setImageBase64] = useState(null); // convert to base64 for upload
  const [isLoading , setIsLoading] = useState(false);
  const { token } = useAuthStore();


  const pickImage = async() => {
    try {
      // Request permission if needed
      if(Platform.OS !== "web")
      {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        // console.log(status);
        if(status !== "granted")
        {
          Alert.alert("Permission Denied" , "We need camera roll permissions to upload an image");
          return; 
        }
      }
      // Actually launch picker library
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect : [4, 3],
        quality: 0.7,   // lower the quality for base64 rnge
        base64: true,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);

        // if base64 is provided , use it 
        if(result.assets[0].base64){
          setImageBase64(result.assets[0].base64);
        }else{
          // otherwise , convert it base64
          const base64 = await FileSystem.readAsStringAsync(result.assets[0].uri , {
            encoding : FileSystem.Encoding.Base64,
          });
          setImageBase64(base64);
        }
      }

    } catch (error) {
      console.log("Error picking image:", error);
      Alert.alert("Error","There was a problem selecting your image");
    }
  };

  const handleSubmit = async() => {
    
    if(!title || !caption || !imageBase64 || !rating){
      Alert.alert("Error" , "Please fill in all required fields");
      return;
    }

    console.log('Token : ', token);
    

    try {

      setIsLoading(true);

      // get the file extension from the URI or default to jpeg
      const uriParts = image.split(".");
      const fileType = uriParts[uriParts.length - 1];
      const imageType = fileType ? `image/${fileType.toLowerCase()}` : "image/jpeg";

      // Making url to send like an base64 to db/cloudinary
      const imageDataUrl = `data:${imageType};base64,${imageBase64}`;

      // Api calling
      const response = await fetch(`${API_URL}/books` , {
          method : 'post',
          headers : {
            Authorization : `Bearer ${token}`,
            "Content-Type" : "application/json"
          },
          body : JSON.stringify({
            title,
            caption,
            rating : rating.toString(),
            image : imageDataUrl
          })
      })

    const data = await response.json();

    if(!response.ok) throw new Error(data.message || "Something went wrong");
    
      Alert.alert("Success", "Your book recommendation has been posted");

      setTitle("");
      setRating(3);
      setCaption("");
      setImage(null);
      setImageBase64(null);

      // navigate to home screen
      router.push("/");

    } catch (error) {
      console.log("Error creating post :", error);
      Alert.alert("Error" , error.message || "Something went wrong");
    }finally{
      setIsLoading(false);
    }

  };


  const renderRatingPicker = () =>{

    const stars = [];     // empty array will store stars

    for(let i=1 ; i<=5 ; i++)
    {
      stars.push(
        <TouchableOpacity key={i} onPress={() => setRating(i)} style={styles.starButton}>
              <Ionicons
                  name={i <= rating ? "star" : "star-outline"}
                  size={32}
                  color={i <= rating ? "#f4b400" : COLORS.textSecondary}
              />
        </TouchableOpacity>
      );
    }

    return <View style={styles.ratingContainer}>{stars}</View>

  }
  

  return (
    <KeyboardAvoidingView
        style={{flex : 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
          contentContainerStyle={styles.container}
          style={styles.scrollViewStyle}
      >

        {/* Card  */}
        <View style={styles.card}>

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Add Book Recommendation</Text>
                <Text style={styles.subtitle}>Share your favourite reads with others</Text>
            </View>

            {/* Form container */}
            <View style={styles.form}>

                {/* Book Title */}
                <View style={styles.formGroup}>
                    <Text style={styles.label}>Book Title</Text>
                    <View style={styles.inputContainer}>
                        <Ionicons
                            name='book-outline'
                            size={20}
                            color={COLORS.textSecondary}
                            style={styles.inputIcon}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder='Enter book title'
                            placeholderTextColor={COLORS.placeholderText}
                            value={title}
                            onChangeText={setTitle}
                        />
                    </View>
                </View>

                {/* Ratings */}
                <View style={styles.formGroup}>
                    <Text style={styles.label}>Your Ratings</Text>
                    {renderRatingPicker()}
                </View>

                {/* Image */}
                <View style={styles.formGroup}>
                    <Text style={styles.label}>Book Image</Text>
                    <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                      {
                        image ? (
                          <Image source={{uri : image}} style={styles.previewImage}/>
                        ) : (
                          <View style={styles.placeholderContainer}>
                              <Ionicons name='image-outline' size={48} color={COLORS.textSecondary}/>
                              <Text style={styles.placeholderText}>Tap to select image</Text>
                          </View>
                        )
                      }
                    </TouchableOpacity>
                </View>

                {/* Caption */}
                <View  style={styles.formGroup}>
                    <Text style={styles.label}>Caption</Text>
                    <TextInput
                        style={styles.textArea}
                        placeholder='Write your revies and thoughts about this book...'
                        placeholderTextColor={styles.placeholderText}
                        value={caption}
                        onChangeText={setCaption}
                        multiline
                    />
                </View>

                <TouchableOpacity style={styles.button} onPress={handleSubmit}
                disabled={isLoading}>
                      { 
                          isLoading ? (
                            <ActivityIndicator color={COLORS.white}/>
                          ) : (
                            <>
                                <Ionicons
                                    name='cloud-upload-outline'
                                    size={20}
                                    color={COLORS.white}
                                    style={styles.buttonIcon}
                                />
                                <Text style={styles.buttonText}>Share</Text>
                            </>
                          )
                      }
                </TouchableOpacity>

            </View>

        </View>


      </ScrollView>

    </KeyboardAvoidingView>
  )
}

export default Create
