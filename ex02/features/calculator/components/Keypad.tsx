// src/features/calculator/components/Keypad.tsx
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../../../ui/theme";

type Props = {
  isLandscape: boolean; // ✅ 가로/세로에 따라 레이아웃/셀높이 조정
  onPress: (key: string) => void;
};

// 사진 레이아웃 기준: 5열 고정, '=' 는 마지막 줄 4번째 칸
const PORTRAIT: (string | null)[][] = [
  ["7", "8", "9", "C", "AC"],
  ["4", "5", "6", "+", "-"],
  ["1", "2", "3", "×", "/"],
  ["0", ".", "00", "=", null],
];

// 가로 모드도 동일한 구성(행 수만 4줄로 압축되어 넓게 보임)
const LANDSCAPE: (string | null)[][] = [
  ["7", "8", "9", "C", "AC"],
  ["4", "5", "6", "+", "-"],
  ["1", "2", "3", "×", "/"],
  ["0", ".", "00", "=", null],
];

const isOperator = (k: string) => ["+", "-", "×", "/", "="].includes(k);
const isDanger = (k: string) => k === "C" || k === "AC";

export default function Keypad({ isLandscape, onPress }: Props) {
  const rows = isLandscape ? LANDSCAPE : PORTRAIT;
  const cellHeight = isLandscape ? 48 : 56;

  return (
    <View style={styles.wrap}>
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((k, c) => {
            if (!k) {
              return (
                <View
                  key={`${r}-${c}`}
                  style={[styles.cell, styles.border, { height: cellHeight }]}
                />
              );
            }
            const op = isOperator(k);
            const danger = isDanger(k);
            return (
              <Pressable
                key={`${r}-${c}`}
                onPress={() => onPress(k)}
                style={({ pressed }) => [
                  styles.cell,
                  styles.border,
                  { height: cellHeight },
                  pressed && { backgroundColor: colors.keyBgPressed },
                ]}
                android_ripple={{ color: colors.keyBgPressed }}
              >
                <Text
                  style={[
                    styles.label,
                    op && styles.opLabel,
                    danger && styles.dangerLabel,
                  ]}
                >
                  {k}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
  },
  row: {
    flexDirection: "row",
  },
  cell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.keyBg,
  },
  border: {
    borderRightWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
  },
  label: {
    fontSize: 18,
    color: colors.textPrimary, // 숫자/일반 키
  },
  opLabel: {
    color: colors.textOp, // 연산자 강조
    fontWeight: "600",
  },
  dangerLabel: {
    color: colors.danger, // C / AC
    fontWeight: "700",
  },
});
