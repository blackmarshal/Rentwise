const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const generateAgreementDocument = (agreement) => {
  const safeId = escapeHtml(agreement.id);
  const safeBookingId = escapeHtml(agreement.bookingId);
  const safeTenant = escapeHtml(agreement.tenantName || "Verified Resident");
  const safeOwner = escapeHtml(agreement.ownerName || "Verified Property Owner");
  const safeProperty = escapeHtml(agreement.propertyTitle);
  const safeLocality = escapeHtml(agreement.locality);
  const safeRoomType = escapeHtml(agreement.roomType);
  const safeMoveIn = escapeHtml(agreement.moveInDate);
  const safeLeaseMonths = escapeHtml(agreement.leaseMonths);
  const safeRent = escapeHtml(agreement.monthlyRent);
  const safeDeposit = escapeHtml(agreement.securityDeposit);
  const safeSignature = escapeHtml(agreement.signatureText || "Pending");
  const safeSignedAt = escapeHtml(agreement.signedAt || "Pending");
  const safeIp = escapeHtml(agreement.ipAddress || "127.0.0.1");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>RentWise Leave &amp; License Agreement - ${safeId}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1e293b; max-width: 720px; margin: 32px auto; line-height: 1.6; }
    h1 { color: #0f766e; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
    .meta { background: #f8fafc; padding: 16px; border-radius: 8px; margin: 16px 0; }
    .sig { margin-top: 24px; padding: 16px; border: 1px dashed #0f766e; border-radius: 8px; }
  </style>
</head>
<body>
  <h1>RentWise Digital Leave &amp; License Agreement</h1>
  <p><strong>Agreement ID:</strong> ${safeId} &nbsp;|&nbsp; <strong>Booking ID:</strong> ${safeBookingId}</p>
  <div class="meta">
    <p><strong>Tenant:</strong> ${safeTenant}</p>
    <p><strong>Licensor / Owner:</strong> ${safeOwner}</p>
    <p><strong>Premises:</strong> ${safeProperty}, ${safeLocality}</p>
    <p><strong>Room Type:</strong> ${safeRoomType}</p>
    <p><strong>Commencement Date:</strong> ${safeMoveIn}</p>
    <p><strong>Duration:</strong> ${safeLeaseMonths} Months</p>
    <p><strong>Monthly Rent:</strong> ₹${safeRent}</p>
    <p><strong>Refundable Security Deposit:</strong> ₹${safeDeposit}</p>
    <p><strong>Police Verification Requested:</strong> ${agreement.policeVerificationRequested ? "Yes" : "No"}</p>
  </div>
  <p>Both parties agree to the standard notice period, transparent utility billing, and deposit refund terms verified through RentWise.</p>
  <div class="sig">
    <p><strong>Digitally Signed By:</strong> ${safeSignature}</p>
    <p><strong>Signed At:</strong> ${safeSignedAt} &nbsp;|&nbsp; <strong>Audit IP:</strong> ${safeIp}</p>
  </div>
</body>
</html>`;

  return {
    agreementId: agreement.id,
    bookingId: agreement.bookingId,
    filename: `RentWise-Agreement-${String(agreement.bookingId || "doc").replace(/[^a-zA-Z0-9_-]/g, "")}.html`,
    mimeType: "text/html",
    html,
  };
};
