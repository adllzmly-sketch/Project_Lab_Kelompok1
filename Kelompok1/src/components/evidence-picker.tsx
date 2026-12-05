import { Alert, Image, Platform, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { featureStyles as s } from '../../assets/styles/finance-features';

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
    if (stored && stored.kind === 'document' && stored.uri) {
      return { uri: stored.uri, name: stored.name, mimeType: stored.mimeType, isDocument: true };
    }
  } catch {
    // Bukti lama disimpan sebagai URI biasa.
  }
  return { uri: value.trim(), isDocument: false };
}

/** Membaca URI tunggal, daftar URI, dan format JSON array/objek. */
export function readEvidenceList(value: string | string[] | null | undefined): Evidence[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.flatMap((entry) => readEvidenceList(entry));

  const raw = String(value).trim();
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.flatMap((entry) => {
        if (typeof entry === 'string') return readEvidenceList(entry);
        if (entry && typeof entry === 'object' && 'uri' in entry) {
          const file = entry as { uri: string; name?: string; mimeType?: string; kind?: string };
          return [{ uri: file.uri, name: file.name, mimeType: file.mimeType, isDocument: file.kind === 'document' || !!file.mimeType }];
        }
        return [];
      });
    }
    if (parsed && typeof parsed === 'object' && 'uri' in parsed) {
      const file = parsed as { uri: string; name?: string; mimeType?: string; kind?: string };
      return [{ uri: file.uri, name: file.name, mimeType: file.mimeType, isDocument: file.kind === 'document' || !!file.mimeType }];
    }
  } catch {
    // Bukan JSON: bisa berupa URI biasa atau URI dipisahkan koma.
  }
  return raw.split(',').map((uri) => uri.trim()).filter(Boolean).map((uri) => ({ uri, isDocument: false }));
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

  const evidence = readEvidence(value);

  const handleUploadPress = () => {
    if (Platform.OS === 'web') {
      void pickImage();
      return;
    }

    Alert.alert('Upload Bukti', 'Pilih sumber gambar bukti transaksi', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Ambil Foto', onPress: () => void takePhoto() },
      { text: 'Pilih Foto', onPress: () => void pickImage() },
    ]);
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
          <Image source={{ uri: evidence.uri }} resizeMode="cover" style={s.evidencePreviewImage} />

          <View style={s.evidenceInfo}>
            <Text numberOfLines={2} style={s.evidenceName}>
              Foto bukti siap disimpan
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
