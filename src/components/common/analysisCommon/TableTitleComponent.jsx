import React, { Component } from "react";
import { Input, Icon, Menu, Dropdown, Checkbox } from "antd";
import { IconFont } from "../IconFontComponent";

const CheckboxGroup = Checkbox.Group;

class TableTitleComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      checkedList: props.plainOptions,
      indeterminate: false,
      checkAll: true,
      plainOptions: props.plainOptions
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (nextProps.reSet) {
      return {
        indeterminate: false,
        checkAll: true,
        checkedList: nextProps.plainOptions,
        plainOptions: nextProps.plainOptions
      };
    }
    return null;
  }

  onChange = checkedList => {
    this.setState(
      {
        checkedList,
        indeterminate:
          !!checkedList.length &&
          checkedList.length < this.state.plainOptions.length,
        checkAll: checkedList.length === this.state.plainOptions.length
      },
      () => {
        this.props.checkBoxChange(this.state.checkedList);
      }
    );
  };

  onCheckAllChange = e => {
    this.setState(
      {
        checkedList: e.target.checked ? this.state.plainOptions : [],
        indeterminate: false,
        checkAll: e.target.checked
      },
      () => {
        this.props.checkBoxChange(this.state.checkedList);
      }
    );
  };

  searchChange = e => {
    this.props.searchChange(e.target.value);
  };

  downloadButton = value => {
    this.props.downloadClick(value);
  };

  render() {
    const menu = (
      <Menu>
        <div className="checkbox-container-table-title">
          <div className="checkbox-all-content">
            <Checkbox
              indeterminate={this.state.indeterminate}
              onChange={this.onCheckAllChange}
              checked={this.state.checkAll}
            >
              全选
            </Checkbox>
          </div>
          <div className="checkbox-all-details">
            <CheckboxGroup
              options={this.state.plainOptions}
              value={this.state.checkedList}
              onChange={this.onChange}
            />
          </div>
        </div>
      </Menu>
    );
    const menu1 = (
      <Menu>
        <Menu.Item>
          <a onClick={() => this.downloadButton("CSV")}>下载CSV文件</a>
        </Menu.Item>
        <Menu.Item>
          <a onClick={() => this.downloadButton("TXT")}>下载TXT文件</a>
        </Menu.Item>
        <Menu.Item>
          <a onClick={() => this.downloadButton("XLS")}>下载XLS文件</a>
        </Menu.Item>
      </Menu>
    );
    return (
      <div className="table-titles-container">
        <div className="title-text">
          {this.props.title ? this.props.title : "样本表格"}
        </div>
        <div className="search-content">
          <Input
            placeholder="搜索具体列表"
            prefix={<Icon type="search" />}
            onChange={this.searchChange}
          />
          <Dropdown overlay={menu} placement="bottomCenter">
            <div className="drop-tips">
              <IconFont
                icon="icon-select"
                style={{ marginRight: "3px", fontSize: "10px" }}
              />
              <Icon type="down" />
            </div>
          </Dropdown>
          <Dropdown overlay={menu1} placement="bottomCenter">
            <div className="drop-tips">
              <IconFont icon="icon-download" style={{ fontSize: "10px" }} />
              <Icon type="down" />
            </div>
          </Dropdown>
        </div>
      </div>
    );
  }
}

export default TableTitleComponent;
