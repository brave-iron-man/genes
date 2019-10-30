const {
  override,
  fixBabelImports,
  addLessLoader,
  addWebpackResolve,
  disableEsLint
} = require("customize-cra");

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
  disableEsLint()
);
