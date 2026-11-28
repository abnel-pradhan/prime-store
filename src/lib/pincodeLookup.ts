export interface PincodeDetails {
  pincode: string;
  state: string;
  city: string;
  areas: string[];
}

export async function lookupIndianPincode(
  pincode: string
): Promise<PincodeDetails | null> {
  const cleaned = pincode.trim();
  if (!/^[1-9][0-9]{5}$/.test(cleaned)) return null;

  const res = await fetch(`https://api.postalpincode.in/pincode/${cleaned}`);
  if (!res.ok) return null;

  const data = await res.json();
  const entry = data?.[0];

  if (entry?.Status !== 'Success' || !Array.isArray(entry.PostOffice)) {
    return null;
  }

  const offices = entry.PostOffice as Array<{
    Name: string;
    District: string;
    State: string;
  }>;

  return {
    pincode: cleaned,
    state: offices[0].State,
    city: offices[0].District,
    areas: Array.from(new Set(offices.map((o) => o.Name))),
  };
}