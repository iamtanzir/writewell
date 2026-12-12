import versionInfo from "../../version.json";

/** App version shown in the UI. Single source of truth: version.json. */
export const APP_VERSION = versionInfo.version;

/** Display label, for example "v2.0.0". */
export const APP_VERSION_LABEL = `v${versionInfo.version}`;
