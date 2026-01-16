import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  TextInput,
  Modal,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../theme/colors';
import { useListings } from '../hooks/useListings';
import { useCreateBooking } from '../hooks/useBookings';
import { ParkingListing } from '../types';

const INITIAL_REGION = {
  latitude: 25.2048,
  longitude: 55.2708,
  latitudeDelta: 0.1,
  longitudeDelta: 0.1,
};

export default function HomeScreen() {
  const [view, setView] = useState<'map' | 'list'>('map');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListing, setSelectedListing] = useState<ParkingListing | null>(null);
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const { data: listings, isLoading } = useListings();
  const createBooking = useCreateBooking();

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      }
    })();
  }, []);

  const filteredListings = listings?.filter((listing) =>
    listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.emirate.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBookNow = (listing: ParkingListing) => {
    setSelectedListing(listing);
    setBookingModalVisible(true);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by city, area..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.toggleButton, view === 'map' && styles.toggleButtonActive]}
            onPress={() => setView('map')}
          >
            <Ionicons
              name="map"
              size={18}
              color={view === 'map' ? 'white' : colors.textSecondary}
            />
            <Text style={[styles.toggleText, view === 'map' && styles.toggleTextActive]}>
              Map
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, view === 'list' && styles.toggleButtonActive]}
            onPress={() => setView('list')}
          >
            <Ionicons
              name="list"
              size={18}
              color={view === 'list' ? 'white' : colors.textSecondary}
            />
            <Text style={[styles.toggleText, view === 'list' && styles.toggleTextActive]}>
              List
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {view === 'map' ? (
        <MapView
          style={styles.map}
          initialRegion={INITIAL_REGION}
          showsUserLocation
          showsMyLocationButton
        >
          {filteredListings?.map((listing) => (
            <Marker
              key={listing.id}
              coordinate={{
                latitude: parseFloat(listing.latitude),
                longitude: parseFloat(listing.longitude),
              }}
              onPress={() => setSelectedListing(listing)}
            >
              <View style={styles.markerContainer}>
                <Text style={styles.markerText}>
                  AED {listing.pricePerHour}
                </Text>
              </View>
              <Callout onPress={() => handleBookNow(listing)}>
                <View style={styles.callout}>
                  <Text style={styles.calloutTitle}>{listing.title}</Text>
                  <Text style={styles.calloutAddress}>{listing.address}</Text>
                  <Text style={styles.calloutPrice}>
                    AED {listing.pricePerHour}/hr
                  </Text>
                  <TouchableOpacity style={styles.calloutButton}>
                    <Text style={styles.calloutButtonText}>Book Now</Text>
                  </TouchableOpacity>
                </View>
              </Callout>
            </Marker>
          ))}
        </MapView>
      ) : (
        <FlatList
          data={filteredListings}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <ParkingCard listing={item} onBook={() => handleBookNow(item)} />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="car" size={48} color={colors.textSecondary} />
              <Text style={styles.emptyText}>No parking spots found</Text>
            </View>
          }
        />
      )}

      <BookingModal
        visible={bookingModalVisible}
        listing={selectedListing}
        onClose={() => setBookingModalVisible(false)}
        onConfirm={async (startDate, endDate, startTime, endTime) => {
          if (selectedListing) {
            await createBooking.mutateAsync({
              listingId: selectedListing.id,
              startDate,
              endDate,
              startTime,
              endTime,
            });
            setBookingModalVisible(false);
          }
        }}
      />
    </SafeAreaView>
  );
}

function ParkingCard({
  listing,
  onBook,
}: {
  listing: ParkingListing;
  onBook: () => void;
}) {
  return (
    <View style={styles.card}>
      {listing.imageUrl && (
        <Image source={{ uri: listing.imageUrl }} style={styles.cardImage} />
      )}
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{listing.title}</Text>
        <Text style={styles.cardAddress}>{listing.address}</Text>
        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.cardPrice}>AED {listing.pricePerHour}/hr</Text>
            {listing.pricePerDay && (
              <Text style={styles.cardSubPrice}>AED {listing.pricePerDay}/day</Text>
            )}
          </View>
          <TouchableOpacity style={styles.bookButton} onPress={onBook}>
            <Text style={styles.bookButtonText}>Book</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function BookingModal({
  visible,
  listing,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  listing: ParkingListing | null;
  onClose: () => void;
  onConfirm: (startDate: string, endDate: string, startTime: string, endTime: string) => Promise<void>;
}) {
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm(startDate, endDate, startTime, endTime);
    } finally {
      setIsLoading(false);
    }
  };

  if (!listing) return null;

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
            onPress={handleConfirm}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.md,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchInput: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
    fontSize: 16,
    color: colors.text,
  },
  viewToggle: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
  },
  toggleButtonActive: {
    backgroundColor: colors.primary,
  },
  toggleText: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  toggleTextActive: {
    color: 'white',
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
  },
  markerText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  callout: {
    width: 200,
    padding: spacing.sm,
  },
  calloutTitle: {
    ...typography.h3,
    color: colors.text,
  },
  calloutAddress: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  calloutPrice: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  calloutButton: {
    backgroundColor: colors.secondary,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  calloutButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  listContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  cardImage: {
    width: '100%',
    height: 160,
  },
  cardContent: {
    padding: spacing.md,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  cardAddress: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardPrice: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '700',
  },
  cardSubPrice: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  bookButton: {
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  bookButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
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
