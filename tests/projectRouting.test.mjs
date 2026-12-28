import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const PORT = 3099;
const BASE_URL = `http://127.0.0.1:${PORT}`;

async function waitForServer(timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/projects`);
      if (res.status === 200) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('Timed out waiting for Next.js server');
}

test('Frontend /projects/[slug] dynamic DB routing, 404 handling, metadata, carpet/SBU, and unverified badges', async () => {
  const proc = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)], {
    cwd: process.cwd(),
    stdio: 'ignore',
  });

  try {
    await waitForServer();

    // 1. Database-only slug: mangalam-aero-vista
    const mRes = await fetch(`${BASE_URL}/projects/mangalam-aero-vista`);
    assert.equal(mRes.status, 200);
    const mHtml = await mRes.text();
    assert.match(mHtml, /Mangalam Aero Vista/);
    assert.match(mHtml, /https:\/\/www\.dholeraplatform\.com\/projects\/mangalam-aero-vista/);
    assert.match(mHtml, /Unverified Listing/);
    assert.match(mHtml, /Pending Verification/);
    assert.match(mHtml, /Unavailable \/ Price on Request/);
    assert.match(mHtml, /148\.53–198\.36 sq\. yd\. carpet/);
    assert.match(mHtml, /242–323 sq\. yd\. SBU/);
    assert.match(mHtml, /Multipurpose Use NA/);
    assert.match(mHtml, /Residential Use NA/);
    assert.match(mHtml, /Verification Evidence/);
    assert.match(mHtml, /Not Yet Independently Verified/);
    assert.match(mHtml, /Pending Independent Review/);
    assert.match(mHtml, /project-buyer-enquiry/);
    assert.match(mHtml, /does not confirm current plot availability/);
    assert.doesNotMatch(mHtml, /"lowPrice":1850000/);

    // 2. All 4 existing static project URLs remain 200 OK
    const staticSlugs = [
      'dholera-tp2-smart-residency',
      'activation-area-commercial-hub',
      'tp1-expressway-logistics-park',
      'final-dholera-report',
    ];
    for (const slug of staticSlugs) {
      const sRes = await fetch(`${BASE_URL}/projects/${slug}`);
      assert.equal(sRes.status, 200, `Expected 200 for ${slug}`);
      const sHtml = await sRes.text();
      assert.match(sHtml, new RegExp(`https://www\\.dholeraplatform\\.com/projects/${slug}`));
    }

    // 3. Unknown slug & invalid slug return real HTTP 404
    const notFoundRes = await fetch(`${BASE_URL}/projects/non-existent-dholera-project-999`);
    assert.equal(notFoundRes.status, 404);

    const invalidSlugRes = await fetch(`${BASE_URL}/projects/invalid$slug!`);
    assert.equal(invalidSlugRes.status, 404);
  } finally {
    proc.kill('SIGKILL');
  }
});
