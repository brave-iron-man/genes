import { handleFetchPostJson } from "../request/request";
import { dataReorganization } from "./tableMethods";
import { message } from "antd";

async function getShowTableResponse(path, isText) {
  let res = await handleFetchPostJson(
    isText ? "plot/box_file/" : "plot/show_file/",
    { path: path }
  );
  return res;
}

const getShowTable = (res, type) => {
  if (res.data.code == 2000) {
    if (type == "enrichment") {
      let newShow = [];
      newShow.push(["genelist"]);
      if (res.data.show_data.length > 0) {
        res.data.show_data.forEach(item => {
          let arr = [];
          arr[0] = item[0];
          newShow.push(arr);
        });
      }
      let data = dataReorganization(newShow);
      let obj = {
        data: data.data,
        columns: data.columns,
        error: "文件上传成功",
        uploadState: true,
        isFontweight: true
      };
      return obj;
    } else {
      let data = dataReorganization(res.data.show_data);
      let obj = {
        data: data.data,
        columns: data.columns,
        error: "文件上传成功",
        uploadState: true,
        isFontweight: true
      };
      return obj;
    }
  } else {
    message.error(res.data.message);
  }
};
export { getShowTable, getShowTableResponse };
