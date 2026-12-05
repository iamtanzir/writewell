# Writewell on iPhone and iPad

## Install now (free, no App Store)

1. Open the Writewell website in **Safari**.
2. Tap the **Share** button.
3. Tap **Add to Home Screen** → **Add**.

Writewell now opens full-screen from your home screen like a normal app.

## Downloadable IPA

The release includes `Writewell-iOS.ipa`, an unsigned native WebView app for
iPhone and iPad (iOS 15+). It cannot be installed by simply tapping the file.
Use AltStore or Sideloadly to sign and install it with your own Apple ID;
free personal signing typically requires renewal after seven days.
Safari home-screen installation above needs no signing or renewal.

## Build on a Mac

With Xcode installed, run `bash scripts/build-standalone.sh`, then
`bash scripts/build-ios.sh`. The output is `release/ios/Writewell-iOS.ipa`.
App Store distribution requires Apple Developer membership, signing,
and Apple's review; an unsigned IPA is not an App Store release.
