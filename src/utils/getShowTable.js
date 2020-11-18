import { handleFetchPostJson } from "../request/request";
import { dataReorganization } from "./tableMethods";
import { message } from "antd";

async function getShowTableResponse(path) {
  let res = await handleFetchPostJson("plot/show_file/", { path: path });
  return res;
}

const getShowTable = res => {
  if (res.data.code == 2000) {
    let data = dataReorganization(
      res.data.show_data.length > 51
        ? res.data.show_data.slice(0, 51)
        : res.data.show_data
    );
    let obj = {
      data: data.data,
      columns: data.columns,
      error: "文件上传成功",
      uploadState: true,
      isFontweight: true
    };
    return obj;
  } else {
    message.error(res.data.message);
  }
};
export { getShowTable, getShowTableResponse };
