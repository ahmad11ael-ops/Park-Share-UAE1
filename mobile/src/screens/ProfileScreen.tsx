import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { fetchProfile, updateProfile } from '../services/api';
import { Profile } from '../types';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [phone, setPhone] = useState('');

  const { data: profile } = useQuery<Profile>({
    queryKey: ['profile'],
    queryFn: fetchProfile,
  });

  const updateMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setIsEditing(false);
    },
  });

  const handleSave = () => {
    updateMutation.mutate({ phone });
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </Text>
        </View>
        <Text style={styles.name}>
          {user?.firstName} {user?.lastName}
        </Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subscription</Text>
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.cardLabel}>
              <Ionicons name="card-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.cardLabelText}>Plan</Text>
            </View>
            <Text style={styles.cardValue}>
              {profile?.subscriptionTier || 'No active subscription'}
            </Text>
          </View>
          <View style={styles.cardRow}>
            <View style={styles.cardLabel}>
              <Ionicons name="checkmark-circle-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.cardLabelText}>Status</Text>
            </View>
            <View style={[
              styles.statusBadge,
              { backgroundColor: profile?.subscriptionStatus === 'active' ? colors.success + '20' : colors.textSecondary + '20' }
            ]}>
              <Text style={[
                styles.statusText,
                { color: profile?.subscriptionStatus === 'active' ? colors.success : colors.textSecondary }
              ]}>
                {profile?.subscriptionStatus || 'Inactive'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <TouchableOpacity onPress={() => {
            if (isEditing) {
              handleSave();
            } else {
              setPhone(profile?.phone || '');
              setIsEditing(true);
            }
          }}>
            <Text style={styles.editButton}>
              {isEditing ? 'Save' : 'Edit'}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.cardLabel}>
              <Ionicons name="call-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.cardLabelText}>Phone</Text>
            </View>
            {isEditing ? (
              <TextInput
                style={styles.phoneInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="+971 XX XXX XXXX"
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.cardValue}>
                {profile?.phone || 'Not set'}
              </Text>
            )}
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        <View style={styles.actionsCard}>
          <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate('AddListing')}>
            <View style={styles.actionLabel}>
              <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
              <Text style={styles.actionText}>Add Parking Listing</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          <View style={styles.actionDivider} />
          <TouchableOpacity style={styles.actionRow}>
            <View style={styles.actionLabel}>
              <Ionicons name="help-circle-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.actionText}>Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          <View style={styles.actionDivider} />
          <TouchableOpacity style={styles.actionRow} onPress={handleLogout}>
            <View style={styles.actionLabel}>
              <Ionicons name="log-out-outline" size={20} color={colors.error} />
              <Text style={[styles.actionText, { color: colors.error }]}>Sign Out</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    color: 'white',
    fontSize: 28,
    fontWeight: '600',
  },
  name: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  email: {
    ...typography.body,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  editButton: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  cardLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardLabelText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  cardValue: {
    ...typography.body,
    color: colors.text,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  phoneInput: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    minWidth: 150,
    textAlign: 'right',
    color: colors.text,
  },
  actionsCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  actionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionText: {
    ...typography.body,
    color: colors.text,
  },
  actionDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
});
