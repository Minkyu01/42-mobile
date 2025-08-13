// src/features/calculator/components/CalcHeader.tsx
import { colors } from "@/ui/theme";
import React from "react";
import { Platform, View } from "react-native";
import { Appbar } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  title?: string;
  onHistory?: () => void;
  onSettings?: () => void;
  onClear?: () => void;
};

export default function CalcHeader({
  title = "Calculator",
  onHistory,
  onSettings,
  onClear,
}: Props) {
  const insets = useSafeAreaInsets();

  // Android에서 상태바 겹침 방지용 상단 패딩
  const topPad = Platform.OS === "android" ? insets.top : 0;

  return (
    <View
      style={{
        justifyContent: "center",
        alignItems: "stretch",
        // 이렇게 하면 네이티브에서 title 사라짐
        // alignItems: "center",
      }}
    >
      <Appbar.Header
        statusBarHeight={0}
        // appbar에서 중앙 정렬 ->
        mode="center-aligned"
        style={{
          backgroundColor: colors.appbar,
          elevation: 0,
        }}
      >
        <Appbar.Content
          title={title}
          color={colors.textOp}
          titleStyle={{ fontWeight: "600" }}
        />
        {/* <Appbar.Action
          icon="history"
          onPress={onHistory}
          color={colors.textOp}
        /> */}
        {/* <Appbar.Action icon="cog" onPress={onSettings} color={colors.textOp} /> */}
      </Appbar.Header>
    </View>
  );

  //   <View style={{ paddingTop: topPad, backgroundColor: "transparent" }}>
  //     <Appbar.Header statusBarHeight={0}>
  //       {/* 좌측 액션: AC 같은 글로벌 액션 배치 가능 */}
  //       <Appbar.Action
  //         icon="backup-restore"
  //         onPress={onClear}
  //         accessibilityLabel="Clear All"
  //       />
  //       <Appbar.Content title={title} />
  //       <Appbar.Action
  //         icon="history"
  //         onPress={onHistory}
  //         accessibilityLabel="History"
  //       />
  //       <Appbar.Action
  //         icon="cog"
  //         onPress={onSettings}
  //         accessibilityLabel="Settings"
  //       />
  //     </Appbar.Header>
  //   </View>
  // );
}
