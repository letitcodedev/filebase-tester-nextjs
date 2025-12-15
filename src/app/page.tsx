"use client";

import { useState, useEffect, FormEvent } from "react";

const STORAGE_KEY = "filebase-credentials";

export default function Home() {
  const [accessKey, setAccessKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [bucketName, setBucketName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ cid: string; url: string } | null>(
    null
  );
  const [error, setError] = useState("");

  // Load saved credentials from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const { accessKey, secretKey, bucketName } = JSON.parse(saved);
        if (accessKey) setAccessKey(accessKey);
        if (secretKey) setSecretKey(secretKey);
        if (bucketName) setBucketName(bucketName);
      } catch {
        // Ignore invalid JSON
      }
    }
  }, []);

  // Save credentials to localStorage when they change
  useEffect(() => {
    if (accessKey || secretKey || bucketName) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ accessKey, secretKey, bucketName })
      );
    }
  }, [accessKey, secretKey, bucketName]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a file");
      return;
    }

    setUploading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("accessKey", accessKey);
    formData.append("secretKey", secretKey);
    formData.append("bucketName", bucketName);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-center mb-2">Filebase Tester</h1>
      <p className="text-gray-600 text-center mb-6">
        Test your Filebase IPFS uploads
      </p>

      <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-6 text-sm">
        Don&apos;t have a Filebase account?{" "}
        <a
          href="https://console.filebase.com/signup?ref=21e5929bf026"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline"
        >
          Sign up here
        </a>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">
            Filebase Access Key
          </label>
          <input
            type="text"
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
            required
            className="w-full border rounded px-3 py-2"
            placeholder="Your FILEBASE_KEY"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Filebase Secret Key
          </label>
          <input
            type="password"
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            required
            className="w-full border rounded px-3 py-2"
            placeholder="Your FILEBASE_SECRET"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Bucket Name</label>
          <input
            type="text"
            value={bucketName}
            onChange={(e) => setBucketName(e.target.value)}
            required
            className="w-full border rounded px-3 py-2"
            placeholder="Your FILEBASE_BUCKET_NAME"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">File</label>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
            className="w-full border rounded px-3 py-2 bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-blue-300"
        >
          {uploading ? "Uploading..." : "Upload to IPFS"}
        </button>
      </form>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
          <p className="font-medium text-green-800 mb-2">Upload Successful!</p>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium">CID:</span>{" "}
              <code className="bg-gray-100 px-1 rounded">{result.cid}</code>
            </p>
            <p>
              <span className="font-medium">IPFS URL:</span>{" "}
              <a
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline break-all"
              >
                {result.url}
              </a>
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
