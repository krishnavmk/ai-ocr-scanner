import * as ImageManipulator from "expo-image-manipulator";

export const compressImage = async (uri: string): Promise<{ uri: string, base64: string }> => {
  try {
    const manipResult = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1024 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );
    return { uri: manipResult.uri, base64: manipResult.base64 || "" };
  } catch (error) {
    console.error("Error compressing image:", error);
    throw new Error("Failed to compress image");
  }
};
