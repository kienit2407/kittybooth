import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

let client: S3Client | undefined;
function config() {
  const { R2_ACCOUNT_ID: account, R2_COMMUNITY_BUCKET_NAME: bucket, R2_COMMUNITY_ACCESS_KEY_ID: accessKeyId, R2_COMMUNITY_SECRET_ACCESS_KEY: secretAccessKey } = process.env;
  if (!account || !bucket || !accessKeyId || !secretAccessKey || bucket === process.env.R2_BUCKET_NAME || bucket === process.env.R2_QR_BUCKET_NAME) throw new Error("Community private storage is not configured");
  client ??= new S3Client({ region: "auto", endpoint: `https://${account}.r2.cloudflarestorage.com`, credentials: { accessKeyId, secretAccessKey }, requestChecksumCalculation: "WHEN_REQUIRED" });
  return { client, bucket };
}
const keyOf = (id: string, thumb: boolean) => `community/${id}/${thumb ? "thumb" : "image"}.webp`;
export async function putCommunityImage(id: string, thumb: boolean, buffer: Buffer) {
  const key = keyOf(id, thumb);
  const { client, bucket } = config();
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: buffer, ContentType: "image/webp", CacheControl: "private, no-store" }));
}
export async function getCommunityImage(id: string, thumb: boolean): Promise<Uint8Array | null> {
  const key = keyOf(id, thumb);
  const { client, bucket } = config();
  try { const object = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key })); return await object.Body?.transformToByteArray() ?? null; }
  catch (err) { if ((err as { name?: string }).name === "NoSuchKey") return null; throw err; }
}
export async function deleteCommunityImages(id: string) {
  await Promise.all([false, true].map(async thumb => {
    const key = keyOf(id, thumb);
    const { client, bucket } = config();
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  }));
}
