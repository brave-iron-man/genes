import React, { Component } from "react";
import UploadVideoComponent from "./UploadVideoComponent";

export default class UploadVideo extends Component {
  render() {
    return <UploadVideoComponent {...this.props} />;
  }
}
