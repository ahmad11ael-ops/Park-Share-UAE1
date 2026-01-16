import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '../theme/colors';

export default function ListingDetailScreen({ route }: { route: any }) {
  const { listing } = route.params || {};

  if (!listing) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Listing not found</Text>
      </View>
    );
  }

  return (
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

      <TouchableOpacity style={styles.bookButton}>
        <Text style={styles.bookButtonText}>Book This Spot</Text>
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
});
