import React, { Component } from "react";
import hoistNonReactStatic from "hoist-non-react-statics";

const CloudFileHOC = WrappedComponent => {
  class CloudFileHOC extends Component {
    static displayName = `CloudFileHOC(${getDisplayName(WrappedComponent)})`;
    render() {
      return <WrappedComponent {...this.props} />;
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
