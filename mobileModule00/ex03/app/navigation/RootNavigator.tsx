// src/app/navigation/RootNavigator.tsx
import CalculatorScreen from "@/screens/CalculatorScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack"; // ✅ 변경 포인트
import React from "react";

export type RootStackParamList = {
  Calculator: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, // Paper Appbar/커스텀 헤더를 스크린 내부에서 렌더
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="Calculator" component={CalculatorScreen} />
    </Stack.Navigator>
  );
}
