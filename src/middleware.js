import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

async function verifyAdminJwt(token, secretStr) {
    if (!token || !secretStr) return null;
    const secret = new TextEncoder().encode(secretStr);
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
    if (!payload || payload.role !== 'admin') {
        return null;
    }
    if (payload.typ && payload.typ !== 'access') {
        return null;
    }
    return payload;
}

export async function middleware(request) {
    const { pathname } = request.nextUrl;
    if (!pathname.startsWith('/admin')) {
        return NextResponse.next();
    }

    const token = request.cookies.get('admin_access_token')?.value;
    const secretStr = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET;

    // Protect all admin routes except login
    if (pathname !== '/admin/login') {
        if (!secretStr) {
            console.error('Missing JWT Secret in middleware');
            return new NextResponse('Server Configuration Error: Missing JWT Secret', { status: 500 });
        }

        if (!token) {
            const url = request.nextUrl.clone();
            url.pathname = '/admin/login';
            return NextResponse.redirect(url);
        }

        try {
            const payload = await verifyAdminJwt(token, secretStr);
            if (!payload) {
                const url = request.nextUrl.clone();
                url.pathname = '/admin/login';
                return NextResponse.redirect(url);
            }
        } catch {
            const url = request.nextUrl.clone();
            url.pathname = '/admin/login';
            return NextResponse.redirect(url);
        }
    }

    // Redirect away from login only if already authenticated as admin
    if (pathname === '/admin/login') {
        if (token && secretStr) {
            try {
                const payload = await verifyAdminJwt(token, secretStr);
                if (payload) {
                    const url = request.nextUrl.clone();
                    url.pathname = '/admin/leads';
                    return NextResponse.redirect(url);
                }
            } catch {
                // Token invalid, allow them to stay on login page
            }
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin/:path*'],
};
