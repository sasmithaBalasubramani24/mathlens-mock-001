import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  SafeAreaView,
  TouchableOpacity,
  Linking,
  StyleSheet,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Header, Card, Button, Loading } from '../components';
import {
  colors,
  spacing,
  typography,
  radius,
  shadows,
  commonStyles,
} from '../theme/theme';

/**
 * ScanProblemScreen: Captures handwritten or printed maths questions
 * using Expo Camera or Image Picker, with full permission handling.
 */
export default function ScanProblemScreen({ navigation, onImageCaptured }) {
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState('back');
  const [flash, setFlash] = useState('off');
  const [capturedUri, setCapturedUri] = useState(null);
  const [capturing, setCapturing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleBack = () => {
    if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  const handleCapture = async () => {
    if (!cameraRef.current || capturing) return;

    setErrorMessage('');
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
      });
      if (photo?.uri) {
        if (onImageCaptured) {
          onImageCaptured(photo.uri);
        } else if (navigation?.navigate) {
          navigation.navigate('ImagePreview', { imageUri: photo.uri });
        } else {
          setCapturedUri(photo.uri);
        }
      }
    } catch {
      setErrorMessage('Could not capture photo. Please try again.');
    } finally {
      setCapturing(false);
    }
  };

  const handlePickImage = async () => {
    setErrorMessage('');
    const mediaPermission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!mediaPermission.granted) {
      setErrorMessage(
        'Gallery permission is required to choose a math problem photo.'
      );
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.85,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        const uri = result.assets[0].uri;
        if (onImageCaptured) {
          onImageCaptured(uri);
        } else if (navigation?.navigate) {
          navigation.navigate('ImagePreview', { imageUri: uri });
        } else {
          setCapturedUri(uri);
        }
      }
    } catch {
      setErrorMessage('Could not open photo library. Please try again.');
    }
  };

  const handleUsePhoto = () => {
    if (!capturedUri) return;
    if (onImageCaptured) {
      onImageCaptured(capturedUri);
    } else if (navigation?.navigate) {
      navigation.navigate('Dashboard', { scannedImageUri: capturedUri });
    }
  };

  // Preview state after capturing or picking an image
  if (capturedUri) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header
          title="Review Question"
          subtitle="Make sure the math problem is clear and readable"
          badge="Preview"
          onBackPress={() => setCapturedUri(null)}
        />

        <View style={styles.previewContainer}>
          <Card variant="elevated" style={styles.previewCard}>
            <Image
              source={{ uri: capturedUri }}
              style={styles.previewImage}
              resizeMode="contain"
            />
          </Card>

          <View style={styles.previewActions}>
            <Button
              title="Retake"
              variant="outline"
              size="lg"
              pill
              onPress={() => setCapturedUri(null)}
              style={styles.actionHalf}
            />
            <Button
              title="Solve Step-by-Step"
              variant="primary"
              size="lg"
              pill
              onPress={handleUsePhoto}
              style={styles.actionHalf}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Loading camera permission status
  if (!permission) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header
          title="Scan Problem"
          badge="Camera"
          onBackPress={handleBack}
        />
        <Loading fullScreen message="Checking camera permissions..." />
      </SafeAreaView>
    );
  }

  // Camera permission not yet granted
  if (!permission.granted) {
    const canAskAgain = permission.canAskAgain !== false;

    return (
      <SafeAreaView style={styles.safeArea}>
        <Header
          title="Scan Problem"
          subtitle="Capture handwritten or printed maths"
          badge="Camera"
          onBackPress={handleBack}
        />

        <View style={styles.permissionContainer}>
          <Card variant="elevated" style={styles.permissionCard}>
            <View style={styles.permissionIcon}>
              <Text style={styles.permissionEmoji}>📷</Text>
            </View>
            <Text style={[typography.h3, styles.permissionTitle]}>
              Camera Access Needed
            </Text>
            <Text style={[typography.bodySmall, styles.permissionBody]}>
              MathLens uses your camera to scan handwritten or printed math
              questions and walk you through each step.
            </Text>

            {errorMessage ? (
              <Text style={[typography.caption, styles.errorText]}>
                {errorMessage}
              </Text>
            ) : null}

            {canAskAgain ? (
              <Button
                title="Allow Camera Access"
                variant="primary"
                size="lg"
                pill
                fullWidth
                onPress={requestPermission}
                style={styles.permissionBtn}
              />
            ) : (
              <Button
                title="Open Device Settings"
                variant="primary"
                size="lg"
                pill
                fullWidth
                onPress={() => Linking.openSettings()}
                style={styles.permissionBtn}
              />
            )}

            <Button
              title="Pick Photo from Gallery"
              variant="soft"
              size="md"
              pill
              fullWidth
              onPress={handlePickImage}
            />
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  // Active camera viewfinder
  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Scan Problem"
        subtitle="Align handwritten or printed math inside the frame"
        badge="Camera"
        onBackPress={handleBack}
        rightAction={
          <TouchableOpacity
            onPress={() =>
              setFlash((prev) => (prev === 'off' ? 'on' : 'off'))
            }
            style={styles.flashButton}
            activeOpacity={0.75}
          >
            <Text style={styles.flashText}>
              {flash === 'on' ? '⚡ On' : '⚡ Off'}
            </Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.cameraWrapper}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
          flash={flash}
        >
          <View style={styles.overlay}>
            <View style={styles.scanFrame}>
              <Text style={styles.frameHint}>
                Place math question here
              </Text>
            </View>
          </View>
        </CameraView>
      </View>

      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Text style={[typography.caption, styles.errorText]}>
            {errorMessage}
          </Text>
        </View>
      ) : null}

      <View style={[commonStyles.rowBetween, styles.controlsBar]}>
        <Button
          title="Gallery"
          variant="soft"
          size="md"
          pill
          onPress={handlePickImage}
        />

        <TouchableOpacity
          onPress={handleCapture}
          disabled={capturing}
          activeOpacity={0.8}
          style={[styles.shutterOuter, capturing && styles.shutterDisabled]}
          accessibilityRole="button"
          accessibilityLabel="Capture math question"
        >
          <View style={styles.shutterInner} />
        </TouchableOpacity>

        <Button
          title="Flip"
          variant="outline"
          size="md"
          pill
          onPress={() =>
            setFacing((prev) => (prev === 'back' ? 'front' : 'back'))
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  cameraWrapper: {
    flex: 1,
    margin: spacing.md,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    ...shadows.md,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(15, 23, 42, 0.18)',
  },
  scanFrame: {
    width: '100%',
    height: 200,
    borderRadius: radius.lg,
    borderWidth: 2.5,
    borderColor: colors.accent,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  frameHint: {
    color: colors.textInverse,
    fontSize: 13,
    fontWeight: '700',
    backgroundColor: 'rgba(30, 41, 59, 0.72)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  controlsBar: {
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  shutterOuter: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    borderWidth: 4,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    ...shadows.primaryGlow,
  },
  shutterInner: {
    width: 54,
    height: 54,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  shutterDisabled: {
    opacity: 0.5,
  },
  flashButton: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  flashText: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.screenPadding,
  },
  permissionCard: {
    alignItems: 'center',
  },
  permissionIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  permissionEmoji: {
    fontSize: 32,
  },
  permissionTitle: {
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  permissionBody: {
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  permissionBtn: {
    marginBottom: spacing.sm + 2,
  },
  previewContainer: {
    flex: 1,
    padding: spacing.screenPadding,
    justifyContent: 'space-between',
  },
  previewCard: {
    flex: 1,
    marginBottom: spacing.lg,
    padding: spacing.sm,
  },
  previewImage: {
    flex: 1,
    width: '100%',
    borderRadius: radius.md,
  },
  previewActions: {
    flexDirection: 'row',
    gap: spacing.itemGap,
  },
  actionHalf: {
    flex: 1,
  },
  errorBanner: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xs,
    alignItems: 'center',
  },
  errorText: {
    color: colors.error,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
});
