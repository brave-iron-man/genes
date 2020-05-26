import React, { PureComponent, Component } from "react";
import UploadVideoComponent from "./UploadVideoComponent";

export default class UploadVideo extends Component {
  state = {};

  render() {
    const { type } = this.props.location.state;
    return <UploadVideoComponent type={type} />;
  }
}
