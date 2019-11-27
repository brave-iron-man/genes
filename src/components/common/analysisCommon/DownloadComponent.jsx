import React, { Component } from "react";
import { Menu, Dropdown, message } from "antd";
import { IconFont } from "../IconFontComponent";

class DownloadComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      png_url: "",
      pdf_url: ""
    };
  }

  componentDidMount() {
    this.setState({
      png_url: this.props.png_url || "",
      pdf_url: this.props.pdf_url || ""
    });
  }

  static getDerivedStateFromProps(nextProps) {
    if (nextProps.reSet) {
      return {
        png_url: nextProps.png_url || "",
        pdf_url: nextProps.pdf_url || ""
      };
    }
    return null;
  }

  downloadImage = value => {
    if (this.state.pdf_url === "" && value === "pdf") {
      message.info("暂不提供pdf下载");
      return false;
    }
    if (this.state.png_url === "" && value === "png") {
      message.info("暂不提供png下载");
      return false;
    }

    if (value === "png") {
      if (this.state.png_url !== "") {
        window.location.href = this.state.png_url;
      }
    } else {
      if (this.state.pdf_url !== "") {
        window.location.href = this.state.pdf_url;
      }
    }
  };

  render() {
    const menu = (
      <Menu>
        <Menu.Item>
          <a onClick={() => this.downloadImage("png")}>下载 png</a>
        </Menu.Item>
        <Menu.Item>
          <a onClick={() => this.downloadImage("pdf")}>下载 pdf</a>
        </Menu.Item>
      </Menu>
    );
    return (
      <div className="download-container">
        <Dropdown overlay={menu} placement="bottomCenter">
          <div className="drop-tips">
            <IconFont icon="icon-download" />
          </div>
        </Dropdown>
      </div>
    );
  }
}
export default DownloadComponent;
