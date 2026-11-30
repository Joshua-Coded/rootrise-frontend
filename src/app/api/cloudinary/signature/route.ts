import { NextResponse } from "next/server";
import { generateSignature, isCloudinaryConfigured } from "../../../../../lib/cloudinary/config";

// app/api/cloudinary/signature/route.ts

export async function GET() {
  if (!isCloudinaryConfigured()) {
    return NextResponse.json({ error: 'Document upload is not configured on this server' }, { status: 503 });
  }
  try {
    return NextResponse.json(generateSignature());
  } catch (error) {
    console.error('Signature generation failed:', error);
    return NextResponse.json({ error: 'Failed to generate signature' }, { status: 500 });
  }
}
