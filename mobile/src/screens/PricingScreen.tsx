import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { colors, spacing, borderRadius, typography } from '../theme/colors';
import { fetchStripeProducts, createCheckoutSession } from '../services/api';
import { StripeProduct } from '../types';

const PLAN_ICONS: Record<string, string> = {
  dubai: 'business',
  sharjah: 'storefront',
  abudhabi: 'home',
  operator: 'layers',
};

const PLAN_COLORS: Record<string, string> = {
  dubai: colors.primary,
  sharjah: '#10B981',
  abudhabi: '#6366F1',
  operator: colors.secondary,
};

export default function PricingScreen() {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const { data: products, isLoading } = useQuery<StripeProduct[]>({
    queryKey: ['stripe-products'],
    queryFn: fetchStripeProducts,
  });

  const handleSubscribe = async (priceId: string, planId: string) => {
    try {
      setLoadingPlan(planId);
      const { url } = await createCheckoutSession(priceId);
      if (url) {
        await WebBrowser.openBrowserAsync(url);
      }
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setLoadingPlan(null);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>List Your Parking</Text>
        <Text style={styles.subtitle}>
          Choose a subscription plan based on your emirate and start earning
        </Text>
      </View>

      <View style={styles.planCards}>
        {products?.map((product) => {
          const planId = product.metadata?.emirate?.toLowerCase() || product.metadata?.type || 'default';
          const price = product.prices?.[0];
          const priceAmount = price ? (price.unitAmount / 100).toFixed(0) : '0';

          return (
            <View
              key={product.id}
              style={[
                styles.planCard,
                { borderColor: PLAN_COLORS[planId] || colors.primary },
              ]}
            >
              <View style={styles.planHeader}>
                <View
                  style={[
                    styles.planIcon,
                    { backgroundColor: (PLAN_COLORS[planId] || colors.primary) + '20' },
                  ]}
                >
                  <Ionicons
                    name={(PLAN_ICONS[planId] || 'pricetag') as any}
                    size={24}
                    color={PLAN_COLORS[planId] || colors.primary}
                  />
                </View>
                <Text style={styles.planName}>{product.name}</Text>
              </View>

              <View style={styles.planPricing}>
                <Text style={styles.planCurrency}>AED</Text>
                <Text style={styles.planPrice}>{priceAmount}</Text>
                <Text style={styles.planPeriod}>/month</Text>
              </View>

              {product.description && (
                <Text style={styles.planDescription}>{product.description}</Text>
              )}

              <View style={styles.planFeatures}>
                <FeatureItem text="List unlimited parking spots" />
                <FeatureItem text="Direct cash payments from renters" />
                <FeatureItem text="Manage bookings easily" />
                <FeatureItem text="Cancel anytime" />
              </View>

              <TouchableOpacity
                style={[
                  styles.subscribeButton,
                  { backgroundColor: PLAN_COLORS[planId] || colors.primary },
                  loadingPlan === planId && styles.subscribeButtonDisabled,
                ]}
                onPress={() => price && handleSubscribe(price.id, planId)}
                disabled={loadingPlan === planId || !price}
              >
                {loadingPlan === planId ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text style={styles.subscribeButtonText}>Start Free Trial</Text>
                )}
              </TouchableOpacity>
            </View>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          All plans include a 7-day free trial. Cancel anytime.
        </Text>
        <Text style={styles.footerNote}>
          Note: Rental payments are made directly in cash between you and renters.
        </Text>
      </View>
    </ScrollView>
  );
}

function FeatureItem({ text }: { text: string }) {
  return (
    <View style={styles.featureItem}>
      <Ionicons name="checkmark-circle" size={18} color={colors.success} />
      <Text style={styles.featureText}>{text}</Text>
    </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  planCards: {
    gap: spacing.md,
  },
  planCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 2,
    marginBottom: spacing.md,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  planIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  planName: {
    ...typography.h2,
    color: colors.text,
  },
  planPricing: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.md,
  },
  planCurrency: {
    ...typography.body,
    color: colors.textSecondary,
    marginRight: spacing.xs,
  },
  planPrice: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.text,
  },
  planPeriod: {
    ...typography.body,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  planDescription: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  planFeatures: {
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  featureText: {
    ...typography.bodySmall,
    color: colors.text,
  },
  subscribeButton: {
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  subscribeButtonDisabled: {
    opacity: 0.7,
  },
  subscribeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
  },
  footerText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  footerNote: {
    ...typography.caption,
    color: colors.textTertiary,
    textAlign: 'center',
  },
});
