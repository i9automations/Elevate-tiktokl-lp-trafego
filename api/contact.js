export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { firstName, lastName, email, phone, companyName, revenue, marketplace } = req.body;

  const tags = ['TikTok Shop LP'];
  if (revenue)     tags.push(`Faturamento: ${revenue}`);
  if (marketplace) tags.push(`Marketplace: ${marketplace}`);

  const payload = {
    firstName,
    lastName,
    email,
    phone,
    companyName,
    locationId: process.env.GHL_LOCATION_ID,
    tags,
  };

  try {
    const ghlRes = await fetch('https://services.leadconnectorhq.com/contacts/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GHL_API_KEY}`,
        'Version': '2021-07-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!ghlRes.ok) {
      const text = await ghlRes.text();
      return res.status(500).json({ error: text });
    }

    const data = await ghlRes.json();
    return res.status(200).json({ success: true, id: data.contact?.id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
