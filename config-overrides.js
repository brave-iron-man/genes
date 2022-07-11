const {
  override,
  fixBabelImports,
  addLessLoader,
  addWebpackResolve,
  disableEsLint,
  addWebpackModuleRule
} = require("customize-cra");

process.env.GENERATE_SOURCEMAP = "false";

module.exports = override(
  fixBabelImports("import", {
    libraryName: "antd",
    libraryDirectory: "es",
    style: true
  }),
  addLessLoader({
    javascriptEnabled: true
  }),
  addWebpackResolve({
    extensions: [".js", ".jsx", ".json", ".less", ".css", ".scss"]
  }),
  addWebpackModuleRule({
    test: /\.(gif|png|jpg|woff|svg|ttf|eot)$/,
    use: [
      {
        loader: "url-loader",
        options: {
          limit: 1,
          outputPath: "images/",
          name: "[name].[ext]"
        }
      }
    ]
  }),
  disableEsLint()
);
