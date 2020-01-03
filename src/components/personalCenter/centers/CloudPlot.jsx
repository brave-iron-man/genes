import React, { PureComponent } from "react";
import CloudCenter from "./CloudCenter";
export default class CloudPlot extends PureComponent {
  render() {
    return (
      <CloudCenter
        {...{
          page: "云图汇",
          titleBread: ["文档中心", "云图汇"],
          route: "/backend/center/cloudplot",
          detailBread: ["文档中心", "云图汇", "详情"],
          editorBread: ["文档中心", "云图汇", "编辑"],
          newBread: ["文档中心", "云图汇", "新建文档"]
        }}
      />
    );
  }
}
