import React, { PureComponent } from "react";
import CloudCenter from "./CloudCenter";
export default class CloudPlot extends PureComponent {
  render() {
    return (
      <CloudCenter
        {...{
          page: "云学院",
          titleBread: ["文档中心", "云学院"],
          route: "/backend/center/cloudinstitute",
          detailBread: ["文档中心", "云学院", "详情"],
          editorBread: ["文档中心", "云学院", "编辑"],
          newBread: ["文档中心", "云学院", "新建文档"]
        }}
      />
    );
  }
}
