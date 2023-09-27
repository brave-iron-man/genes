const path = require("path");
const {
  override,
  fixBabelImports,
  addLessLoader,
  addWebpackResolve,
  disableEsLint,
  addWebpackModuleRule,
  addWebpackAlias,
  addWebpackPlugin,
  addWebpackExternals,
} = require("customize-cra");
const ProgressBarPlugin = require("progress-bar-webpack-plugin");

const cupNum = Math.max(1, require("os").cpus().length - 1);
module.exports = override(
  fixBabelImports("import", {
    libraryName: "antd",
    libraryDirectory: "es",
    style: true,
  }),
  addLessLoader({
    javascriptEnabled: true,
  }),
  addWebpackResolve({
    extensions: [".js", ".jsx", ".json", ".less", ".css", ".scss"],
  }),
  addWebpackModuleRule({
    test: /\.(gif|png|jpg)$/,
    use: [
      {
        loader: "url-loader",
        options: {
          limit: 0,
          name: "static/media/[name].[hash:16].[ext]",
        },
      },
    ],
  }),
  addWebpackPlugin(new ProgressBarPlugin()),
  (webpackConfig) => {
    const targetLoaderConfig = webpackConfig.module.rules.find((rule) => {
      return rule.test && rule.test.toString().includes("js");
    });
    if (targetLoaderConfig) {
      const lastUse = targetLoaderConfig.use;
      targetLoaderConfig.use = [
        {
          loader: "thread-loader",
          options: {
            workers: cupNum,
          },
        },
        ...lastUse,
      ];
    }
    if (process.env.REACT_APP_ENV === "production") {
      webpackConfig.devtool = "none";
    } else {
      webpackConfig.devtool = "cheap-module-source-map";
    }
    return webpackConfig;
  },
  disableEsLint(),
  addWebpackAlias({
    "@": path.resolve(__dirname, "src"),
    "@api": path.resolve(__dirname, "src/fetch"),
    "@img": path.resolve(__dirname, "src/image"),
    "@util": path.resolve(__dirname, "src/utils"),
    "@redux": path.resolve(__dirname, "src/redux"),
    "@style": path.resolve(__dirname, "src/style"),
    "@router": path.resolve(__dirname, "src/router"),
    "@component": path.resolve(__dirname, "src/components"),
  }),
  addWebpackExternals({
    canvg: "canvg",
    html2canvas: "html2canvas",
    dompurify: "dompurify",
    worker_threads: "worker_threads",
  })
);
