import ImageKit from '@imagekit/nodejs';

export const isImageKitConfigured = () => {
  const pub = process.env.IMAGEKIT_PUBLIC_KEY?.trim();
  const priv = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  const endpoint = process.env.IMAGEKIT_URL_ENDPOINT?.trim();

  if (!pub || !priv || !endpoint) return false;
  if (pub.startsWith('your_') || priv.startsWith('your_') || endpoint.includes('your_imagekit_id')) {
    return false;
  }
  return true;
};

export const getImageKitClient = () => {
  if (!isImageKitConfigured()) {
    const err = new Error(
      'ImageKit is not configured. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT in server/.env.'
    );
    err.statusCode = 503;
    throw err;
  }

  return new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY.trim(),
  });
};

export const getImageKitUploadAuth = () => {
  const client = getImageKitClient();
  const params = client.helper.getAuthenticationParameters();
  return {
    ...params,
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY.trim(),
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT.trim(),
  };
};

export const safeDeleteImageKitFile = async (fileId) => {
  if (!fileId || !isImageKitConfigured()) return;
  try {
    const client = getImageKitClient();
    await client.files.delete(fileId);
  } catch (err) {
    console.warn(`ImageKit file cleanup skipped (${fileId}):`, err.message);
  }
};
