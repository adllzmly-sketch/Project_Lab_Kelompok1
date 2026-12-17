import React, { ComponentProps, ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View, Image, TextInput, Alert, useWindowDimensions, ScrollView, Modal, Switch } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import * as ImagePicker from 'expo-image-picker';
import { blue, FinancePage, navy } from './finance-ui';
import { useAppTheme } from '../context/theme-context';
import { useFinance } from '../context/finance-context';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

type IconName = ComponentProps<typeof Ionicons>['name'];
type Section = 'akun' | 'tentang';

const appVersion = Constants.expoConfig?.version ?? '1.0.0';
export function ProfileScreen({ role = 'admin' }: { role?: 'admin' | 'user' }) {
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768;
  const { colorScheme, setColorScheme } = useAppTheme();
  const isDarkMode = colorScheme === 'dark';

  const admin = role === 'admin';

  const { getAccount, updateProfile, updateProfilePhoto, updateUsername } = useFinance();
  const account = getAccount(role);

  const googleUser = !admin ? auth.currentUser : null;

  const nama = admin ? account.name : 'Anggota';
  const username = googleUser ? 'Akun Google' : account.username;
  const email = googleUser?.email || account.email;
  const profileImage = googleUser?.photoURL || account.photo || null;
  const [failedImageUri, setFailedImageUri] = useState<string | null>(null);
  const profileImageError = Boolean(profileImage && failedImageUri === profileImage);

  const roleName = admin ? 'Administrator' : 'Anggota';
  const [open, setOpen] = useState<Section | null>(null);
  const toggle = (section: Section) => setOpen((current) => (current === section ? null : section));

  const [isEditing, setIsEditing] = useState(false);
  const [tempNama, setTempNama] = useState(account.name);
  const [tempUsername, setTempUsername] = useState(account.username);

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert('Izin Ditolak', 'Izin akses galeri dibutuhkan untuk mengubah foto profil.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0 && result.assets[0].uri) {
        updateProfilePhoto(role, result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'Terjadi kesalahan saat memilih gambar.');
    }
  };

  const handleOpenEdit = () => {
    setTempNama(nama);
    setTempUsername(username);
    setIsEditing(true);
  };

  const handleSaveInfo = () => {
    if (!tempNama.trim() || !tempUsername.trim()) {
      Alert.alert('Peringatan', 'Nama dan Username tidak boleh kosong!');
      return;
    }
    if (tempUsername.trim() !== username && !updateUsername(role, tempUsername)) {
      Alert.alert('Username tidak tersedia', 'Masukkan username yang belum digunakan.');
      return;
    }
    updateProfile(role, tempNama.trim(), email);
    setIsEditing(false);
    Alert.alert('Berhasil', 'Informasi profil berhasil disimpan!');
  };

  const confirmLogout = async () => {
    try {
      setShowLogoutModal(false);

      if (auth.currentUser) {
        await signOut(auth);
      }

      router.replace('/login');
    } catch (error) {
      console.error('Logout Error:', error);
      Alert.alert('Gagal Logout', 'Terjadi kesalahan saat keluar dari akun.');
    }
  };

  const toggleTheme = async (darkMode: boolean) => {
    const nextTheme = darkMode ? 'dark' : 'light';
    try {
      await setColorScheme(nextTheme);
    } catch {
      Alert.alert('Tema tidak tersimpan', 'Pilihan tema berlaku sampai aplikasi ditutup.');
    }
  };

  return (
    <FinancePage title="Profile" role={role} hideLogout>
      <ScrollView contentContainerStyle={[s.container, { backgroundColor: isDarkMode ? '#111827' : admin ? '#F5F4F1' : '#ffffff' }, isLargeScreen && s.containerLarge]} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={s.header}>
          <Pressable onPress={handlePickImage} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }, s.avatarWrap]}>
            <View style={s.avatar}>
              {profileImage && !profileImageError ? (
                <Image
                  source={{ uri: profileImage }}
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: 48,
                  }}
                  onError={() => setFailedImageUri(profileImage)}
                />
              ) : (
                <Ionicons name="person" size={44} color={navy} />
              )}
            </View>
            <View style={s.badgeOverlay}>
              <Ionicons name="camera" size={12} color="#fff" />
            </View>
          </Pressable>

          <Text style={[s.name, isDarkMode && { color: '#f8fafc' }]}>{nama}</Text>
        </View>

        <View style={[s.contentWrapper, isLargeScreen && s.contentWrapperLarge]}>
          <MenuCard icon="person-outline" label="Informasi Akun" expanded={open === 'akun'} onPress={() => toggle('akun')} dark={isDarkMode}>
            {isEditing ? (
              <View style={{ gap: 10, paddingVertical: 4 }}>
                <Text style={s.inputLabel}>Nama Lengkap</Text>
                <TextInput style={s.input} value={tempNama} onChangeText={setTempNama} placeholder="Masukkan nama" placeholderTextColor="#94a3b8" />

                <Text style={s.inputLabel}>Username</Text>
                <TextInput style={s.input} value={tempUsername} onChangeText={setTempUsername} placeholder="Masukkan username" placeholderTextColor="#94a3b8" />

                <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                  <Pressable onPress={handleSaveInfo} style={s.btnSave}>
                    <Text style={s.btnSaveText}>Simpan</Text>
                  </Pressable>
                  <Pressable onPress={() => setIsEditing(false)} style={s.btnCancel}>
                    <Text style={s.btnCancelText}>Batal</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View>
                <InfoRow label="Nama" value={nama} dark={isDarkMode} />
                <InfoRow label="Username" value={username} dark={isDarkMode} />
                <InfoRow label="Email" value={email} dark={isDarkMode} />
                <InfoRow label="Role" value={roleName} dark={isDarkMode} />
                <InfoRow label="Status" value="Aktif" last dark={isDarkMode} />

                {!googleUser && (
                  <Pressable onPress={handleOpenEdit} style={({ pressed }) => [s.btnEdit, pressed && { opacity: 0.7 }]} accessibilityRole="button">
                    <Ionicons name="create-outline" size={17} color="#FFFFFF" />
                    <Text style={s.btnEditText}>Edit Nama & Username</Text>
                    <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
                  </Pressable>
                )}
              </View>
            )}
          </MenuCard>

          <MenuCard icon="information-circle-outline" label="Tentang Aplikasi" expanded={open === 'tentang'} onPress={() => toggle('tentang')} dark={isDarkMode}>
            <InfoRow label="Nama Aplikasi" value="KasOrmawa" dark={isDarkMode} />
            <InfoRow label="Versi" value={appVersion} dark={isDarkMode} />
            <Text style={[s.aboutText, isDarkMode && { color: '#c1ccdd' }]}>
              Aplikasi pencatatan dan pemantauan kas organisasi. Kamu dapat melihat ringkasan, riwayat transaksi, dan laporan keuangan organisasi dengan mudah dan transparan.
            </Text>
          </MenuCard>

          {
            <View style={[s.themeRow, { backgroundColor: isDarkMode ? '#202b3e' : '#f8fafc', borderColor: isDarkMode ? '#38465e' : '#e2e8f0' }]}>
              <View style={s.themeInfo}>
                <Text style={[s.themeTitle, { color: isDarkMode ? '#fff' : navy }]}>Mode {isDarkMode ? 'Gelap' : 'Terang'}</Text>
                <Text style={[s.themeSubtitle, { color: isDarkMode ? '#c1ccdd' : '#64748b' }]}>Ubah tampilan aplikasi</Text>
              </View>
              <Switch accessibilityLabel="Aktifkan mode gelap" value={isDarkMode} onValueChange={toggleTheme} trackColor={{ false: '#cbd5e1', true: blue }} thumbColor={isDarkMode ? '#fff' : '#f8fafc'} />
            </View>
          }

          {admin ? <View style={s.profileSpacer} /> : null}
          <Pressable accessibilityRole="button" accessibilityLabel="Logout" onPress={() => setShowLogoutModal(true)} style={({ pressed }) => [s.logout, pressed && { opacity: 0.85 }]}>
            <Ionicons name="log-out-outline" size={18} color="#D5B05F" />
            <Text style={s.logoutText}>Logout</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal visible={showLogoutModal} transparent animationType="fade" onRequestClose={() => setShowLogoutModal(false)}>
        <View style={s.modalOverlay}>
          <View style={s.modalBox}>
            <View style={s.modalIconWrap}>
              <Ionicons name="log-out-outline" size={32} color="#ef4444" />
            </View>
            <Text style={s.modalTitle}>Konfirmasi Keluar</Text>
            <Text style={s.modalSub}>Apakah Anda yakin ingin keluar dari aplikasi?</Text>

            <View style={s.modalActions}>
              <Pressable onPress={() => setShowLogoutModal(false)} style={s.modalBtnCancel}>
                <Text style={s.modalBtnCancelText}>Batal</Text>
              </Pressable>
              <Pressable onPress={confirmLogout} style={s.modalBtnConfirm}>
                <Text style={s.modalBtnConfirmText}>Keluar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </FinancePage>
  );
}

