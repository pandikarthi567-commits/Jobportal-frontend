export const toRadians = (value) => (value * Math.PI) / 180;

export const getDistanceInKm = (lat1, lon1, lat2, lon2) => {
  const a1 = Number(lat1);
  const o1 = Number(lon1);
  const a2 = Number(lat2);
  const o2 = Number(lon2);

  if (
    Number.isNaN(a1) ||
    Number.isNaN(o1) ||
    Number.isNaN(a2) ||
    Number.isNaN(o2)
  ) {
    return null;
  }

  const earthRadiusKm = 6371;

  const dLat = toRadians(a2 - a1);
  const dLon = toRadians(o2 - o1);

  const calc =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(a1)) *
      Math.cos(toRadians(a2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(calc), Math.sqrt(1 - calc));

  return earthRadiusKm * c;
};

export const getJobCoordinates = (job) => {
  const lat =
    job?.latitude ??
    job?.lat ??
    job?.locationCoordinates?.latitude ??
    job?.locationCoordinates?.lat ??
    job?.coordinates?.latitude ??
    job?.coordinates?.lat;

  const lng =
    job?.longitude ??
    job?.lng ??
    job?.lon ??
    job?.locationCoordinates?.longitude ??
    job?.locationCoordinates?.lng ??
    job?.coordinates?.longitude ??
    job?.coordinates?.lng;

  return {
    latitude: lat,
    longitude: lng,
  };
};

export const isJobWithinDistance = (job, userCoords, distanceRange) => {
  if (!distanceRange || !userCoords?.latitude || !userCoords?.longitude) {
    return true;
  }

  const { latitude, longitude } = getJobCoordinates(job);

  if (
    latitude === undefined ||
    latitude === null ||
    longitude === undefined ||
    longitude === null
  ) {
    return false;
  }

  const distance = getDistanceInKm(
    userCoords.latitude,
    userCoords.longitude,
    latitude,
    longitude
  );

  if (distance === null) return false;

  if (distanceRange === "20+") {
    return distance > 20;
  }

  return distance <= Number(distanceRange);
};