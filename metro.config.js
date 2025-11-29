const { getDefaultConfig } = require('@expo/metro-config');

/**
 * Metro configuration for Expo
 * https://docs.expo.dev/bundling/metro/
 */
const config = getDefaultConfig(__dirname);

module.exports = config;
