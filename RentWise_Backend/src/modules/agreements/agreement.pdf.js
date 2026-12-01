export const generateAgreementDocument = (agreement) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>RentWise Leave &amp; License Agreement - ${agreement.id}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1e293b; max-width: 720px; margin: 32px auto; line-height: 1.6; }
    h1 { color: #0f766e; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
    .meta { background: #f8fafc; padding: 16px; border-radius: 8px; margin: 16px 0; }
    .sig { margin-top: 24px; padding: 16px; border: 1px dashed #0f766e; border-radius: 8px; }
  </style>
</head>
<body>
  <h1>RentWise Digital Leave &amp; License Agreement</h1>
  <p><strong>Agreement ID:</strong> ${agreement.id} &nbsp;|&nbsp; <strong>Booking ID:</strong> ${agreement.bookingId}</p>
  <div class="meta">
    <p><strong>Tenant:</strong> ${agreement.tenantName || "Verified Resident"}</p>
    <p><strong>Licensor / Owner:</strong> ${agreement.ownerName || "Verified Property Owner"}</p>
    <p><strong>Premises:</strong> ${agreement.propertyTitle}, ${agreement.locality}</p>
    <p><strong>Room Type:</strong> ${agreement.roomType}</p>
    <p><strong>Commencement Date:</strong> ${agreement.moveInDate}</p>
    <p><strong>Duration:</strong> ${agreement.leaseMonths} Months</p>
    <p><strong>Monthly Rent:</strong> ₹${agreement.monthlyRent}</p>
    <p><strong>Refundable Security Deposit:</strong> ₹${agreement.securityDeposit}</p>
    <p><strong>Police Verification Requested:</strong> ${agreement.policeVerificationRequested ? "Yes" : "No"}</p>
  </div>
  <p>Both parties agree to the standard notice period, transparent utility billing, and deposit refund terms verified through RentWise.</p>
  <div class="sig">
    <p><strong>Digitally Signed By:</strong> ${agreement.signatureText || "Pending"}</p>
    <p><strong>Signed At:</strong> ${agreement.signedAt || "Pending"} &nbsp;|&nbsp; <strong>Audit IP:</strong> ${agreement.ipAddress || "127.0.0.1"}</p>
  </div>
</body>
</html>`;

  return {
    agreementId: agreement.id,
    bookingId: agreement.bookingId,
    filename: `RentWise-Agreement-${agreement.bookingId}.html`,
    mimeType: "text/html",
    html,
  };
};
