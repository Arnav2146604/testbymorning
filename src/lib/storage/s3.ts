import AWS from "aws-sdk";
import { saveLocalFile, deleteLocalFile, readLocalFile } from "./local";

const hasS3 = !!(
  process.env.AWS_ACCESS_KEY_ID &&
  process.env.AWS_SECRET_ACCESS_KEY &&
  process.env.AWS_S3_BUCKET
);

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || "ap-south-1",
});

const BUCKET = process.env.AWS_S3_BUCKET || "hiredbymorning-uploads";

export async function uploadFile(
  buffer: Buffer,
  key: string,
  contentType: string
): Promise<string> {
  if (!hasS3) {
    return saveLocalFile(buffer, key);
  }

  const params: AWS.S3.PutObjectRequest = {
    Bucket: BUCKET,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    ACL: "private",
  };

  await s3.upload(params).promise();
  return `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

export async function getSignedUrl(
  key: string,
  expiresIn: number = 3600
): Promise<string> {
  if (!hasS3) {
    // Local files are served directly
    return key.startsWith("/uploads/") ? key : `/uploads/${key}`;
  }
  return s3.getSignedUrlPromise("getObject", {
    Bucket: BUCKET,
    Key: key,
    Expires: expiresIn,
  });
}

export async function deleteFile(key: string): Promise<void> {
  if (!hasS3) {
    await deleteLocalFile(key);
    return;
  }
  await s3.deleteObject({ Bucket: BUCKET, Key: key }).promise();
}

export async function downloadFile(key: string): Promise<Buffer> {
  if (!hasS3) {
    return readLocalFile(key);
  }
  const result = await s3.getObject({ Bucket: BUCKET, Key: key }).promise();
  return result.Body as Buffer;
}

export function generateResumeKey(userId: string, fileName: string): string {
  const timestamp = Date.now();
  const sanitized = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
  return `resumes_${userId}_${timestamp}-${sanitized}`;
}

export function generateTailoredKey(userId: string, tailoredId: string): string {
  return `tailored_${userId}_${tailoredId}.pdf`;
}

export default s3;
