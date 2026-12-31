import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Header, Card, Button, Loading, Icon } from '../components';
import { extractMathText } from '../services/ocrservice';
import {
  colors,
  spacing,
  typography,
  radius,
  commonStyles,
} from '../theme/theme';

/**
 * ImagePreviewScreen: Displays the captured/selected math image with
 * Retake, Gallery, and Recognise buttons, plus loading and error handling.
 */
export default function ImagePreviewScreen({
  navigation,
  route,
  imageUri: propImageUri,
  onRetake,
  onRecognise,
}) {
  const initialUri = propImageUri || route?.params?.imageUri || null;
  const [imageUri, setImageUri] = useState(initialUri);
  const [loading, setLoading] = useState(false);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState('');

  const handleRetake = () => {
    if (loading || picking) return;
    setError('');
    if (onRetake) {
      onRetake();
    } else if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  const handlePickFromGallery = async () => {
    if (loading || picking) return;
    setError('');
    setPicking(true);

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setError(
          'Gallery permission is required to select a math problem image.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.85,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setImageUri(result.assets[0].uri);
      }
    } catch {
      setError('Could not open the photo gallery. Please try again.');
    } finally {
      setPicking(false);
    }
  };

  const handleRecognise = async () => {
    if (loading || picking) return;
    if (!imageUri) {
      setError('No image selected. Please capture or choose a photo first.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      if (onRecognise) {
        await onRecognise(imageUri);
      } else {
        const ocrResult = await extractMathText(imageUri);
        if (navigation?.navigate) {
          navigation.navigate('ProblemCreation', {
            imageUri,
            ocrResult,
            problem: ocrResult.problem,
          });
        }
      }
    } catch (err) {
      setError(
        err?.message ||
          'Failed to recognise the math question. Please ensure the image is clear and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Image Preview"
        subtitle="Check clarity before recognising the equation"
        badge="Step 1"
        onBackPress={handleRetake}
      />

      <View style={styles.container}>
        <Card variant="elevated" style={styles.previewCard}>
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.previewImage}
              resizeMode="contain"
              onError={() =>
                setError('Unable to load the selected image. Please retake or pick another.')
              }
            />
          ) : (
            <View style={styles.emptyState}>
              <Icon
                name="image-outline"
                size={48}
                color={colors.primary}
                accessibilityLabel="No image selected"
              />
              <Text style={[typography.h3, styles.emptyTitle]}>
                No Image Captured
              </Text>
              <Text style={[typography.bodySmall, styles.emptySubtitle]}>
                Tap Retake to use the camera or Gallery to choose a photo.
              </Text>
            </View>
          )}

          {loading || picking ? (
            <View style={styles.loadingOverlay}>
              <Loading
                message={
                  loading
                    ? 'Recognising math question...'
                    : 'Opening photo gallery...'
                }
              />
            </View>
          ) : null}
        </Card>

        {error ? (
          <View style={styles.errorBanner}>
            <Text
              accessibilityRole="alert"
              style={[typography.bodySmall, styles.errorText]}
            >
              {error}
            </Text>
          </View>
        ) : null}

        <View style={styles.actionsContainer}>
          <View style={[commonStyles.rowBetween, styles.secondaryRow]}>
            <Button
              title="Retake"
              variant="outline"
              size="md"
              pill
              disabled={loading || picking}
              leftIcon={<Icon name="camera-reverse-outline" color={colors.primary} />}
              onPress={handleRetake}
              style={styles.halfButton}
            />
            <Button
              title="Gallery"
              variant="soft"
              size="md"
              pill
              disabled={loading || picking}
              loading={picking}
              leftIcon={<Icon name="images-outline" color={colors.primaryDark} />}
              onPress={handlePickFromGallery}
              style={styles.halfButton}
            />
          </View>

          <Button
            title="Recognise"
            variant="primary"
            size="lg"
            pill
            fullWidth
            leftIcon={<Icon name="scan-outline" color={colors.textInverse} />}
            loading={loading}
            disabled={!imageUri || picking}
            onPress={handleRecognise}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
    padding: spacing.screenPadding,
    justifyContent: 'space-between',
  },
  previewCard: {
    flex: 1,
    marginBottom: spacing.md,
    padding: spacing.sm,
    position: 'relative',
    overflow: 'hidden',
  },
  previewImage: {
    flex: 1,
    width: '100%',
    borderRadius: radius.md,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  emptyTitle: {
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptySubtitle: {
    textAlign: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(248, 250, 255, 0.86)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    backgroundColor: colors.errorSoft,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.sm,
    padding: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.error,
    fontWeight: '600',
    textAlign: 'center',
  },
  actionsContainer: {
    gap: spacing.itemGap,
  },
  secondaryRow: {
    gap: spacing.itemGap,
  },
  halfButton: {
    flex: 1,
  },
});
