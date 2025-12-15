import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const accessKey = formData.get("accessKey") as string;
    const secretKey = formData.get("secretKey") as string;
    const bucketName = formData.get("bucketName") as string;

    if (!file || !accessKey || !secretKey || !bucketName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const s3Client = new S3Client({
      endpoint: "https://s3.filebase.com",
      region: "us-east-1",
      credentials: {
        accessKeyId: accessKey,
        secretAccessKey: secretKey,
      },
      forcePathStyle: true,
    });

    const buffer = Buffer.from(await file.arrayBuffer());

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: file.name,
      Body: buffer,
      ContentType: file.type,
    });

    const response = await s3Client.send(command);

    const cid = response.$metadata.httpStatusCode === 200
      ? (response as unknown as { CID?: string }).CID ||
        response.$metadata.requestId
      : null;

    // Filebase returns the CID in the response headers
    // We need to extract it from the raw response
    const metadata = response.$metadata as { cfId?: string; cid?: string };
    const ipfsCid = metadata.cid || (response as { CID?: string }).CID;

    if (!ipfsCid) {
      // If CID is not in metadata, we need to make a HEAD request to get it
      const { HeadObjectCommand } = await import("@aws-sdk/client-s3");
      const headCommand = new HeadObjectCommand({
        Bucket: bucketName,
        Key: file.name,
      });

      const headResponse = await s3Client.send(headCommand);
      const cidFromHead = headResponse.Metadata?.cid;

      if (cidFromHead) {
        return NextResponse.json({
          cid: cidFromHead,
          url: `https://ipfs.filebase.io/ipfs/${cidFromHead}`,
        });
      }

      return NextResponse.json(
        { error: "Upload succeeded but could not retrieve CID. Check your Filebase console." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      cid: ipfsCid,
      url: `https://ipfs.filebase.io/ipfs/${ipfsCid}`,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    );
  }
}