function MenuCard({ icon, label, expanded, onPress, children, dark = false }: { icon: IconName; label: string; expanded: boolean; onPress: () => void; children: ReactNode; dark?: boolean }) {
  return (
    <View style={s.menuWrap}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [s.menu, pressed && { opacity: 0.85 }]}>
        <View style={s.menuIcon}>
          <Ionicons name={icon} size={20} color={navy} />
        </View>
        <Text style={s.menuLabel}>{label}</Text>
        <Ionicons name={expanded ? 'chevron-down' : 'chevron-forward'} size={17} color="#8490A2" />
      </Pressable>
      {expanded && <View style={[s.panel, dark && s.panelDark]}>{children}</View>}
    </View>
  );
}

function InfoRow({ label, value, last, dark = false }: { label: string; value: string; last?: boolean; dark?: boolean }) {
  return (
    <View style={[s.infoRow, !last && s.infoDivider, dark && s.infoDividerDark]}>
      <Text style={[s.infoLabel, dark && s.infoLabelDark]}>{label}</Text>
      <Text style={[s.infoValue, dark && s.infoValueDark]}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { paddingBottom: 24, paddingHorizontal: 12, backgroundColor: '#F5F4F1', flexGrow: 1 },
  containerLarge: { alignItems: 'center' },
  profileSpacer: { height: 16 },
  contentWrapper: { width: '100%', flex: 1 },
  contentWrapperLarge: { width: 650, maxWidth: '100%' },

  header: { alignItems: 'center', paddingTop: 12, paddingBottom: 24, minHeight: 130 },
  avatarWrap: { position: 'relative', width: 96, height: 96 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#EAE6DA', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  badgeOverlay: { position: 'absolute', bottom: 2, right: 2, backgroundColor: navy, padding: 6, borderRadius: 12, borderWidth: 2, borderColor: '#fff' },
  name: { color: navy, fontSize: 18, fontWeight: '700', marginTop: 12, lineHeight: 24 },

  menuWrap: { marginBottom: 12 },
  menu: { minHeight: 58, borderRadius: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAE8E2', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 12 },
  menuIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F3EFE6', alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, color: navy, fontSize: 14, fontWeight: '600' },

  panel: { marginTop: 6, borderRadius: 12, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', paddingHorizontal: 14, paddingVertical: 12 },
  panelDark: { backgroundColor: '#202b3e', borderColor: '#38465e' },
  infoRow: { paddingVertical: 6 },
  infoDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#e2e8f0' },
  infoDividerDark: { borderBottomColor: '#38465e' },
  infoLabel: { color: '#64748b', fontSize: 10, marginBottom: 2 },
  infoValue: { color: navy, fontSize: 13, fontWeight: '600' },
  infoLabelDark: { color: '#b8c4d8' },
  infoValueDark: { color: '#f8fafc' },
  aboutText: { color: '#334155', fontSize: 11, lineHeight: 18, paddingVertical: 6 },
  themeRow: { minHeight: 64, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12, flexDirection: 'row', alignItems: 'center' },
  themeInfo: { flex: 1, gap: 4 },
  themeTitle: { fontSize: 13, fontWeight: '700' },
  themeSubtitle: { fontSize: 11 },

  inputLabel: { color: '#64748b', fontSize: 10, fontWeight: '600' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, fontSize: 12, color: navy },
  btnSave: { flex: 1, backgroundColor: navy, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  btnSaveText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  btnCancel: { flex: 1, backgroundColor: '#94a3b8', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  btnCancelText: { color: '#fff', fontSize: 11, fontWeight: '700' },

  btnEdit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: navy,
    borderWidth: 1,
    borderColor: navy,
  },

  btnEditText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  logout: { marginTop: 32, height: 48, borderRadius: 12, backgroundColor: navy, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  logoutText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalBox: { width: '100%', maxWidth: 360, backgroundColor: '#ffffff', borderRadius: 16, padding: 24, alignItems: 'center', elevation: 10 },
  modalIconWrap: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#fef2f2', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: navy, marginBottom: 6 },
  modalSub: { fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 20, lineHeight: 18 },
  modalActions: { flexDirection: 'row', gap: 10, width: '100%' },
  modalBtnCancel: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: '#f1f5f9', alignItems: 'center' },
  modalBtnCancelText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  modalBtnConfirm: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: '#ef4444', alignItems: 'center' },
  modalBtnConfirmText: { fontSize: 13, fontWeight: '600', color: '#ffffff' },
});
