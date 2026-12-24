import { S3Client } from "@aws-sdk/client-s3";
import { getQrR2Config, getR2Config } from "@/lib/env";

let cachedClient: S3Client | null = null;

export function getR2Client(): S3Client {
  if (!cachedClient) {
    const { accountId, accessKeyId, secretAccessKey } = getR2Config();
    cachedClient = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  return cachedClient;
}


let qrClient: S3Client | null = null;

export function getQrR2Client(): S3Client {
  if (!qrClient) {
    const config = getQrR2Config();
    qrClient = new S3Client({
      region: "auto",
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
      requestChecksumCalculation: "WHEN_REQUIRED",
    });
  }
  return qrClient;
}
