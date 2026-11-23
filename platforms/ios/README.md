# Writewell on iPhone and iPad

## Install now (free, no App Store)

1. Open the Writewell website in **Safari**.
2. Tap the **Share** button.
3. Tap **Add to Home Screen** → **Add**.

Writewell now opens full-screen from your home screen like a normal app.

## Building a native App Store app

Apple only allows iOS apps to be built on a Mac with Xcode and an Apple
Developer account. On a Mac:

1. `bash scripts/build-standalone.sh`
2. Create a new Xcode "App" project, add a `WKWebView` that loads
   `dist-standalone/index.html` (add the folder to the project as a folder reference).
3. Enable outgoing network access and build/sign with your Apple account.
