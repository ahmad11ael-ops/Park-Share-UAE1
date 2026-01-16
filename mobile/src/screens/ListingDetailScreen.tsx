import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../theme/colors';
import { useCreateBooking } from '../hooks/useBookings';
import { ParkingListing } from '../types';

export default function ListingDetailScreen({ route }: { route: any }) {
  const { listing } = route.params || {};
  const navigation = useNavigation();
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const createBooking = useCreateBooking();

  if (!listing) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Listing not found</Text>
      </View>
    );
  }

  const handleBookConfirm = async (startDate: string, endDate: string, startTime: string, endTime: string) => {
    try {
      await createBooking.mutateAsync({
        listingId: listing.id,
        startDate,
        endDate,
        startTime,
        endTime,
      });
      setBookingModalVisible(false);
      Alert.alert('Success', 'Booking confirmed! Remember to pay in cash when you arrive.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to create booking. Please try again.');
    }
  };

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {listing.imageUrl && (
          <Image source={{ uri: listing.imageUrl }} style={styles.image} />
        )}

        <View style={styles.header}>
          <Text style={styles.title}>{listing.title}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location" size={16} color={colors.textSecondary} />
            <Text style={styles.address}>{listing.address}</Text>
          </View>
          <View style={styles.emirateBadge}>
            <Text style={styles.emirateText}>{listing.emirate}</Text>
          </View>
        </View>

        <View style={styles.priceCard}>
          <View style={styles.priceItem}>
            <Text style={styles.priceLabel}>Per Hour</Text>
            <Text style={styles.priceValue}>AED {listing.pricePerHour}</Text>
          </View>
          {listing.pricePerDay && (
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Per Day</Text>
              <Text style={styles.priceValue}>AED {listing.pricePerDay}</Text>
            </View>
          )}
          {listing.pricePerMonth && (
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Per Month</Text>
              <Text style={styles.priceValue}>AED {listing.pricePerMonth}</Text>
            </View>
          )}
        </View>

        {listing.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{listing.description}</Text>
          </View>
        )}

        {listing.amenities && listing.amenities.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Amenities</Text>
            <View style={styles.amenities}>
              {listing.amenities.map((amenity: string, index: number) => (
                <View key={index} style={styles.amenityBadge}>
                  <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                  <Text style={styles.amenityText}>{amenity}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment</Text>
          <View style={styles.paymentInfo}>
            <Ionicons name="cash-outline" size={24} color={colors.primary} />
            <View style={styles.paymentText}>
              <Text style={styles.paymentTitle}>Cash Payment</Text>
              <Text style={styles.paymentDescription}>
                Pay directly to the parking owner when you arrive
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.bookButton}
          onPress={() => setBookingModalVisible(true)}
        >
          <Text style={styles.bookButtonText}>Book This Spot</Text>
        </TouchableOpacity>
      </ScrollView>

      <BookingModal
        visible={bookingModalVisible}
        listing={listing}
        onClose={() => setBookingModalVisible(false)}
        onConfirm={handleBookConfirm}
        isLoading={createBooking.isPending}
      />
    </>
  );
}

function BookingModal({
  visible,
  listing,
  onClose,
  onConfirm,
  isLoading,
}: {
  visible: boolean;
  listing: ParkingListing;
  onClose: () => void;
  onConfirm: (startDate: string, endDate: string, startTime: string, endTime: string) => Promise<void>;
  isLoading: boolean;
}) {
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Book this Spot</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <Text style={styles.modalListingTitle}>{listing.title}</Text>
          <Text style={styles.modalListingAddress}>{listing.address}</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Start Date</Text>
            <TextInput
              style={styles.input}
              value={startDate}
              onChangeText={setStartDate}
              placeholder="YYYY-MM-DD"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>End Date</Text>
            <TextInput
              style={styles.input}
              value={endDate}
              onChangeText={setEndDate}
              placeholder="YYYY-MM-DD"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Start Time</Text>
            <TextInput
              style={styles.input}
              value={startTime}
              onChangeText={setStartTime}
              placeholder="HH:MM"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>End Time</Text>
            <TextInput
              style={styles.input}
              value={endTime}
              onChangeText={setEndTime}
              placeholder="HH:MM"
            />
          </View>

          <View style={styles.priceBreakdown}>
            <Text style={styles.priceBreakdownTitle}>Price</Text>
            <Text style={styles.priceBreakdownText}>
              AED {listing.pricePerHour}/hr - Pay in cash when you arrive
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.confirmButton, isLoading && styles.confirmButtonDisabled]}
            onPress={() => onConfirm(startDate, endDate, startTime, endTime)}
            disabled={isLoading}
          >
            <Text style={styles.confirmButtonText}>
              {isLoading ? 'Booking...' : 'Confirm Booking'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xxl,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  image: {
    width: '100%',
    height: 250,
  },
  header: {
    padding: spacing.md,
  },
  title: {
    ...typography.h1,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  address: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
  emirateBadge: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  emirateText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  priceCard: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    marginHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  priceItem: {
    flex: 1,
    alignItems: 'center',
  },
  priceLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  priceValue: {
    ...typography.h3,
    color: colors.primary,
  },
  section: {
    padding: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  amenityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  amenityText: {
    ...typography.caption,
    color: colors.text,
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  paymentText: {
    flex: 1,
  },
  paymentTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  paymentDescription: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  bookButton: {
    backgroundColor: colors.secondary,
    marginHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  bookButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  modalTitle: {
    ...typography.h2,
    color: colors.text,
  },
  modalContent: {
    flex: 1,
    padding: spacing.md,
  },
  modalListingTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  modalListingAddress: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  inputLabel: {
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
  priceBreakdown: {
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginVertical: spacing.md,
  },
  priceBreakdownTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  priceBreakdownText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  confirmButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  confirmButtonDisabled: {
    opacity: 0.7,
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
