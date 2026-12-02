import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ActivityIndicator, Alert, ScrollView, RefreshControl, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { Moon, Sun, LogOut, User, Mail, Hash, Edit3, X, Check, Bike } from 'lucide-react-native';
import { useAuthStore } from '../store/authStore';
import { disconnectSocket } from '../services/socket';
import api from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

const ProfileScreen = () => {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const { rider, updateRider, logout } = useAuthStore();
  
  const [refreshing, setRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form State
  const [name, setName] = useState(rider?.name || '');
  const [email, setEmail] = useState(rider?.email || '');
  const [vehicleType, setVehicleType] = useState(rider?.vehicleType || '');
  const [vehicleNumber, setVehicleNumber] = useState(rider?.vehicleNumber || '');

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/rider/profile');
      updateRider(data.data.rider);
      setName(data.data.rider.name || '');
      setEmail(data.data.rider.email || '');
      setVehicleType(data.data.rider.vehicleType || '');
      setVehicleNumber(data.data.rider.vehicleNumber || '');
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfile();
    setRefreshing(false);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    setSaving(true);
    try {
      const payload = { name, email, vehicleType, vehicleNumber };
      const { data } = await api.patch('/rider/profile', payload);
      updateRider(data.data.rider);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { disconnectSocket(); await logout(); } }
    ]);
  };

  const GlassCard = ({ children, style }: any) => (
    <View style={[styles.glassCard, {
      backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.5)',
      borderWidth: 0,
      borderColor: 'transparent',
      elevation: 0,
      shadowOpacity: 0,
    }, style]}>
      {children}
    </View>
  );

  const initial = rider?.name?.charAt(0)?.toUpperCase() || 'R';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.headerGlass}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
          {!isEditing ? (
            <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.editBtn}>
              <Edit3 size={20} color={colors.text} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setIsEditing(false)} style={styles.editBtn}>
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Avatar Glassmorphism */} 
          <GlassCard style={[styles.profileSection, {
            backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
          }]}
          >
            <View style={[styles.avatarPlaceholder, {
              backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 1)',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 2,
            }]}> 
              <Text style={[styles.avatarText, { color: colors.text }]}>{initial}</Text>
            </View>
            <View style={styles.profileDetails}>
              <Text style={[styles.name, { color: colors.text }]}>{rider?.name || 'Rider'}</Text>
              <Text style={[styles.phone, { color: colors.textSecondary }]}>{rider?.phone || ''}</Text>
            </View>
          </GlassCard>

          {/* Edit Form or Display */}
          <GlassCard style={[styles.section, { backgroundColor: 'transparent' }]}>          
            {/* <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Details</Text> */}

            <View style={[styles.inputGroup, { borderColor: isDarkMode ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)'}]}>
              <User size={20} color={colors.textSecondary} style={styles.inputIcon} />
              <View style={styles.inputWrapper}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Full Name</Text>
                {isEditing ? (
                  <TextInput style={[styles.input, { color: colors.text, borderBottomColor: colors.primary }]} value={name} onChangeText={setName} placeholder="John Doe" placeholderTextColor={colors.textSecondary} />
                ) : (
                  <Text style={[styles.valueText, { color: colors.text }]}>{name || 'Not Provided'}</Text>
                )}
              </View>
            </View>

            <View style={[styles.inputGroup, { borderColor: isDarkMode ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)' }]}>
              <Mail size={20} color={colors.textSecondary} style={styles.inputIcon} />
              <View style={styles.inputWrapper}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Email Address</Text>
                {isEditing ? (
                  <TextInput style={[styles.input, { color: colors.text, borderBottomColor: colors.primary }]} value={email} onChangeText={setEmail} placeholder="john@example.com" placeholderTextColor={colors.textSecondary} keyboardType="email-address" autoCapitalize="none" />
                ) : (
                  <Text style={[styles.valueText, { color: colors.text }]}>{email || 'Not Provided'}</Text>
                )}
              </View>
            </View>

            <View style={[styles.inputGroup, { borderColor: isDarkMode ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)' }]}>
              <Bike size={20} color={colors.textSecondary} style={styles.inputIcon} />
              <View style={styles.inputWrapper}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Vehicle Type</Text>
                {isEditing ? (
                  <TextInput style={[styles.input, { color: colors.text, borderBottomColor: colors.primary }]} value={vehicleType} onChangeText={setVehicleType} placeholder="Bike / Scooter" placeholderTextColor={colors.textSecondary} />
                ) : (
                  <Text style={[styles.valueText, { color: colors.text }]}>{vehicleType || 'Not Provided'}</Text>
                )}
              </View>
            </View>

            <View style={[styles.inputGroup, { borderColor: isDarkMode ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)' }]}>
              <Hash size={20} color={colors.textSecondary} style={styles.inputIcon} />
              <View style={styles.inputWrapper}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Vehicle Number</Text>
                {isEditing ? (
                  <TextInput style={[styles.input, { color: colors.text, borderBottomColor: colors.primary }]} value={vehicleNumber} onChangeText={setVehicleNumber} placeholder="MH01AB1234" placeholderTextColor={colors.textSecondary} autoCapitalize="characters" />
                ) : (
                  <Text style={[styles.valueText, { color: colors.text }]}>{vehicleNumber || 'Not Provided'}</Text>
                )}
              </View>
            </View>

            {isEditing && (
              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  { backgroundColor: isDarkMode ? '#FFF' : '#111' },
                ]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={isDarkMode ? '#111' : '#FFF'} />
                ) : (
                  <>
                    <Check size={20} color={isDarkMode ? '#111' : '#FFF'} style={{ marginRight: 8 }} />
                    <Text style={[styles.saveBtnText, { color: isDarkMode ? '#111' : '#FFF' }]}>Save Changes</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </GlassCard>

          {/* <Text style={[styles.sectionHeading, { color: colors.textSecondary }]}>Preferences</Text> */}

          <View style={styles.preferencesRow}>
            <TouchableOpacity
              style={[styles.preferenceBlock, styles.preferenceHalf, { marginRight: 12, backgroundColor: isDarkMode ? 'rgba(255,255,255,0.92)' : 'rgba(17,24,39,0.9)' }]}
              activeOpacity={0.85}
              onPress={toggleTheme}
            >
              <View style={styles.preferenceLeft}>
                {isDarkMode ? <Moon size={24} color={isDarkMode ? '#111' : '#FFF'} /> : <Sun size={24} color={isDarkMode ? '#111' : '#FFF'} />}
                <Text style={[styles.preferenceTitle, { color: isDarkMode ? '#111' : '#FFF' }]}>{isDarkMode ? 'Light' : 'Dark'}</Text>
              </View>
              <View style={[styles.preferenceAccent, { backgroundColor: isDarkMode ? '#111' : '#FFF' }]} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.preferenceBlock, styles.preferenceHalf, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }]}
              activeOpacity={0.85}
              onPress={handleLogout}
            >
              <View style={styles.preferenceLeft}>
                <LogOut size={24} color={colors.text} />
                <Text style={styles.logoutTitle}>Log out</Text>
              </View>
              <View style={styles.logoutAccent} />
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerGlass: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  headerTitle: { fontSize: 28, fontWeight: 'bold' },
  editBtn: { padding: 8 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  glassCard: {
    borderRadius: 28,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  profileDetails: {
    flex: 1,
    marginLeft: 16,
  },
  avatarPlaceholder: {
    width: 76, height: 76, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 0, borderWidth: 0,
  },
  avatarText: { fontSize: 32, fontWeight: 'bold' },
  name: { fontSize: 22, fontWeight: 'bold', marginBottom: 6 },
  phone: { fontSize: 15 },
  sectionHeading: { fontSize: 14, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 12, marginLeft: 8, letterSpacing: 1 },
  section: { paddingTop: 24, backgroundColor: 'transparent', paddingHorizontal: 0 },
  section2: { paddingTop: 14 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  preferenceBlock: {
    padding: 22,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  preferenceHalf: {
    flex: 1,
  },
  preferencesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  preferenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  preferenceTitle: {
    marginLeft: 14,
    fontSize: 16,
    fontWeight: '700',
    color: '#111',
  },
  preferenceAccent: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  logoutTitle: {
    marginLeft: 14,
    fontSize: 16,
    fontWeight: '700',
    color: '#EA4335',
  },
  logoutAccent: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(234, 67, 53, 0.25)',
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    marginBottom: 0,
  },
  inputIcon: { marginRight: 16, marginTop: 0 },
  inputWrapper: { flex: 1 },
  inputLabel: { fontSize: 12, marginBottom: 4 },
  valueText: { fontSize: 16, fontWeight: '500', paddingVertical: 4 },
  input: { fontSize: 16, paddingVertical: 4, borderBottomWidth: 0, fontWeight: '500' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 12, marginTop: 10 },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  settingLeft: { flexDirection: 'row', alignItems: 'center' },
  settingText: { fontSize: 16, fontWeight: '600', marginLeft: 16 },
  divider: { height: 1, marginVertical: 12 },
});

export default ProfileScreen;
