module.exports = function(api) {
  const isJest = api.env('test');

  const plugins = [
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@': './src',
        },
      },
    ],
  ];

  // Only include nativewind and reanimated when NOT in Jest
  if (!isJest) {
    plugins.push('nativewind/babel');
    plugins.push('react-native-reanimated/plugin');
  }

  return {
    presets: ['module:@react-native/babel-preset'],
    plugins: plugins,
  };
};
