import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { api, signUp } from './helpers.js';

const photo = () =>
  sharp({ create: { width: 1200, height: 800, channels: 3, background: '#2A5CF2' } })
    .withExif({ IFD0: { Make: 'Doka Camera' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '10/1 36/1 0/1' } })
    .jpeg()
    .toBuffer();

const download = async (url: string) => {
  const response = await fetch(url);
  return { status: response.status, body: Buffer.from(await response.arrayBuffer()) };
};

const upload = async (cookie: string[], file: Buffer, name = 'me.jpg', type = 'image/jpeg') =>
  api()
    .post('/api/v1/me/avatar')
    .set('Cookie', cookie)
    .attach('avatar', file, { filename: name, contentType: type });

describe('avatar', () => {
  it('stores a 512 px WebP without EXIF or GPS and returns a temporary link', async () => {
    const { cookie } = await signUp();
    const response = await upload(cookie, await photo());
    expect(response.status).toBe(200);
    expect(response.body.avatarUrl).toContain('X-Amz-Expires=3600');
    const { status, body } = await download(response.body.avatarUrl);
    expect(status).toBe(200);
    const meta = await sharp(body).metadata();
    expect(meta).toMatchObject({ format: 'webp', width: 512, height: 512 });
    expect(meta.exif).toBeUndefined();
  });

  it('deletes the old photo when a new one is uploaded', async () => {
    const { cookie } = await signUp();
    const first = await upload(cookie, await photo());
    await upload(cookie, await photo());
    expect((await download(first.body.avatarUrl)).status).toBe(404);
  });

  it('removes the photo', async () => {
    const { cookie } = await signUp();
    const uploaded = await upload(cookie, await photo());
    const response = await api().delete('/api/v1/me/avatar').set('Cookie', cookie);
    expect(response.status).toBe(200);
    expect(response.body.avatarUrl).toBeNull();
    expect((await download(uploaded.body.avatarUrl)).status).toBe(404);
  });

  it('rejects a file that only claims to be an image', async () => {
    const { cookie } = await signUp();
    const response = await upload(cookie, Buffer.from('<script>alert(1)</script>'), 'evil.jpg');
    expect(response.status).toBe(415);
    expect(response.body.code).toBe('unsupported_image');
  });

  it('rejects files that are not images', async () => {
    const { cookie } = await signUp();
    const response = await upload(cookie, Buffer.from('hello'), 'notes.txt', 'text/plain');
    expect(response.status).toBe(415);
  });

  it('rejects photos over 8 MB', async () => {
    const { cookie } = await signUp();
    const response = await upload(cookie, Buffer.alloc(9 * 1024 * 1024, 1));
    expect(response.status).toBe(413);
    expect(response.body.code).toBe('too_large');
  });

  it('needs a session', async () => {
    const response = await api()
      .post('/api/v1/me/avatar')
      .attach('avatar', await photo(), 'me.jpg');
    expect(response.status).toBe(401);
  });
});
