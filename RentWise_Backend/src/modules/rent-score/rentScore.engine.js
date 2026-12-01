export const getScoreLabel = (score) => {
  if (score >= 85) return "Excellent Value";
  if (score >= 70) return "Good Value";
  if (score >= 55) return "Fair";
  return "Below Avg";
};

export const calculateRentScore = (property = {}) => {
  const cost = property.cost || {};
  const baseRent = Number(cost.baseRent ?? property.rent ?? 9000);
  const electricity = Number(cost.electricityEstimate ?? 500);
  const maintenance = Number(cost.maintenance ?? 0);
  const wifi = Number(cost.wifi ?? 0);
  const waterAndGen = Number(cost.waterAndGenerator ?? 0);
  const deposit = Number(cost.deposit ?? 0);
  const tenancyMonths = Number(cost.tenancyMonths ?? 11) || 11;
  const depositBurden = Math.round(deposit / tenancyMonths);
  const totalMonthlyOutgoing =
    Number(cost.totalMonthlyOutgoing) ||
    baseRent + electricity + maintenance + wifi + waterAndGen + depositBurden;

  const amenities = Array.isArray(property.amenities) ? property.amenities : [];
  const reviews = Array.isArray(property.reviews) ? property.reviews : [];
  const rating = Number(property.rating || 4.3);

  const price = Math.max(40, Math.min(98, Math.round(108 - totalMonthlyOutgoing / 270)));
  const amenitiesScore = Math.max(50, Math.min(98, 54 + amenities.length * 6));
  const safety = Math.max(
    55,
    Math.min(
      98,
      68 +
        (amenities.includes("CCTV") ? 10 : 0) +
        (property.verified ? 10 : 0) +
        (property.videoWalkthrough ? 8 : 0)
    )
  );
  const reviewsScore = Math.max(
    45,
    Math.min(98, Math.round(rating * 18 + Math.min(8, reviews.length * 2)))
  );

  const rentScore = Math.round((price + amenitiesScore + safety + reviewsScore) / 4);

  return {
    rentScore,
    label: getScoreLabel(rentScore),
    scoreBreakdown: {
      price,
      amenities: amenitiesScore,
      safety,
      reviews: reviewsScore,
    },
    trueMonthlyCost: totalMonthlyOutgoing,
  };
};
