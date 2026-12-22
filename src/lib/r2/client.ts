import { S3Client } from "@aws-sdk/client-s3";
import { getR2Config } from "@/lib/env";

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
