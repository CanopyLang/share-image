// canopy/share-image — external FFI shim.
//
// IMPORTANT: src/ShareImage.can does NOT `foreign import` this file. Every native call it
// makes goes through `Native.Module` (canopy/native's external/native-module.js): the
// generic __canopy_call ABI, module "ShareImage", method image. The REAL work lives in the
// host module:
//   • Android: com.canopyhost.modules.ShareImageModule  (bake to cache + FileProvider +
//              Intent.ACTION_SEND chooser, using the blob bridge)
//   • iOS:     the "ShareImage" NativeModule (UIActivityViewController + CGImage<->Blob)
//
// So this file is a THIN companion, kept for two reasons:
//   1. It documents, in one place, the JSON wire shapes the host module must speak — the
//      contract the ShareImageModule.java <-> ShareImage.can pair agree on.
//   2. It provides the Node TEST-HARNESS mock so `canopy/share-image`'s pure logic can be
//      exercised off-device. On Hermes `module` is undefined and this whole block is
//      skipped — the package behaves as if absent.
//
// THE WIRE CONTRACT (host module "ShareImage"):
//   image   args {image:<handle>} -> {outcome:"presented"|"dismissed"}
// Binary NEVER appears here: only the int handle + JSON. The handle names a Blob in the
// native BlobRegistry (canopy/native host/shared/cpp/CanopyBlobs.h); the host reads it with
// CanopyBlobs.nativeBlobGetBitmap, bakes a JPEG/PNG to the cache dir, hands the file to a
// FileProvider content:// uri, and launches an ACTION_SEND chooser. The handle is NOT
// consumed (no release) — the caller releases it.

// ----------------------------------------------------------------------------
// Node test-harness mock. Registers an in-memory "ShareImage" module on the same
// mock-native bus the canopy/native harness installs, so ShareImage.image resolves without
// a device. The shapes match the wire contract above so the Canopy decoders are exercised
// for real.
// ----------------------------------------------------------------------------

function _ShareImage_installMock(bus) {
    // `bus` is harness/mock-native-modules.js's registry: bus.register(name, handler) where
    // handler(method, args, resolve) and resolve(errJson, resultJson) mirrors __canopy_resolve.
    bus.register('ShareImage', function (method, args, resolve) {
        try {
            switch (method) {
                case 'image':
                    return resolve('', JSON.stringify({ outcome: 'presented' }));
                default:
                    return resolve(JSON.stringify({ code: 'module_not_found', message: 'ShareImage.' + method }), '');
            }
        } catch (e) {
            return resolve(JSON.stringify({ code: 'rejected', message: String(e) }), '');
        }
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { installMock: _ShareImage_installMock };
}
