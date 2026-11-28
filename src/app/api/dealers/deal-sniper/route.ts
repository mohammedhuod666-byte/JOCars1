import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse, requireAuth } from '@/lib/api';
import { sendPushToDealers } from '@/lib/push';

/**
 * Real Deal Sniping Radar API for Dealers
 * Only returns genuine below-market opportunities based on real fairPriceEstimate
 * or >=2 real peer listings in the database (zero fabricated discounts).
 */
export async function GET(request: NextRequest) {
  const { error } = await requireAuth(request);
  if (error) return error;

  try {
    const cars = await prisma.car.findMany({
      where: {
        status: 'APPROVED',
        deletedAt: null,
        price: { gt: 0 },
      },
      include: {
        brand: { select: { nameAr: true } },
        model: { select: { nameAr: true } },
        city: { select: { nameAr: true } },
        images: { take: 1, select: { url: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 60,
    });

    const peerMap = new Map<string, { sum: number; count: number }>();
    for (const c of cars) {
      const key = `${c.brandId}:${c.modelId}`;
      const entry = peerMap.get(key) || { sum: 0, count: 0 };
      entry.sum += c.price;
      entry.count += 1;
      peerMap.set(key, entry);
    }

    const deals = cars
      .map((c) => {
        const key = `${c.brandId}:${c.modelId}`;
        const peer = peerMap.get(key);
        const peerAvg = peer && peer.count >= 2 ? Math.round(peer.sum / peer.count) : null;
        const estimatedFmv = c.fairPriceEstimate && c.fairPriceEstimate > 0
          ? Math.round(c.fairPriceEstimate)
          : peerAvg;

        if (!estimatedFmv || estimatedFmv <= c.price) return null;

        const diffJod = estimatedFmv - c.price;
        const discountPct = Math.round((diffJod / estimatedFmv) * 100);
        if (discountPct < 3) return null;

        return {
          id: c.id,
          slug: c.slug,
          title: `${c.brand?.nameAr || ''} ${c.model?.nameAr || ''} ${c.year}`,
          brand: c.brand?.nameAr || '',
          model: c.model?.nameAr || '',
          year: c.year,
          kilometers: c.kilometers,
          price: c.price,
          estimatedFmv,
          potentialProfitJod: diffJod,
          discountPercentage: discountPct,
          city: c.city?.nameAr || 'عمان',
          image: c.images[0]?.url || null,
          daysListed: Math.max(1, Math.round((Date.now() - new Date(c.createdAt).getTime()) / (1000 * 60 * 60 * 24))),
          arbitrageRating:
            discountPct >= 14
              ? 'لقطة نادرة (أقل من السوق)'
              : 'فرصة سعرية أقل من التقييم',
        };
      })
      .filter((d): d is NonNullable<typeof d> => d !== null)
      .sort((a, b) => b.discountPercentage - a.discountPercentage)
      .slice(0, 20);

    return successResponse({
      deals,
      totalScanned: cars.length,
      radarStatus: 'ACTIVE_MONITORING',
    });
  } catch (err: any) {
    return errorResponse(err?.message || 'فشل تشغيل رادار الصفقات', 500);
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAuth(request);
  if (error) return error;

  try {
    const body = await request.json().catch(() => ({}));
    const title = body.title || 'رادار كارس جو: تنبيه جديد';
    const message = body.message || 'تم تفعيل تنبيهات رادار اللقطات الحقيقية بنجاح.';
    const carId = body.carId || '';

    const sentCount = await sendPushToDealers({
      title,
      body: message,
      url: carId ? `/cars/${carId}` : '/cars',
    });

    return successResponse({
      sent: true,
      sentDevicesCount: sentCount,
      message: 'تم إرسال إشعار رادار اللقطات إلى أجهزتك المفعّلة.',
    });
  } catch (err: any) {
    return errorResponse(err?.message || 'فشل إرسال الإشعار', 500);
  }
}
