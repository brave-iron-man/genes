import React, { Component } from "react";
import { Input, Icon, Menu, Dropdown } from "antd";
class TableTitleComponent extends Component {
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
    const menu1 = (
      <Menu>
        <Menu.Item>
          <a>CSV</a>
        </Menu.Item>
        <Menu.Item>
          <a>TXT</a>
        </Menu.Item>
        <Menu.Item>
          <a>XLS</a>
        </Menu.Item>
      </Menu>
    );
    return (
      <div className="table-titles-container">
        <div className="title-text">样本表格</div>
        <div className="search-content">
          <Input placeholder="搜索具体列表" prefix={<Icon type="search" />} />
          <Dropdown overlay={menu} placement="bottomCenter">
            <div className="drop-tips">
              <Icon type="unordered-list" />
              <Icon type="down" />
            </div>
          </Dropdown>
          <Dropdown overlay={menu1} placement="bottomCenter">
            <div className="drop-tips">
              <Icon type="vertical-align-bottom" />
              <Icon type="down" />
            </div>
          </Dropdown>
        </div>
      </div>
    );
  }
}

export default TableTitleComponent;
