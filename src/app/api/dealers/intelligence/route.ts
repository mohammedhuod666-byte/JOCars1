import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse, requireAuth, unauthorizedResponse } from '@/lib/api';

/**
 * Privacy-Safe Dealer Intelligence API
 * - Aggregates anonymous market benchmarks across approved public listings.
 * - Exposes public WantedAd requests WITHOUT private phone/email PII so dealers
 *   respond via the platform's official offer flow (/wanted/[id]) without spamming.
 * - Analyzes the authenticated dealer's own inventory health.
 */
export async function GET(request: NextRequest) {
  const { user, error } = await requireAuth(request);
  if (error) return error;

  if (!['DEALER', 'TRADER', 'ADMIN'].includes(user.role)) {
    return unauthorizedResponse();
  }

  try {
    const [wantedAds, dealerCars, marketCars] = await Promise.all([
      prisma.wantedAd.findMany({
        where: { status: 'ACTIVE' },
        include: {
          brand: { select: { nameAr: true } },
          model: { select: { nameAr: true } },
          city: { select: { nameAr: true } },
          _count: { select: { offers: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 15,
      }),
      prisma.car.findMany({
        where: { userId: user.id, deletedAt: null },
        include: {
          brand: { select: { id: true, nameAr: true } },
          model: { select: { id: true, nameAr: true } },
          _count: { select: { favorites: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.car.findMany({
        where: { status: 'APPROVED', deletedAt: null, price: { gt: 0 } },
        select: { brandId: true, modelId: true, year: true, price: true },
        take: 250,
      }),
    ]);

    // Anonymous market benchmarks per brand+model
    const benchmarks = new Map<string, { prices: number[] }>();
    for (const mc of marketCars) {
      const key = `${mc.brandId}:${mc.modelId}`;
      const entry = benchmarks.get(key) || { prices: [] };
      entry.prices.push(mc.price);
      benchmarks.set(key, entry);
    }

    const inventoryHealth = dealerCars.map((c) => {
      const key = `${c.brandId}:${c.modelId}`;
      const peerPrices = benchmarks.get(key)?.prices || [];
      const avgMarketPrice =
        peerPrices.length > 0
          ? Math.round(peerPrices.reduce((a, b) => a + b, 0) / peerPrices.length)
          : c.fairPriceEstimate
          ? Math.round(c.fairPriceEstimate)
          : c.price;

      const daysOnLot = Math.max(
        1,
        Math.round((Date.now() - new Date(c.createdAt).getTime()) / (1000 * 60 * 60 * 24))
      );
      const priceDiffPct = avgMarketPrice > 0 ? Math.round(((c.price - avgMarketPrice) / avgMarketPrice) * 100) : 0;

      let status: 'HOT' | 'BALANCED' | 'STALE' = 'BALANCED';
      if (daysOnLot > 35 || priceDiffPct > 10) status = 'STALE';
      else if (priceDiffPct <= 0 && (c.views || 0) >= 15) status = 'HOT';

      return {
        id: c.id,
        title: `${c.brand?.nameAr || ''} ${c.model?.nameAr || ''} ${c.year}`,
        price: c.price,
        avgMarketPrice,
        priceDiffPct,
        daysOnLot,
        views: c.views || 0,
        favoritesCount: c._count?.favorites || 0,
        bookingsCount: 0,
        status,
        suggestedPrice: priceDiffPct > 6 ? Math.round(avgMarketPrice * 0.99) : c.price,
      };
    });

    // Privacy-safe wanted requests (NO phone/whatsapp/email exposed)
    const wantedRequests = wantedAds.map((w) => ({
      id: w.id,
      title: w.title,
      brandName: w.brand?.nameAr || 'غير محدد',
      modelName: w.model?.nameAr || '',
      yearRange: w.yearFrom && w.yearTo ? `${w.yearFrom} - ${w.yearTo}` : w.yearFrom ? `${w.yearFrom}+` : 'أي سنة',
      maxBudget: w.maxPrice || 0,
      city: w.city?.nameAr || 'الأردن',
      description: w.description || '',
      offersCount: w._count?.offers || 0,
      createdAt: w.createdAt,
    }));

    return successResponse({
      wantedRequests,
      inventoryHealth,
      marketSampleSize: marketCars.length,
    });
  } catch (err: any) {
    return errorResponse(err?.message || 'فشل تحميل ذكاء التاجر', 500);
  }
}
