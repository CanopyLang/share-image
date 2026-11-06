# Changelog — canopy/share-image

## Unreleased

- Android: the chooser receiver is registered with the flags overload of `registerReceiver`
  only on API 26+ (it threw `NoSuchMethodError` on Android 7, minSdk 24), found by the host's
  NewApi lint gate (canopy/native).

## 2.0.0

- `ShareImage.image` takes a `Native.Blob.Image` (canopy/native 0.2.0), the shared image handle
  (CONSOLIDATION W2-6), instead of a raw `Int`.
- Android encodes through the shared `CanopyBlobs.compressTo`; an unknown handle fails with
  `rejected`.
- Requires canopy/native 0.2.0+.

**Migration:** `ShareImage.image (X.handleToInt h) toMsg` becomes `ShareImage.image h toMsg`.
