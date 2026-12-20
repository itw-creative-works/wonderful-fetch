// Node-only module: every import is lazy, so a browser page never loads one.
// package.json's `browser` map must name each of them, or a browser bundler fails on it.

export async function handleDownload(res, options) {
  const { Readable } = await import('stream');
  const { default: jetpack } = await import('fs-jetpack');
  const { default: mime } = await import('mime-types');
  const { default: path } = await import('path');

  return new Promise(function (resolve, reject) {
    // Get content type and determine extension
    const type = res.headers.get('content-type');
    const ext = (mime.extension(type) || '')
      .replace('jpeg', 'jpg');

    // Create directory if it doesn't exist
    if (!jetpack.exists(options.download)) {
      const dir = path.dirname(options.download);
      jetpack.dir(dir);
    }

    // Add extension if there isn't one
    const existingExt = path.extname(options.download);
    if (!existingExt) {
      options.download += `.${ext}`;
    }

    // Convert web ReadableStream to Node stream
    const nodeStream = Readable.fromWeb(res.body);

    // Stream response to file
    const fileStream = jetpack.createWriteStream(options.download);
    nodeStream.pipe(fileStream);

    nodeStream.on('error', function (e) {
      reject(new Error(`Failed to download: ${e}`));
    });

    fileStream.on('finish', function () {
      resolve({
        res: res,
        path: options.download,
      });
    });
  });
}
