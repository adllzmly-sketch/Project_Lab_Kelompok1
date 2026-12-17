import { Alert, Image, Platform, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { featureStyles as s } from '../../assets/styles/finance-features';
import { detectProofKind } from '../services/ai/shared';

type StoredDocument = {
  kind: 'document';
  uri: string;
  name: string;
  mimeType?: string;
};

export type Evidence = {
  uri: string;
  name?: string;
  mimeType?: string;
  isDocument: boolean;
};

export function readEvidence(value: string): Evidence | null {
  if (!value) return null;

  try {
    const stored = JSON.parse(value) as StoredDocument;

    if (stored.kind === 'document' && stored.uri) {
      return {
        uri: stored.uri,
        name: stored.name,
        mimeType: stored.mimeType,
        isDocument: true,
      };
    }
  } catch {
    /* Existing camera/gallery records store a plain URI. */
  }

  return {
    uri: value,
    isDocument: false,
  };
}

export function EvidencePicker({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  const pickImage = async () => {
    if (Platform.OS !== 'web') {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Izin foto diperlukan', 'Izinkan akses foto untuk memilih bukti dari galeri.');
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      onChange(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Kamera tidak tersedia', 'Gunakan aplikasi Android untuk mengambil foto bukti.');
      return;
    }

    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Izin kamera diperlukan', 'Izinkan akses kamera untuk mengambil foto bukti.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      onChange(result.assets[0].uri);
    }
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        'image/*',
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel.sheet.macroEnabled.12',
      ],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled || !result.assets[0]) {
      return;
    }

    const asset = result.assets[0];
    const kind = detectProofKind({
      uri: asset.uri,
      name: asset.name,
      mimeType: asset.mimeType,
    });

    if (!kind) {
      Alert.alert(
        'Format belum didukung',
        'Pilih bukti transaksi berformat JPG, PNG, WEBP, PDF, DOCX, XLSX, atau XLSM.',
      );
      return;
    }

    const payload: StoredDocument = {
      kind: 'document',
      uri: asset.uri,
      name: asset.name,
      mimeType: asset.mimeType,
    };

    onChange(JSON.stringify(payload));
  };

  const evidence = readEvidence(value);
  const isImageEvidence =
    evidence !== null &&
    (!evidence.isDocument ||
      detectProofKind({
        uri: evidence.uri,
        name: evidence.name,
        mimeType: evidence.mimeType,
      }) === 'image');

  const handleUploadPress = () => {
    if (Platform.OS === 'web') {
      void pickDocument();
      return;
    }

    Alert.alert(
      'Upload Bukti',
      'Pilih sumber bukti transaksi (foto atau dokumen PDF/DOCX/XLSX)',
      [
        { text: 'Ambil Foto', onPress: () => void takePhoto() },
        { text: 'Pilih Foto', onPress: () => void pickImage() },
        { text: 'Pilih Dokumen', onPress: () => void pickDocument() },
      ],
      { cancelable: true },
    );
  };

  return (
    <View style={s.evidenceContainer}>
      <Text style={s.evidenceLabel}>Bukti</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Upload file bukti"
        onPress={handleUploadPress}
        style={({ pressed }) => [
          {
            minHeight: 52,
            borderRadius: 10,
            backgroundColor: '#DEDCD7',
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 14,
            gap: 10,
          },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Ionicons name="share-outline" size={18} color="#788191" />
        <Text style={{ color: '#788191', fontSize: 13 }}>Upload file</Text>
      </Pressable>

      {error ? (
        <Text
          style={{
            color: '#FF3030',
            fontSize: 12,
            marginTop: 6,
          }}
        >
          {error}
        </Text>
      ) : null}

      {evidence ? (
        <View style={s.evidencePreviewRow}>
          {isImageEvidence ? (
            <Image source={{ uri: evidence.uri }} resizeMode="cover" style={s.evidencePreviewImage} />
          ) : (
            <View style={s.evidenceFileTile}>
              <Ionicons name="document-text-outline" size={24} color="#142F70" />
              <Text style={s.evidenceFileTileText}>
                {(evidence.name?.split('.').pop() || 'DOC').toUpperCase()}
              </Text>
            </View>
          )}

          <View style={s.evidenceInfo}>
            <Text numberOfLines={2} style={s.evidenceName}>
              {isImageEvidence
                ? 'Foto bukti siap disimpan'
                : evidence.name || 'Dokumen bukti siap disimpan'}
            </Text>

            <Pressable onPress={() => onChange('')}>
              <Text style={s.evidenceRemove}>Hapus bukti</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function EvidenceButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.evidenceButton}>
      <Text style={s.evidenceButtonText}>{label}</Text>
    </Pressable>
  );
}
