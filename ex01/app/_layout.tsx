import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function RootLayout() {
  const [toggle, setToggle] = useState(true);

  const handlePress = () => {
    setToggle((prev) => !prev);
  };

  return (
    <View style={styles.container}>
      <View style={styles.textBox}>
        <Text style={styles.text}>
          {toggle ? "A simple text" : "Hello world"}
        </Text>
      </View>

      <Pressable style={styles.button} onPress={handlePress}>
        <Text style={styles.buttonText}>Click me</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  textBox: {
    backgroundColor: "#6b6b00",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  text: {
    color: "#fff",
    fontSize: 18,
  },
  button: {
    backgroundColor: "#eee",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: "#999",
  },
  buttonText: {
    fontSize: 14,
    color: "#333",
  },
});
