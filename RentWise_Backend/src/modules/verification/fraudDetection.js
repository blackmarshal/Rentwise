export const analyzeListingRisk = (property = {}) => {
  const flags = [];
  let riskScore = 0;

  const baseRent = Number(property.cost?.baseRent ?? property.rent ?? 0);
  const deposit = Number(property.cost?.deposit ?? property.deposit ?? 0);
  const photos = Array.isArray(property.photos) ? property.photos : [];

  if (baseRent > 0 && baseRent < 2500) {
    flags.push("Suspiciously low monthly rent compared to market baseline");
    riskScore += 35;
  }
  if (baseRent > 0 && deposit > baseRent * 4) {
    flags.push("Excessive security deposit (>4x monthly rent)");
    riskScore += 25;
  }
  if (photos.length === 0) {
    flags.push("No property photos provided");
    riskScore += 25;
  }
  if (!property.address || String(property.address).trim().length < 6) {
    flags.push("Incomplete street address");
    riskScore += 15;
  }

  return {
    riskScore: Math.min(100, riskScore),
    flags,
    recommendedStatus: riskScore >= 50 ? "rejected" : riskScore === 0 ? "approved" : "pending",
  };
};

export const analyzeUserVerification = (user = {}, documentUrls = []) => {
  const flags = [];
  let riskScore = 0;

  if (!user.isPhoneVerified) {
    flags.push("Phone number not OTP-verified");
    riskScore += 40;
  }
  if (!Array.isArray(documentUrls) || documentUrls.length === 0) {
    flags.push("No KYC ID document uploaded");
    riskScore += 30;
  }

  return {
    riskScore: Math.min(100, riskScore),
    flags,
    recommendedStatus: riskScore >= 50 ? "rejected" : riskScore === 0 ? "approved" : "pending",
  };
};
