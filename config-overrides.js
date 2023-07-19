const path = require('path');
const {
  override,
  fixBabelImports,
  addLessLoader,
  addWebpackResolve,
  disableEsLint,
  addWebpackModuleRule,
  addWebpackAlias,
  addWebpackExternals,
} = require('customize-cra');

// process.env.GENERATE_SOURCEMAP = 'false';

module.exports = override(
  fixBabelImports('import', {
    libraryName: 'antd',
    libraryDirectory: 'es',
    style: true,
  }),
  addLessLoader({
    javascriptEnabled: true,
  }),
  addWebpackResolve({
    extensions: ['.js', '.jsx', '.json', '.less', '.css', '.scss'],
  }),
  addWebpackModuleRule({
    test: /\.(gif|png|jpg)$/,
    use: [
      {
        loader: 'url-loader',
        options: {
          limit: 0,
          name: 'static/media/[name].[hash:16].[ext]',
        },
      },
    ],
  }),
  disableEsLint(),
  addWebpackAlias({
    '@': path.resolve(__dirname, 'src'),
    '@api': path.resolve(__dirname, 'src/fetch'),
    '@img': path.resolve(__dirname, 'src/image'),
    '@util': path.resolve(__dirname, 'src/utils'),
    '@redux': path.resolve(__dirname, 'src/redux'),
    '@style': path.resolve(__dirname, 'src/style'),
    '@router': path.resolve(__dirname, 'src/router'),
    '@component': path.resolve(__dirname, 'src/components'),
  }),
  addWebpackExternals({
    canvg: 'canvg',
    html2canvas: 'html2canvas',
    dompurify: 'dompurify',
    worker_threads: 'worker_threads',
  })
);
