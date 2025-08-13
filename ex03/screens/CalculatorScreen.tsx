import CalcHeader from "@/features/calculator/components/AppBar";
import React from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Keypad from "../features/calculator/components/Keypad";
import useCalculator from "../features/calculator/hooks/useCalculator";
import { colors } from "../ui/theme";

export default function CalculatorScreen() {
  const { display, expr, onKey } = useCalculator();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  return (
    <SafeAreaView style={styles.root}>
      <CalcHeader onClear={() => onKey("AC")} />

      <View
        style={[styles.displayWrap, isLandscape && styles.displayWrapLandscape]}
      >
        <Text
          style={[
            styles.expr,
            { fontSize: isLandscape ? Math.max(18, width * 0.035) : 24 },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {expr}
        </Text>
        <Text
          style={[
            styles.display,
            { fontSize: isLandscape ? Math.max(36, width * 0.06) : 72 },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {display}
        </Text>
      </View>

      <Keypad isLandscape={isLandscape} onPress={onKey} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.display },
  displayWrap: {
    flex: 2,
    backgroundColor: colors.display,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "flex-end",
    justifyContent: "flex-end",
  },
  displayWrapLandscape: { flex: 1.2 },
  expr: {
    color: colors.textDim,
    opacity: 0.95,
    marginBottom: 6,
    textAlign: "right",
  },
  display: { color: "#E3ECEF", fontWeight: "200" },
});
