import React, { useState, useRef } from "react";
import { View, Text, Button, Image, TouchableOpacity, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Video } from "expo-av";
import { v4 as uuidv4 } from "uuid";

export default function VideoEditorScreen() {
  const [video, setVideo] = useState(null);
  const [overlays, setOverlays] = useState([]);
  const videoRef = useRef(null);

  const pickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: false,
    });

    if (!result.canceled) {
      setVideo(result.assets[0].uri);
    }
  };

  const addTextOverlay = () => {
    setOverlays([
      ...overlays,
      {
        id: uuidv4(),
        type: "text",
        content: "Sample Text",
        x: 50,
        y: 50,
        start: 0,
        end: 5,
      },
    ]);
  };

  const submitToBackend = async () => {
    if (!video) return alert("Upload a video first");

    const formData = new FormData();
    formData.append("video", {
      uri: video,
      name: "video.mp4",
      type: "video/mp4",
    });

    formData.append("metadata", JSON.stringify(overlays));

    const res = await fetch("http://10.0.2.2:8000/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    alert("Uploaded! Job ID: " + data.job_id);
  };

  return (
    <View style={styles.container}>
      <Button title="Pick Video" onPress={pickVideo} />

      {video && (
        <Video
          ref={videoRef}
          source={{ uri: video }}
          rate={1.0}
          volume={1.0}
          resizeMode="cover"
          shouldPlay
          style={styles.video}
        />
      )}

      <Button title="Add Text Overlay" onPress={addTextOverlay} />
      <Button title="Submit" onPress={submitToBackend} />

      {overlays.map((o) => (
        <Text key={o.id} style={{ position: "absolute", top: o.y, left: o.x, color: "red" }}>
          {o.content}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  video: { width: 300, height: 300, marginTop: 20 },
});
