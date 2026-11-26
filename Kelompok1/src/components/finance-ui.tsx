import { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePathname } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Transaction } from '../context/finance-context';
import { useAppTheme } from '../context/theme-context';
import Header from './Header';

export const navy = '#0B1B3F';
export const blue = '#F0EFEB';
export const muted = '#D8D5CC';
export const pale = '#F5F4F1';

export const money = (value: number) => `Rp ${value.toLocaleString('id-ID')}`;
export const formatNominalInput = (value: string) =>
  value.replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

type FinancePageProps = {
  title: string;
  children: ReactNode;
  role?: 'admin' | 'user';
  hideLogout?: boolean;
  scrollable?: boolean;
  headerAction?: ReactNode;
};

export function FinancePage({
  title,
  children,
  role,
  hideLogout = false,
  scrollable = true,
  headerAction,
}: FinancePageProps) {
  const pathname = usePathname();

  const { colorScheme } = useAppTheme();
  const isDarkMode = colorScheme === 'dark';
  const inferredRole = role ?? (pathname.startsWith('/user') ? 'user' : 'admin');

  return (
    <SafeAreaView edges={['top']} style={[s.screen, isDarkMode && s.screenDark]}>
      <StatusBar barStyle="light-content" backgroundColor="#193779" />
      <Header role={inferredRole} hideLogout={hideLogout} />

      <View style={s.body}>
        <ScrollView
          scrollEnabled={scrollable}
          style={[s.main, isDarkMode && s.mainDark, s.mainWithHeader]}
          contentContainerStyle={s.contentWithHeader}
          keyboardShouldPersistTaps="handled"
        >
          {title !== 'Dashboard' ? (
            <View style={s.heading}>
              <Text style={[s.title, isDarkMode && s.titleDark]}>{title}</Text>
            </View>
          ) : null}
          {headerAction ? (
            <View style={{ alignItems: 'flex-end', marginBottom: 8 }}>
              {headerAction}
            </View>
          ) : null}
          {children}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

export function Field({
  label,
  placeholder,
  multiline,
  value,
  onChangeText,
  keyboardType,
  error,
  leftIcon,
}: any) {
  const { colorScheme } = useAppTheme();
  const isDarkMode = colorScheme === 'dark';

  return (
    <View style={s.field}>
      <Text style={[s.label, isDarkMode && s.labelDark]}>{label}</Text>
      {leftIcon && !multiline ? (
        <View style={s.inputWithIcon}>
          <Ionicons name={leftIcon} size={18} color="#788191" />
          <TextInput
            style={s.inputInner}
            placeholder={placeholder}
            placeholderTextColor="#788191"
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
          />
        </View>
      ) : (
        <TextInput
          style={[s.input, multiline && s.multiline]}
          placeholder={placeholder}
          placeholderTextColor="#788191"
          value={value}
          onChangeText={onChangeText}
          multiline={multiline}
          keyboardType={keyboardType}
        />
      )}
      {error ? (
        <Text style={{ color: '#ef4444', fontSize: 11, marginTop: 4 }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

export function Action({
  label,
  onPress,
  outline = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  outline?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.action,
        outline ? s.outline : s.filled,
        disabled && !outline && s.actionDisabled,
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text
        style={[
          s.actionText,
          outline && { color: navy },
          disabled && !outline && s.actionTextDisabled,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function SectionCard({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <View style={s.card}>
      {title ? <Text style={s.cardTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

export function TransactionRow({
  item,
  onPress,
}: {
  item: Transaction;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [s.row, pressed && { opacity: 0.8 }]}
      onPress={onPress}
    >
      <Text style={s.rowDate}>{item.date}</Text>
      <View style={s.rowMain}>
        <View style={{ flex: 1 }}>
          <Text style={s.rowType}>{item.type}</Text>
          <Text style={s.rowDesc}>{item.description}</Text>
        </View>
        <Text style={s.rowAmount}>{money(item.amount)}  ›</Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F4F1' },
  screenDark: { backgroundColor: '#111827' },
  body: { flex: 1, flexDirection: 'row' },
  main: { flex: 1, backgroundColor: '#F5F4F1' },
  mainDark: { backgroundColor: '#111827' },
  mainWithHeader: { marginTop: 48 },
  contentWithHeader: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 30,
  },
  content: { padding: 12, paddingBottom: 28 },
  heading: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  title: { color: navy, fontSize: 20, fontWeight: '800' },
  titleDark: { color: '#f8fafc' },
  field: { marginBottom: 14 },
  label: { color: navy, fontSize: 12, fontWeight: '700', marginBottom: 6 },
  labelDark: { color: '#dbe5f5' },
  input: {
    backgroundColor: '#DEDCD7',
    color: navy,
    minHeight: 46,
    paddingHorizontal: 14,
    fontSize: 13,
    borderRadius: 10,
  },
  inputWithIcon: {
    backgroundColor: '#DEDCD7',
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputInner: {
    flex: 1,
    color: navy,
    fontSize: 13,
    minHeight: 44,
    paddingVertical: 8,
  },
  multiline: { minHeight: 96, textAlignVertical: 'top', paddingTop: 12 },
  action: {
    flex: 1,
    minWidth: 100,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  filled: { backgroundColor: navy },
  outline: { borderWidth: 1, borderColor: navy, backgroundColor: '#fff' },
  actionDisabled: { backgroundColor: navy, opacity: 0.75 },
  actionText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  actionTextDisabled: { color: '#fff' },
  card: { backgroundColor: navy, padding: 16, marginBottom: 12, borderRadius: 12 },
  cardTitle: { color: '#e8edf7', fontSize: 11, marginBottom: 5 },
  row: { marginTop: 8, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#E8E5DE' },
  rowDate: {
    color: '#fff',
    backgroundColor: navy,
    paddingHorizontal: 8,
    paddingVertical: 5,
    fontSize: 10,
  },
  rowMain: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowType: { color: navy, fontWeight: '700', fontSize: 12 },
  rowDesc: { color: '#777D89', fontSize: 11, marginTop: 3 },
  rowAmount: { color: navy, fontWeight: '700', fontSize: 11 },
});
