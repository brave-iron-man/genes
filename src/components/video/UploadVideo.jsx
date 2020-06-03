import React, { PureComponent, Component, Fragment } from "react";

import UploadVideoComponent from "./UploadVideoComponent";

export default class UploadVideo extends Component {
  state = {};

  render() {
    return <UploadVideoComponent {...this.props} />;
  }
}
