// Remotion settings for the FYC videos. Entry point: src/index.js.
const { Config } = require("@remotion/cli/config");
Config.setEntryPoint("src/index.js");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(18);
