import React, { Component } from "react";
import hoistNonReactStatic from "hoist-non-react-statics";
// 公共表头
const pubColumns = [
  {
    title: "文件名称",
    dataIndex: "fname"
  },
  {
    title: "大小",
    dataIndex: "fsize"
  },
  {
    title: "日期",
    dataIndex: "ftime"
  }
];
// 个人表格头
const perColumns = [
  ...pubColumns,
  {
    title: "创建者",
    dataIndex: "user"
  }
];

const CloudFileHOC = WrappedComponent => {
  class CloudFileHOC extends Component {
    static displayName = `CloudFileHOC(${getDisplayName(WrappedComponent)})`;
    render() {
      return (
        <WrappedComponent
          {...this.props}
          {...{ pubColumns: pubColumns, perColumns: perColumns }}
        />
      );
    }
  }
  // 拷贝静态方法
  hoistNonReactStatic(CloudFileHOC, WrappedComponent);
  return CloudFileHOC;
};
// 拷贝displayName
const getDisplayName = WrappedComponent => {
  return WrappedComponent.displayName || WrappedComponent.name || "Component";
};
export default CloudFileHOC;
