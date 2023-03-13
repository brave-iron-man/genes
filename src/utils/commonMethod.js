// 小工具图标路径
export const getToolIconUrl = (name, suffix = "png") => {
  if (name && name.indexOf("http") != -1) {
    return name;
  } else {
    return `https://genescloud.oss-cn-shanghai.aliyuncs.com/web/images/icons/${name}.${suffix}`;
  }
};
