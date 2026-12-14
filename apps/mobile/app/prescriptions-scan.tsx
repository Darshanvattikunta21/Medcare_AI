import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Image,
  TextInput,
  ScrollView,
  ActivityIndicator,
  PanResponder,
  Dimensions,
  Animated,
  Easing,
  Alert,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { useRouter } from "expo-router";
import { verifyPrescriptionOcr, getErrorMessage, type PrescriptionVerifyMatchedMedicine } from "@medicare/api-client";

// Safe dynamic import to prevent crash in Expo Go / Simulators
let recognizeText: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const ocrModule = require("expo-mlkit-ocr");
  recognizeText = ocrModule.recognizeText;
} catch {
  console.log("expo-mlkit-ocr native module not found. Using server Tesseract OCR.");
}
import * as Haptics from "../lib/haptics";
import { MobileScreen, Card } from "../components/mobile-ui";
import { useCart } from "../lib/use-cart";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CONTAINER_WIDTH = SCREEN_WIDTH - 32;
const CONTAINER_HEIGHT = 400;

// Premium Color Palette
const C = {
  navy: "#0F172A",
  navyMid: "#1E3A5F",
  cyan: "#06B6D4",
  cyanLight: "#CFFAFE",
  cyanDark: "#0891B2",
  white: "#FFFFFF",
  slate100: "#F1F5F9",
  slate200: "#E2E8F0",
  slate300: "#CBD5E1",
  slate400: "#94A3B8",
  slate500: "#64748B",
  slate700: "#334155",
  slate800: "#1E293B",
  slate900: "#0F172A",
  rose: "#F43F5E",
};

type ScreenState = "permission" | "camera" | "crop" | "ocr" | "results";

