import React, { Component } from "react";
import { Menu, Dropdown } from "antd";
import { IconFont } from "../IconFontComponent";

class DownloadComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  downloadImage = value => {
    this.props.downloadImage(value);
  };

  render() {
    const menu = (
      <Menu>
        {/* <Menu.Item>
          <a onClick={() => this.downloadImage("jpg")}>下载jpg</a>
        </Menu.Item> */}
        <Menu.Item>
          <a onClick={() => this.downloadImage("png")}>下载png</a>
        </Menu.Item>
        <Menu.Item>
          <a onClick={() => this.downloadImage("pdf")}>下载pdf</a>
        </Menu.Item>
      </Menu>
    );
    return (
      <div className="download-container">
        <Dropdown overlay={menu} placement="bottomCenter">
          <div className="drop-tips" style={{ cursor: "pointer" }}>
            <IconFont icon="icon-download" />
          </div>
        </Dropdown>
      </div>
    );
  }
}
export default DownloadComponent;
