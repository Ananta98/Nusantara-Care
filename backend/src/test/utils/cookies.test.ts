import { describe, expect, it } from 'vitest';
import { buildAuthCookieOptions } from '../../utils/cookies.js';

describe('buildAuthCookieOptions', () => {
  it('selalu mengaktifkan httpOnly dan path root', () => {
    const devOptions = buildAuthCookieOptions({
      NODE_ENV: 'development',
      COOKIE_SAME_SITE: 'lax',
    });

    expect(devOptions.httpOnly).toBe(true);
    expect(devOptions.secure).toBe(false);
    expect(devOptions.sameSite).toBe('lax');
    expect(devOptions.path).toBe('/');
  });

  it('mengaktifkan secure di production atau saat SameSite none', () => {
    const prodOptions = buildAuthCookieOptions({
      NODE_ENV: 'production',
      COOKIE_SAME_SITE: 'lax',
    });
    const crossSiteOptions = buildAuthCookieOptions({
      NODE_ENV: 'development',
      COOKIE_SAME_SITE: 'none',
    });

    expect(prodOptions.secure).toBe(true);
    expect(crossSiteOptions.secure).toBe(true);
  });
});
