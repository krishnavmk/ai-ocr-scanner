import {
  useCssElement,
  useNativeVariable as useFunctionalVariable,
} from "react-native-css";

import { Link as RouterLink } from "expo-router";
import React, { JSX } from "react";
import {
  Pressable as RNPressable,
  ScrollView as RNScrollView,
  Text as RNText,
  TextInput as RNTextInput,
  TouchableHighlight as RNTouchableHighlight,
  View as RNView,
  StyleSheet,
} from "react-native";
import Animated from "react-native-reanimated";

// CSS-enabled Link
export const Link = (
  props: React.ComponentProps<typeof RouterLink> & { className?: string }
): JSX.Element => {
  return (useCssElement as any)(RouterLink as any, props as any, { className: "style" }) as any;
};

Link.Trigger = RouterLink.Trigger;
Link.Menu = RouterLink.Menu;
Link.MenuAction = RouterLink.MenuAction;
Link.Preview = RouterLink.Preview;

// CSS Variable hook
export const useCSSVariable =
  process.env.EXPO_OS !== "web"
    ? useFunctionalVariable
    : (variable: string) => `var(${variable})`;

// View
export type ViewProps = React.ComponentProps<typeof RNView> & {
  className?: string;
};

export const View = (props: ViewProps): JSX.Element => {
  return (useCssElement as any)(RNView as any, props as any, { className: "style" }) as any;
};
View.displayName = "CSS(View)";

// Text
export const Text = (
  props: React.ComponentProps<typeof RNText> & { className?: string }
): JSX.Element => {
  return (useCssElement as any)(RNText as any, props as any, { className: "style" }) as any;
};
Text.displayName = "CSS(Text)";

// ScrollView
export const ScrollView = (
  props: React.ComponentProps<typeof RNScrollView> & {
    className?: string;
    contentContainerClassName?: string;
  }
): JSX.Element => {
  return (useCssElement as any)(RNScrollView as any, props as any, {
    className: "style",
    contentContainerClassName: "contentContainerStyle",
  }) as any;
};
ScrollView.displayName = "CSS(ScrollView)";

// Pressable
export const Pressable = (
  props: React.ComponentProps<typeof RNPressable> & { className?: string }
): JSX.Element => {
  return (useCssElement as any)(RNPressable as any, props as any, { className: "style" }) as any;
};
Pressable.displayName = "CSS(Pressable)";

// TextInput
export const TextInput = (
  props: React.ComponentProps<typeof RNTextInput> & { className?: string }
): JSX.Element => {
  return (useCssElement as any)(RNTextInput as any, props as any, { className: "style" }) as any;
};
TextInput.displayName = "CSS(TextInput)";

// AnimatedScrollView
import { ScrollViewProps } from "react-native";

export const AnimatedScrollView = (
  props: import("react-native-reanimated").AnimatedProps<ScrollViewProps> & {
    className?: string;
    contentClassName?: string;
    contentContainerClassName?: string;
  }
): JSX.Element => {
  return (useCssElement as any)(Animated.ScrollView as any, props as any, {
    className: "style",
    contentClassName: "contentContainerStyle",
    contentContainerClassName: "contentContainerStyle",
  }) as any;
};

// TouchableHighlight with underlayColor extraction
function XXTouchableHighlight(
  props: React.ComponentProps<typeof RNTouchableHighlight>
) {
  const { underlayColor, ...style } = (StyleSheet.flatten(props.style) || {}) as any;
  return (
    <RNTouchableHighlight
      underlayColor={underlayColor as any}
      {...props}
      style={style}
    />
  );
}

export const TouchableHighlight = (
  props: React.ComponentProps<typeof RNTouchableHighlight> & { className?: string }
): JSX.Element => {
  return (useCssElement as any)(XXTouchableHighlight as any, props as any, { className: "style" }) as any;
};
TouchableHighlight.displayName = "CSS(TouchableHighlight)";

export * from "./image";
