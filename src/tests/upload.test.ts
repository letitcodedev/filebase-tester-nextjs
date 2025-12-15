import { describe, it, expect, beforeAll } from "vitest";
import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { config } from "dotenv";

// Load .env.local
config({ path: ".env.local" });

const accessKey = process.env.FILEBASE_KEY!;
const secretKey = process.env.FILEBASE_SECRET!;
const bucketName = process.env.FILEBASE_BUCKET_NAME!;

describe("Filebase Upload API", () => {
  let s3Client: S3Client;
  let uniqueFileName: string;

  beforeAll(() => {
    // Validate env vars
    if (!accessKey || !secretKey || !bucketName) {
      throw new Error(
        "Missing env vars. Create .env.local with FILEBASE_KEY, FILEBASE_SECRET, FILEBASE_BUCKET_NAME"
      );
    }

    s3Client = new S3Client({
      endpoint: "https://s3.filebase.com",
      region: "us-east-1",
      credentials: {
        accessKeyId: accessKey,
        secretAccessKey: secretKey,
      },
      forcePathStyle: true,
    });

    // Generate unique filename with timestamp and random string
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 10);
    uniqueFileName = `test-upload-${timestamp}-${randomStr}.txt`;
  });

  it("should upload a file, verify it exists, and delete it", async () => {
    const testContent = "Hello from Filebase Tester! " + new Date().toISOString();
    const buffer = Buffer.from(testContent, "utf-8");

    console.log(`Testing with bucket: ${bucketName}`);
    console.log(`Uploading file: ${uniqueFileName}`);

    // 1. Upload the file
    const putCommand = new PutObjectCommand({
      Bucket: bucketName,
      Key: uniqueFileName,
      Body: buffer,
      ContentType: "text/plain",
    });

    const putResponse = await s3Client.send(putCommand);
    expect(putResponse.$metadata.httpStatusCode).toBe(200);
    console.log(`Upload complete: ${uniqueFileName}`);

    // 2. Verify file exists with HeadObject
    const headCommand = new HeadObjectCommand({
      Bucket: bucketName,
      Key: uniqueFileName,
    });

    const headResponse = await s3Client.send(headCommand);
    expect(headResponse.$metadata.httpStatusCode).toBe(200);
    expect(headResponse.ContentLength).toBe(buffer.length);

    // Get CID from metadata if available
    const cid = headResponse.Metadata?.cid;
    if (cid) {
      console.log(`IPFS CID: ${cid}`);
      console.log(`IPFS URL: https://ipfs.filebase.io/ipfs/${cid}`);
    }

    // 3. Delete the file
    const deleteCommand = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: uniqueFileName,
    });

    const deleteResponse = await s3Client.send(deleteCommand);
    expect(deleteResponse.$metadata.httpStatusCode).toBe(204);
    console.log(`Deleted: ${uniqueFileName}`);

    // 4. Verify file is deleted (should throw 404)
    try {
      await s3Client.send(headCommand);
      // If we get here, file still exists (unexpected)
      expect.fail("File should have been deleted");
    } catch (error: unknown) {
      // Expected: file not found
      const err = error as { $metadata?: { httpStatusCode?: number }; name?: string };
      expect(err.name === "NotFound" || err.$metadata?.httpStatusCode === 404).toBe(true);
      console.log("Verified: file successfully deleted");
    }
  }, 60000); // 60 second timeout for network operations
});
