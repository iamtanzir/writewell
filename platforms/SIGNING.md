# Code signing for Writewell releases

Release builds sign themselves automatically when these GitHub repository secrets
exist (Settings → Secrets and variables → Actions). Without them the workflow
still builds everything, unsigned, and the release notes say so.

| Platform | Secrets | What it needs |
| --- | --- | --- |
| Windows (Setup.exe, Portable.exe, ZIP) | `WINDOWS_CERTIFICATE` (base64 .pfx), `WINDOWS_CERTIFICATE_PASSWORD` | A code signing certificate from a trusted CA. An EV or established OV certificate removes SmartScreen warnings. |
| macOS desktop (DMG, ZIP) | `APPLE_CERTIFICATE` (base64 .p12), `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY` (e.g. `Developer ID Application: Tanzir Ahmed (TEAMID)`) | Apple Developer Program membership and a Developer ID Application certificate. |
| macOS notarization (desktop + Safari) | `APPLE_ID`, `APPLE_PASSWORD` (app-specific password), `APPLE_TEAM_ID` | Same membership. Notarization removes the Gatekeeper "unidentified developer" prompt. |
| Safari extension | Uses the macOS secrets above | Signed + notarized, Safari loads it without "Allow Unsigned Extensions". |
| iOS (IPA) | `IOS_CERTIFICATE` (base64 Apple Distribution .p12), `IOS_CERTIFICATE_PASSWORD`, `IOS_PROVISIONING_PROFILE` (base64 .mobileprovision for `com.tanzir.writewell`) | Apple Developer Program membership. An Ad Hoc profile installs on registered devices; App Store/TestFlight needs an App Store profile and upload. |

Encode a file for a secret with `base64 -i file.p12 | pbcopy` (macOS) or
`[Convert]::ToBase64String([IO.File]::ReadAllBytes("cert.pfx")) | Set-Clipboard` (Windows).

Never commit certificates, passwords or profiles to the repository.
