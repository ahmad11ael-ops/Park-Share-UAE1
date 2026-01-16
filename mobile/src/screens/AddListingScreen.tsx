import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, borderRadius, typography } from '../theme/colors';

export default function AddListingScreen() {
  const navigation = useNavigation();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
    emirate: 'Dubai',
    pricePerHour: '',
    pricePerDay: '',
    pricePerMonth: '',
  });

  const emirates = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];

  const handleSubmit = () => {
    if (!formData.title || !formData.address || !formData.pricePerHour) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return;
    }

    Alert.alert(
      'Coming Soon',
      'Listing creation will be available soon. Please complete your subscription first.',
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.description}>
        Add your parking space details. All fields marked with * are required.
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Title *</Text>
        <TextInput
          style={styles.input}
          value={formData.title}
          onChangeText={(text) => setFormData({ ...formData, title: text })}
          placeholder="e.g., Covered Parking in Dubai Marina"
          placeholderTextColor={colors.textTertiary}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.description}
          onChangeText={(text) => setFormData({ ...formData, description: text })}
          placeholder="Describe your parking space..."
          placeholderTextColor={colors.textTertiary}
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Address *</Text>
        <TextInput
          style={styles.input}
          value={formData.address}
          onChangeText={(text) => setFormData({ ...formData, address: text })}
          placeholder="Full address of the parking spot"
          placeholderTextColor={colors.textTertiary}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Emirate *</Text>
        <View style={styles.emirateButtons}>
          {emirates.map((emirate) => (
            <TouchableOpacity
              key={emirate}
              style={[
                styles.emirateButton,
                formData.emirate === emirate && styles.emirateButtonActive,
              ]}
              onPress={() => setFormData({ ...formData, emirate })}
            >
              <Text
                style={[
                  styles.emirateButtonText,
                  formData.emirate === emirate && styles.emirateButtonTextActive,
                ]}
              >
                {emirate}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.priceRow}>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>Price/Hour *</Text>
          <TextInput
            style={styles.input}
            value={formData.pricePerHour}
            onChangeText={(text) => setFormData({ ...formData, pricePerHour: text })}
            placeholder="AED"
            placeholderTextColor={colors.textTertiary}
            keyboardType="numeric"
          />
        </View>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>Price/Day</Text>
          <TextInput
            style={styles.input}
            value={formData.pricePerDay}
            onChangeText={(text) => setFormData({ ...formData, pricePerDay: text })}
            placeholder="AED"
            placeholderTextColor={colors.textTertiary}
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Price/Month</Text>
        <TextInput
          style={styles.input}
          value={formData.pricePerMonth}
          onChangeText={(text) => setFormData({ ...formData, pricePerMonth: text })}
          placeholder="AED (optional)"
          placeholderTextColor={colors.textTertiary}
          keyboardType="numeric"
        />
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>Add Listing</Text>
        <Ionicons name="arrow-forward" size={20} color="white" />
      </TouchableOpacity>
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
  description: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
    color: colors.text,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  emirateButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  emirateButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emirateButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  emirateButtonText: {
    ...typography.bodySmall,
    color: colors.text,
  },
  emirateButtonTextActive: {
    color: 'white',
  },
  priceRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
