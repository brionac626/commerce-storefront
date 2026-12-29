import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const FORWARD_REQUEST_HEADERS = [
  'authorization',
  'content-type',
  'accept',
  'idempotency-key',
  'x-request-id',
];

const FORWARD_RESPONSE_HEADERS = [
  'content-type',
  'cache-control',
  'x-request-id',
];

function getUpstreamBaseUrl(): string {
  return (process.env.INTERNAL_API_BASE_URL || 'http://127.0.0.1:8080').replace(/\/+$/, '');
}

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { path } = await context.params;
  const upstreamBase = getUpstreamBaseUrl();
  const targetPath = path.map((seg) => encodeURIComponent(seg)).join('/');
  const targetUrl = `${upstreamBase}/api/v1/${targetPath}${req.nextUrl.search}`;

  const headers = new Headers();
  for (const name of FORWARD_REQUEST_HEADERS) {
    const val = req.headers.get(name);
    if (val) headers.set(name, val);
  }

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  const body = hasBody ? await req.arrayBuffer() : undefined;

  try {
    const upstreamResp = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: hasBody && body && body.byteLength > 0 ? body : undefined,
      cache: 'no-store',
    });

    const respHeaders = new Headers();
    for (const name of FORWARD_RESPONSE_HEADERS) {
      const val = upstreamResp.headers.get(name);
      if (val) respHeaders.set(name, val);
    }

    const respBody = upstreamResp.status === 204 ? null : await upstreamResp.arrayBuffer();
    return new NextResponse(respBody, {
      status: upstreamResp.status,
      headers: respHeaders,
    });
  } catch (err) {
    return NextResponse.json(
      {
        type: 'https://commerce.local/problems/upstream-unavailable',
        title: 'Upstream API Unavailable',
        status: 502,
        detail: err instanceof Error ? err.message : 'Unable to reach commerce-core upstream',
      },
      { status: 502 },
    );
  }
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}
export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}
export async function PUT(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}
