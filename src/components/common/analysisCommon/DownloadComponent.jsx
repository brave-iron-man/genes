import React, { Component } from "react";
import { Icon, Menu, Dropdown } from "antd";

class DownloadComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }
  render() {
    const menu = (
      <Menu>
        <Menu.Item>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href="http://www.alipay.com/"
          >
            点击操作
          </a>
        </Menu.Item>
        <Menu.Item>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href="http://www.taobao.com/"
          >
            点击操作
          </a>
        </Menu.Item>
        <Menu.Item>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href="http://www.tmall.com/"
          >
            点击操作
          </a>
        </Menu.Item>
      </Menu>
    );
    return (
      <div className="download-container">
        <Dropdown overlay={menu} placement="bottomCenter">
          <div className="drop-tips" style={{ cursor: "pointer" }}>
            <Icon type="download" />
          </div>
        </Dropdown>
      </div>
    );
  }
}
export default DownloadComponent;
