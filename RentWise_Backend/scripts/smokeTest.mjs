import http from "http";
import fs from "fs";
import path from "path";
import assert from "assert";
import app from "../src/app.js";
import connectDB, { disconnectDB } from "../src/database/mongo.js";
import { seedDatabase } from "../src/database/seed.js";
import { generateToken } from "../src/utils/jwt.js";

const run = async () => {
  await connectDB();
  await seedDatabase();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}/api`;

  try {
    // 1. Health
    let res = await fetch(`${base}/health`);
    let json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);

    // 2. OTP Auth
    res = await fetch(`${base}/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: "9876543210", purpose: "login" }),
    });
    json = await res.json();
    assert.strictEqual(res.status, 200);
    const otp = json.data.devOtp || "374912";

    res = await fetch(`${base}/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: "9876543210", otp }),
    });
    json = await res.json();
    assert.strictEqual(res.status, 200);
    const token = json.data.token;
    assert.ok(token, "JWT token should be returned");

    const authHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    // 3. Multipart Media Upload
    const form = new FormData();
    const dummyPng = new Blob([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])], {
      type: "image/png",
    });
    form.append("file", dummyPng, "test-avatar.png");
    res = await fetch(`${base}/media/upload?folder=profile`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    json = await res.json();
    assert.strictEqual(res.status, 201);
    const uploadedPath = path.resolve(process.cwd(), "src", json.data.relativeUrl.slice(1));
    assert.ok(fs.existsSync(uploadedPath), "Uploaded file should exist on disk");
    fs.unlinkSync(uploadedPath);

    // 4. Properties & Search
    res = await fetch(`${base}/properties`);
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(json.data.properties.length >= 4);

    res = await fetch(`${base}/search?q=Baner`);
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(json.data.properties.length >= 1);

    res = await fetch(`${base}/search/popular-areas`);
    assert.strictEqual(res.status, 200);

    res = await fetch(`${base}/search/suggestions?q=Baner`);
    assert.strictEqual(res.status, 200);

    // 5. Rent Score
    res = await fetch(`${base}/rent-score/property/prop-1`);
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(json.data.rentScore > 0);

    res = await fetch(`${base}/rent-score/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cost: { baseRent: 8500, deposit: 0 }, amenities: ["WiFi", "CCTV"], verified: true }),
    });
    assert.strictEqual(res.status, 200);

    // 6. Reviews
    res = await fetch(`${base}/reviews`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ propertyId: "prop-1", rating: 5, comment: "Super clean and transparent!" }),
    });
    assert.strictEqual(res.status, 201);

    res = await fetch(`${base}/reviews/property/prop-1`);
    assert.strictEqual(res.status, 200);

    // 7. Bookmarks & Compare
    res = await fetch(`${base}/bookmarks/toggle`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ propertyId: "prop-3" }),
    });
    assert.strictEqual(res.status, 200);

    // 8. Booking -> Pay -> Agreement Sign & Download
    res = await fetch(`${base}/bookings`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        propertyId: "prop-1",
        intent: "Book Now",
        moveInDate: "01-12-2026",
        roomType: "Single",
        leaseMonths: 11,
      }),
    });
    json = await res.json();
    assert.strictEqual(res.status, 201);
    const bookingId = json.data.id;

    res = await fetch(`${base}/bookings/pay`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ bookingId, paymentMethod: "GPay", totalPaid: 18400 }),
    });
    assert.strictEqual(res.status, 200);

    res = await fetch(`${base}/agreements/sign`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ bookingId, signatureText: "Aarav Kulkarni", policeVerificationRequested: true }),
    });
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.data.agreement.status, "signed");

    res = await fetch(`${base}/agreements/${bookingId}/download`, { headers: authHeaders });
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(json.data.html.includes("RentWise Digital Leave"));

    // 9. Analytics
    res = await fetch(`${base}/analytics/landlord`, { headers: authHeaders });
    assert.strictEqual(res.status, 200);
    res = await fetch(`${base}/analytics/overview`);
    assert.strictEqual(res.status, 200);

    // 10. Verification & Fraud Detection
    res = await fetch(`${base}/verification/submit`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ targetType: "property", targetId: "prop-1" }),
    });
    json = await res.json();
    assert.strictEqual(res.status, 201);
    const verId = json.data.id;

    // 11. Complaints
    res = await fetch(`${base}/complaints`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        propertyId: "prop-1",
        category: "Maintenance",
        title: "AC filter cleaning needed",
        description: "Bedroom AC airflow is low since yesterday.",
        priority: "Medium",
      }),
    });
    json = await res.json();
    assert.strictEqual(res.status, 201);
    const complaintId = json.data.id;

    res = await fetch(`${base}/complaints/${complaintId}/status`, {
      method: "PATCH",
      headers: authHeaders,
      body: JSON.stringify({ status: "Resolved", resolutionNote: "Cleaned by technician" }),
    });
    assert.strictEqual(res.status, 200);

    // 12. Reports
    res = await fetch(`${base}/reports`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ targetType: "property", targetId: "prop-4", reason: "Outdated photo" }),
    });
    assert.strictEqual(res.status, 201);

    res = await fetch(`${base}/reports/summary`, { headers: authHeaders });
    assert.strictEqual(res.status, 200);

    // 13. Admin (requires role=admin)
    res = await fetch(`${base}/admin/dashboard`, { headers: authHeaders });
    assert.strictEqual(res.status, 403, "Non-admin should receive 403");

    const adminToken = generateToken({ id: "admin-1", role: "admin" });
    const adminHeaders = { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` };

    res = await fetch(`${base}/admin/dashboard`, { headers: adminHeaders });
    assert.strictEqual(res.status, 200);

    res = await fetch(`${base}/verification/${verId}/review`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({ decision: "approved", note: "All clear" }),
    });
    assert.strictEqual(res.status, 200);

    // 14. Chats, Roommates, Notifications, Tenants
    for (const ep of ["/chats", "/roommates", "/notifications", "/tenants"]) {
      const r = await fetch(`${base}${ep}`, { headers: authHeaders });
      assert.strictEqual(r.status, 200, `${ep} should return 200`);
    }

    // 15. App Config & Force Update
    res = await fetch(`${base}/app-config/check?platform=android&version=1.0.0&buildNumber=1`);
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.data.updateAvailable, false);
    assert.strictEqual(json.data.forceUpdate, false);

    res = await fetch(`${base}/app-config/android`, {
      method: "PATCH",
      headers: authHeaders,
      body: JSON.stringify({ latestVersion: "1.2.0" }),
    });
    assert.strictEqual(res.status, 403, "Non-admin should not update app config");

    res = await fetch(`${base}/app-config`, { headers: adminHeaders });
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(json.data.configs) && json.data.configs.length >= 2);

    res = await fetch(`${base}/app-config/android`, {
      method: "PATCH",
      headers: adminHeaders,
      body: JSON.stringify({
        latestVersion: "1.2.0",
        minSupportedVersion: "1.1.0",
        forceUpdate: false,
        releaseNotes: ["Faster search", "Improved chat stability"],
      }),
    });
    assert.strictEqual(res.status, 200);

    res = await fetch(`${base}/app-config/check?platform=android&version=1.0.0&buildNumber=1`);
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.data.updateAvailable, true);
    assert.strictEqual(json.data.forceUpdate, true);

    res = await fetch(`${base}/app-config/check?platform=android&version=1.1.0&buildNumber=1`);
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.data.updateAvailable, true);
    assert.strictEqual(json.data.forceUpdate, false);

    res = await fetch(`${base}/app-config/check?platform=android&version=1.2.0&buildNumber=1`);
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.data.updateAvailable, false);

    res = await fetch(`${base}/app-config/android`, {
      method: "PATCH",
      headers: adminHeaders,
      body: JSON.stringify({ forceUpdate: true }),
    });
    assert.strictEqual(res.status, 200);

    res = await fetch(`${base}/app-config/check?platform=android&version=1.1.0&buildNumber=1`);
    json = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.data.forceUpdate, true);

    // Restore seeded defaults so localdb stays clean
    await fetch(`${base}/app-config/android`, {
      method: "PATCH",
      headers: adminHeaders,
      body: JSON.stringify({
        latestVersion: "1.0.0",
        minSupportedVersion: "1.0.0",
        forceUpdate: false,
      }),
    });

    console.log("ALL BACKEND SMOKE TESTS PASSED!");
  } finally {
    await new Promise((resolve) => server.close(() => resolve()));
    await disconnectDB();
  }
};

run().catch((err) => {
  console.error("Smoke test failed:", err);
  process.exit(1);
});