export default function PrescriptionsScanScreen() {
  const router = useRouter();
  const { addItemsByIds } = useCart();
  const [permission, requestPermission] = useCameraPermissions();
  const [state, setState] = useState<ScreenState>("camera");
  const cameraRef = useRef<CameraView>(null);

  // Image states
  const [capturedPhoto, setCapturedPhoto] = useState<{ uri: string; width: number; height: number } | null>(null);
  const [croppedImageUri, setCroppedImageUri] = useState<string | null>(null);
  const [recognizedText, setRecognizedText] = useState<string>("");
  const [matchedMedicines, setMatchedMedicines] = useState<PrescriptionVerifyMatchedMedicine[]>([]);
  const [selectedMedIds, setSelectedMedIds] = useState<string[]>([]);
  const [ocrStatusNote, setOcrStatusNote] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartAddedCount, setCartAddedCount] = useState<number | null>(null);
  const [recheckingText, setRecheckingText] = useState(false);

  // Crop dimensions (relative to displayed container size of CONTAINER_WIDTH x CONTAINER_HEIGHT)
  const [cropTop, setCropTop] = useState(40);
  const [cropLeft, setCropLeft] = useState(30);
  const [cropRight, setCropRight] = useState(30);
  const [cropBottom, setCropBottom] = useState(40);

  const startCoords = useRef({ top: 0, left: 0, right: 0, bottom: 0 });

  // Animation values
  const [laserAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (state === "camera" || state === "ocr") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(laserAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(laserAnim, {
            toValue: 0,
            duration: 2000,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      laserAnim.setValue(0);
    }
  }, [state]);

  // Request permissions flow
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      Promise.resolve().then(() => {
        setState("permission");
      });
    }
  }, [permission]);

  if (!permission) {
    return (
      <MobileScreen activePath="/prescriptions-scan" title="OCR Scanner">
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={C.cyan} />
        </View>
      </MobileScreen>
    );
  }

  const handleRequestPermission = async () => {
    const res = await requestPermission();
    if (res.granted) {
      setState("camera");
    }
  };

  // Taking photo
  const takePicture = async () => {
    if (cameraRef.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.9,
          skipProcessing: false,
        });

        if (photo) {
          setCapturedPhoto({
            uri: photo.uri,
            width: photo.width,
            height: photo.height,
          });
          // Reset crop bounds
          setCropTop(50);
          setCropLeft(40);
          setCropRight(40);
          setCropBottom(50);
          setState("crop");
        }
      } catch (err) {
        console.error("Failed to take picture", err);
      }
    }
  };

  // Pan Responders for Custom Cropper Drag Corners
  const createCornerPan = (
    updateCoords: (gs: { dx: number; dy: number }) => void
  ) => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        startCoords.current = { top: cropTop, left: cropLeft, right: cropRight, bottom: cropBottom };
      },
      onPanResponderMove: (_, gs) => {
        updateCoords(gs);
      },
    });
  };

  // eslint-disable-next-line react-hooks/refs
  const topLeftPan = createCornerPan((gs) => {
    const newTop = Math.min(Math.max(10, startCoords.current.top + gs.dy), CONTAINER_HEIGHT - cropBottom - 60);
    const newLeft = Math.min(Math.max(10, startCoords.current.left + gs.dx), CONTAINER_WIDTH - cropRight - 60);
    setCropTop(newTop);
    setCropLeft(newLeft);
  });

  // eslint-disable-next-line react-hooks/refs
  const topRightPan = createCornerPan((gs) => {
    const newTop = Math.min(Math.max(10, startCoords.current.top + gs.dy), CONTAINER_HEIGHT - cropBottom - 60);
    const newRight = Math.min(Math.max(10, startCoords.current.right - gs.dx), CONTAINER_WIDTH - cropLeft - 60);
    setCropTop(newTop);
    setCropRight(newRight);
  });

  // eslint-disable-next-line react-hooks/refs
  const bottomLeftPan = createCornerPan((gs) => {
    const newBottom = Math.min(Math.max(10, startCoords.current.bottom - gs.dy), CONTAINER_HEIGHT - cropTop - 60);
    const newLeft = Math.min(Math.max(10, startCoords.current.left + gs.dx), CONTAINER_WIDTH - cropRight - 60);
    setCropBottom(newBottom);
    setCropLeft(newLeft);
  });

  // eslint-disable-next-line react-hooks/refs
  const bottomRightPan = createCornerPan((gs) => {
    const newBottom = Math.min(Math.max(10, startCoords.current.bottom - gs.dy), CONTAINER_HEIGHT - cropTop - 60);
    const newRight = Math.min(Math.max(10, startCoords.current.right - gs.dx), CONTAINER_WIDTH - cropLeft - 60);
    setCropBottom(newBottom);
    setCropRight(newRight);
  });

  // Processing OCR on cropped photo
  const processImageAndOCR = async () => {
    if (!capturedPhoto) return;
    setState("ocr");
    setMatchedMedicines([]);
    setSelectedMedIds([]);
    setCartAddedCount(null);
    setOcrStatusNote(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // Compute exact image bounds rendered with resizeMode="contain"
      const fitScale = Math.min(
        CONTAINER_WIDTH / Math.max(1, capturedPhoto.width),
        CONTAINER_HEIGHT / Math.max(1, capturedPhoto.height)
      );
      const renderedW = capturedPhoto.width * fitScale;
      const renderedH = capturedPhoto.height * fitScale;
      const offsetX = (CONTAINER_WIDTH - renderedW) / 2;
      const offsetY = (CONTAINER_HEIGHT - renderedH) / 2;

      const selLeft = Math.max(0, cropLeft - offsetX);
      const selTop = Math.max(0, cropTop - offsetY);
      const selRight = Math.min(renderedW, CONTAINER_WIDTH - cropRight - offsetX);
      const selBottom = Math.min(renderedH, CONTAINER_HEIGHT - cropBottom - offsetY);

      const originX = Math.max(0, Math.min(capturedPhoto.width - 10, Math.round(selLeft / fitScale)));
      const originY = Math.max(0, Math.min(capturedPhoto.height - 10, Math.round(selTop / fitScale)));
      const cropW = Math.max(20, Math.min(capturedPhoto.width - originX, Math.round((selRight - selLeft) / fitScale)));
      const cropH = Math.max(20, Math.min(capturedPhoto.height - originY, Math.round((selBottom - selTop) / fitScale)));

      const actions: Array<{ crop: { originX: number; originY: number; width: number; height: number } } | { resize: { width: number } }> = [
        {
          crop: {
            originX,
            originY,
            width: cropW,
            height: cropH,
          },
        },
      ];
      if (cropW > 1400) {
        actions.push({ resize: { width: 1400 } });
      }

      const cropResult = await manipulateAsync(
        capturedPhoto.uri,
        actions,
        { compress: 0.92, format: SaveFormat.JPEG, base64: true }
      );

      setCroppedImageUri(cropResult.uri);

      // Perform local on-device OCR using ML Kit if available, otherwise use backend Tesseract OCR
      let ocrText = "";
      if (recognizeText) {
        const ocrResult = await recognizeText(cropResult.uri);
        if (ocrResult && ocrResult.blocks) {
          ocrText = ocrResult.blocks.map((block: any) => block.text).join("\n");
        }
      }

      if (!ocrText.trim()) {
        if (!cropResult.base64) {
          throw new Error("Could not encode cropped image for OCR.");
        }
        const verifyRes = await verifyPrescriptionOcr({
          fileContentBase64: cropResult.base64,
          fileName: `scan_${Date.now()}.jpg`,
          fileType: "image/jpeg",
        });
        ocrText = verifyRes.extractedText?.trim() ?? "";
        const found = verifyRes.matchedMedicines ?? [];
        setMatchedMedicines(found);
        setSelectedMedIds(found.filter((m) => m.inStock).map((m) => m.id));
        setOcrStatusNote(verifyRes.message ?? null);
      } else if (ocrText.trim()) {
        const verifyRes = await verifyPrescriptionOcr({ text: ocrText.trim() });
        const found = verifyRes.matchedMedicines ?? [];
        setMatchedMedicines(found);
        setSelectedMedIds(found.filter((m) => m.inStock).map((m) => m.id));
        setOcrStatusNote(verifyRes.message ?? null);
      }

      setRecognizedText(ocrText);
      setState("results");
    } catch (err) {
      console.error("OCR / Cropping Error:", err);
      setOcrStatusNote(getErrorMessage(err, "Unable to run OCR on the image. Please check connection or type medicines below."));
      setRecognizedText("");
      setState("results");
    }
  };

  const toggleMedicineSelection = (id: string) => {
    setCartAddedCount(null);
    setSelectedMedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRecheckEditedText = async () => {
    const trimmed = recognizedText.trim();
    if (!trimmed) {
      Alert.alert("Empty Text", "Type medicine names in the box before checking.");
      return;
    }
    setRecheckingText(true);
    setCartAddedCount(null);
    try {
      const verifyRes = await verifyPrescriptionOcr({ text: trimmed });
      const found = verifyRes.matchedMedicines ?? [];
      setMatchedMedicines(found);
      setSelectedMedIds(found.filter((m) => m.inStock).map((m) => m.id));
      setOcrStatusNote(verifyRes.message ?? null);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (err) {
      Alert.alert("Check Failed", getErrorMessage(err, "Unable to verify medicines right now."));
    } finally {
      setRecheckingText(false);
    }
  };

  const handleAddScannedToCart = async () => {
    if (selectedMedIds.length === 0) {
      Alert.alert("No Medicines Selected", "Select at least one detected medicine to add to your cart.");
      return;
    }
    setAddingToCart(true);
    try {
      const { added } = await addItemsByIds(selectedMedIds);
      if (added > 0) {
        setCartAddedCount(added);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Alert.alert("Could Not Add", "None of the selected items could be added. Please try again.");
      }
    } catch (err) {
      Alert.alert("Cart Error", getErrorMessage(err, "Unable to add medicines to cart."));
    } finally {
      setAddingToCart(false);
    }
  };

  const laserTranslateY = laserAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, CONTAINER_HEIGHT],
  });

  return (
    <MobileScreen activePath="/prescriptions-scan" title="Smart Rx Scan" subtitle="Instant on-device prescription OCR">
      
      {state === "permission" && (
        <Card style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>Camera Permission Required</Text>
          <Text style={styles.permissionDesc}>
            Camera access is required to scan and read medical prescriptions.
          </Text>
          <Pressable style={styles.actionBtn} onPress={handleRequestPermission}>
            <Text style={styles.actionBtnText}>Grant Camera Access</Text>
          </Pressable>
        </Card>
      )}

      {state === "camera" && (
        <View style={styles.mainContainer}>
          <Text style={styles.instructionText}>
            Align the prescription inside the viewfinder and capture.
          </Text>
          
          <View style={styles.viewfinderContainer}>
            <CameraView style={styles.cameraView} ref={cameraRef} />
            <View style={styles.viewfinderBorder} pointerEvents="none" />
            
            {/* Laser scanner line effect */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.laserLine,
                { transform: [{ translateY: laserTranslateY }] },
              ]}
            />
          </View>

          <View style={styles.buttonRow}>
            <Pressable
              style={styles.cancelBtn}
              onPress={() => router.back()}
            >
              <Text style={styles.cancelBtnText}>Back</Text>
            </Pressable>
            
            <Pressable style={styles.captureBtn} onPress={takePicture}>
              <View style={styles.captureBtnInner} />
            </Pressable>
          </View>
        </View>
      )}

      {state === "crop" && capturedPhoto && (
        <View style={styles.mainContainer}>
          <Text style={styles.instructionText}>
            Drag the corners to crop out the background and isolate the text.
          </Text>

          <View style={styles.cropperOuter}>
            <Image
              source={{ uri: capturedPhoto.uri }}
              style={styles.cropperImage}
              resizeMode="contain"
            />

            {/* Transparent backdrops */}
            <View style={[styles.cropMask, { top: 0, left: 0, right: 0, height: cropTop }]} />
            <View style={[styles.cropMask, { bottom: 0, left: 0, right: 0, height: cropBottom }]} />
            <View style={[styles.cropMask, { top: cropTop, bottom: cropBottom, left: 0, width: cropLeft }]} />
            <View style={[styles.cropMask, { top: cropTop, bottom: cropBottom, right: 0, width: cropRight }]} />

            {/* Bounding box outline */}
            <View
              style={[
                styles.cropBoundingBox,
                {
                  top: cropTop,
                  left: cropLeft,
                  width: CONTAINER_WIDTH - cropLeft - cropRight,
                  height: CONTAINER_HEIGHT - cropTop - cropBottom,
                },
              ]}
            >
              <View style={styles.cropHelperLinesHorizontal} />
              <View style={styles.cropHelperLinesVertical} />
            </View>

            {/* Drag Handles */}
            <View
              style={[styles.dragHandle, { top: cropTop - 12, left: cropLeft - 12 }]}
              {...topLeftPan.panHandlers}
            >
              <View style={styles.dragHandleInner} />
            </View>

            <View
              style={[styles.dragHandle, { top: cropTop - 12, right: cropRight - 12 }]}
              {...topRightPan.panHandlers}
            >
              <View style={styles.dragHandleInner} />
            </View>

            <View
              style={[styles.dragHandle, { bottom: cropBottom - 12, left: cropLeft - 12 }]}
              {...bottomLeftPan.panHandlers}
            >
              <View style={styles.dragHandleInner} />
            </View>

            <View
              style={[styles.dragHandle, { bottom: cropBottom - 12, right: cropRight - 12 }]}
              {...bottomRightPan.panHandlers}
            >
              <View style={styles.dragHandleInner} />
            </View>
          </View>

          <View style={styles.buttonRow}>
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => setState("camera")}
            >
              <Text style={styles.secondaryBtnText}>Retake</Text>
            </Pressable>
            
            <Pressable style={styles.actionBtn} onPress={processImageAndOCR}>
              <Text style={styles.actionBtnText}>Analyze Crop 🚀</Text>
            </Pressable>
          </View>
        </View>
      )}

      {state === "ocr" && (
        <Card style={styles.processingCard}>
          <ActivityIndicator size="large" color={C.cyan} />
          <Text style={styles.processingTitle}>Scanning Prescription OCR</Text>
          <Text style={styles.processingDesc}>
            Extracting medicine names and dosage details from your cropped image...
          </Text>
          <View style={styles.progressLoaderTrack}>
            <Animated.View
              style={[
                styles.progressLoaderLaser,
                { transform: [{ translateY: laserTranslateY.interpolate({
                  inputRange: [0, CONTAINER_HEIGHT],
                  outputRange: [0, 6],
                }) }] },
              ]}
            />
          </View>
        </Card>
      )}

      {state === "results" && (
        <ScrollView style={styles.resultScroll} contentContainerStyle={styles.resultContent}>
          <Text style={styles.resultHeader}>OCR Extraction Complete</Text>

          {croppedImageUri && (
            <Card style={styles.previewImageCard}>
              <Text style={styles.previewTitle}>Cropped Prescription Isolated Area</Text>
              <Image
                source={{ uri: croppedImageUri }}
                style={styles.croppedPreviewImage}
                resizeMode="contain"
              />
            </Card>
          )}

          {matchedMedicines.length > 0 ? (
            <Card style={styles.editorCard}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={styles.editorTitle}>
                  Detected Medicines ({matchedMedicines.length})
                </Text>
                <Text style={{ fontSize: 12, fontWeight: "700", color: C.cyanDark }}>
                  {selectedMedIds.length} selected
                </Text>
              </View>
              <View style={{ gap: 8 }}>
                {matchedMedicines.map((med) => {
                  const selected = selectedMedIds.includes(med.id);
                  return (
                    <Pressable
                      key={med.id}
                      onPress={() => med.inStock && toggleMedicineSelection(med.id)}
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        backgroundColor: selected ? "#ECFDF5" : C.slate100,
                        paddingHorizontal: 12,
                        paddingVertical: 10,
                        borderRadius: 12,
                        borderWidth: 1.5,
                        borderColor: selected ? "#10B981" : C.slate200,
                        opacity: med.inStock ? 1 : 0.55,
                      }}
                    >
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
                        <View
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 6,
                            backgroundColor: selected ? "#10B981" : C.white,
                            borderWidth: 1.5,
                            borderColor: selected ? "#10B981" : C.slate300,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text style={{ color: C.white, fontSize: 12, fontWeight: "900" }}>
                            {selected ? "✓" : ""}
                          </Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: selected ? "#065F46" : C.slate700, fontWeight: "700", fontSize: 13 }}>
                            {med.name}
                          </Text>
                          {!med.inStock ? (
                            <Text style={{ color: C.rose, fontSize: 11, fontWeight: "600" }}>Out of stock</Text>
                          ) : null}
                        </View>
                      </View>
                      <Text style={{ color: "#059669", fontWeight: "800", fontSize: 13 }}>
                        ₹{med.price}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {cartAddedCount !== null ? (
                <View
                  style={{
                    marginTop: 6,
                    backgroundColor: "#DCFCE7",
                    borderRadius: 12,
                    padding: 12,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderWidth: 1,
                    borderColor: "#86EFAC",
                  }}
                >
                  <Text style={{ color: "#166534", fontWeight: "800", fontSize: 13 }}>
                    ✓ Added {cartAddedCount} item{cartAddedCount === 1 ? "" : "s"} to Cart
                  </Text>
                  <Pressable
                    onPress={() => router.push("/cart")}
                    style={{
                      backgroundColor: "#15803D",
                      paddingHorizontal: 12,
                      paddingVertical: 7,
                      borderRadius: 9,
                    }}
                  >
                    <Text style={{ color: C.white, fontWeight: "800", fontSize: 12 }}>View Cart →</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  onPress={handleAddScannedToCart}
                  disabled={addingToCart || selectedMedIds.length === 0}
                  style={{
                    marginTop: 6,
                    backgroundColor: selectedMedIds.length === 0 ? C.slate300 : "#059669",
                    paddingVertical: 14,
                    borderRadius: 14,
                    alignItems: "center",
                    flexDirection: "row",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  {addingToCart ? (
                    <ActivityIndicator color={C.white} size="small" />
                  ) : (
                    <Text style={{ color: C.white, fontWeight: "800", fontSize: 15 }}>
                      🛒 Add Selected to Cart ({selectedMedIds.length})
                    </Text>
                  )}
                </Pressable>
              )}
            </Card>
          ) : ocrStatusNote ? (
            <Card style={styles.editorCard}>
              <Text style={{ color: "#B45309", fontSize: 13, fontWeight: "600", lineHeight: 19 }}>
                ⚠️ {ocrStatusNote}
              </Text>
            </Card>
          ) : null}

          <Card style={styles.editorCard}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={styles.editorTitle}>Extracted Text (Edit to Correct)</Text>
              <Pressable
                onPress={handleRecheckEditedText}
                disabled={recheckingText}
                style={{
                  backgroundColor: C.cyanLight,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: C.cyanDark, fontSize: 11, fontWeight: "800" }}>
                  {recheckingText ? "Checking..." : "Re-detect Meds"}
                </Text>
              </Pressable>
            </View>
            <TextInput
              style={styles.editorInput}
              multiline
              value={recognizedText}
              onChangeText={setRecognizedText}
              placeholder="No readable text detected. Type or correct medicine names here (e.g. Dolo 650, Azithromycin 500)..."
              placeholderTextColor={C.slate400}
            />
          </Card>

          <View style={styles.buttonRow}>
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => setState("camera")}
            >
              <Text style={styles.secondaryBtnText}>Scan Again</Text>
            </Pressable>
            
            <Pressable
              style={styles.actionBtn}
              onPress={() => {
                if (!recognizedText.trim() && matchedMedicines.length === 0) {
                  Alert.alert("No Text Entered", "Please type the medicine names or scan again with clearer focus.");
                  return;
                }
                const textToUse =
                  recognizedText.trim() || matchedMedicines.map((m) => m.name).join("\n");
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                router.replace({
                  pathname: "/prescriptions-upload",
                  params: { extractedText: textToUse }
                });
              }}
            >
              <Text style={styles.actionBtnText}>Use Details</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}
    </MobileScreen>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    height: 300,
    justifyContent: "center",
    alignItems: "center",
  },
  mainContainer: {
    gap: 16,
  },
  permissionCard: {
    backgroundColor: C.navy,
    padding: 24,
    borderRadius: 24,
    alignItems: "center",
    gap: 16,
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.25)",
  },
  permissionTitle: {
    color: C.white,
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
  },
  permissionDesc: {
    color: C.slate300,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  instructionText: {
    color: C.slate400,
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    marginHorizontal: 12,
  },
  viewfinderContainer: {
    width: CONTAINER_WIDTH,
    height: CONTAINER_HEIGHT,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "rgba(6,182,212,0.3)",
    backgroundColor: "#000",
  },
  cameraView: {
    flex: 1,
    position: "relative",
  },
  viewfinderBorder: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    borderWidth: 24,
    borderColor: "rgba(15,23,42,0.35)",
  },
  laserLine: {
    position: "absolute",
    left: 20,
    right: 20,
    height: 3,
    backgroundColor: C.cyan,
    shadowColor: C.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
  },
  captureBtn: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 4,
    borderColor: C.cyan,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  captureBtnInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: C.white,
  },
  cancelBtn: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: C.slate800,
  },
  cancelBtnText: {
    color: C.slate300,
    fontWeight: "700",
    fontSize: 14,
  },
  cropperOuter: {
    width: CONTAINER_WIDTH,
    height: CONTAINER_HEIGHT,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: C.navy,
    position: "relative",
  },
  cropperImage: {
    width: "100%",
    height: "100%",
  },
  cropMask: {
    position: "absolute",
    backgroundColor: "rgba(15,23,42,0.68)",
  },
  cropBoundingBox: {
    position: "absolute",
    borderWidth: 2,
    borderColor: C.cyan,
    borderStyle: "dashed",
  },
  cropHelperLinesHorizontal: {
    position: "absolute",
    top: "33.3%",
    bottom: "33.3%",
    left: 0,
    right: 0,
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: "rgba(6,182,212,0.3)",
  },
  cropHelperLinesVertical: {
    position: "absolute",
    left: "33.3%",
    right: "33.3%",
    top: 0,
    bottom: 0,
    borderLeftWidth: 0.5,
    borderRightWidth: 0.5,
    borderColor: "rgba(6,182,212,0.3)",
  },
  dragHandle: {
    position: "absolute",
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  dragHandleInner: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.cyan,
    borderWidth: 2.5,
    borderColor: C.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 4,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: C.navy,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: C.cyan,
  },
  actionBtnText: {
    color: C.cyan,
    fontWeight: "800",
    fontSize: 14,
  },
  secondaryBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: C.slate800,
  },
  secondaryBtnText: {
    color: C.slate300,
    fontWeight: "700",
    fontSize: 14,
  },
  processingCard: {
    backgroundColor: C.navy,
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    gap: 16,
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.25)",
  },
  processingTitle: {
    color: C.white,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  processingDesc: {
    color: C.slate400,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
  progressLoaderTrack: {
    width: 140,
    height: 6,
    backgroundColor: C.slate800,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressLoaderLaser: {
    width: "40%",
    height: "100%",
    backgroundColor: C.cyan,
    borderRadius: 3,
  },
  resultScroll: {
    flex: 1,
  },
  resultContent: {
    gap: 16,
    paddingBottom: 24,
  },
  resultHeader: {
    fontSize: 18,
    fontWeight: "900",
    color: C.slate900,
    letterSpacing: -0.3,
  },
  previewImageCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 12,
    gap: 10,
  },
  previewTitle: {
    color: C.slate500,
    fontSize: 12,
    fontWeight: "700",
  },
  croppedPreviewImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    backgroundColor: C.slate100,
  },
  editorCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },
  editorTitle: {
    color: C.slate800,
    fontSize: 13,
    fontWeight: "700",
  },
  editorInput: {
    borderWidth: 1.5,
    borderColor: C.slate200,
    borderRadius: 14,
    padding: 12,
    fontSize: 14,
    color: C.slate900,
    backgroundColor: C.slate100,
    minHeight: 150,
    textAlignVertical: "top",
  },
});
