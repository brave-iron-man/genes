import React, { PureComponent } from "react";
import CloudCenter from "./CloudCenter";

export default class CloudPlot extends PureComponent {
  render() {
    return (
      <CloudCenter
        {...{
          page: "云分析",
          titleBread: ["文档中心", "云分析"],
          route: "/backend/center/cloudanalysis",
          detailBread: ["文档中心", "云分析", "详情"],
          editorBread: ["文档中心", "云分析", "编辑"],
          newBread: ["文档中心", "云分析", "新建文档"]
        }}
      />
    );
  }
}
