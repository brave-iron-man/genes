import React, { Component } from "react";
import hoistNonReactStatic from "hoist-non-react-statics";

const SelectModalHOC = WrappedComponent => {
  class SelectModalHOC extends Component {
    static displayName = `SelectModalHOC(${getDisplayName(WrappedComponent)})`;
    render() {
      let { disabled, filesType, ...otherProps } = this.props;
      filesType = filesType || "txt、tsv、csv";
      disabled = disabled || false;
      return <WrappedComponent {...otherProps} {...{ filesType, disabled }} />;
    }
  }

  hoistNonReactStatic(SelectModalHOC, WrappedComponent);
  return SelectModalHOC;
};

const getDisplayName = WrappedComponent => {
  return WrappedComponent.displayName || WrappedComponent.name || "Component";
};
export default SelectModalHOC;
