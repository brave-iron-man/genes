import React, { Component } from "react";
import hoistNonReactStatic from "hoist-non-react-statics";

const SelectModalHOC = WrappedComponent => {
  class SelectModalHOC extends Component {
    // 添加displayname
    static displayName = `SelectModalHOC(${getDisplayName(WrappedComponent)})`;
    render() {
      let { disabled, filesType, ...otherProps } = this.props;
      filesType = filesType || "txt、tsv、csv";
      disabled = disabled || false; // 是否禁止upload
      return <WrappedComponent {...otherProps} {...{ filesType, disabled }} />;
    }
  }

  // 拷贝静态方法
  hoistNonReactStatic(SelectModalHOC, WrappedComponent);
  return SelectModalHOC;
};
// 拷贝displayname
const getDisplayName = WrappedComponent => {
  return WrappedComponent.displayName || WrappedComponent.name || "Component";
};
export default SelectModalHOC;
