import React, { Component } from "react";
import { Input, Icon, Menu, Dropdown, Checkbox, message } from "antd";
import { IconFont } from "../IconFontComponent";

const CheckboxGroup = Checkbox.Group;

class TableTitleComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      checkedList: [],
      indeterminate: false,
      checkAll: true,
      plainOptions: [],
      downloadOptions: []
    };
  }

  componentDidMount() {
    this.setState({
      checkedList: this.props.plainOptions,
      plainOptions: this.props.plainOptions,
      downloadOptions: this.props.downloadOptions || []
    });
  }

  static getDerivedStateFromProps(nextProps) {
    if (nextProps.reSet) {
      return {
        indeterminate: false,
        checkAll: true,
        checkedList: nextProps.plainOptions,
        plainOptions: nextProps.plainOptions,
        downloadOptions: nextProps.downloadOptions || []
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
    window.location.href = value;
  };

  handleVisibleChange1 = value => {
    if (value) {
      if (this.state.plainOptions.length === 0) {
        message.info("无数据不可使用！", 1);
      }
    }
  };

  handleVisibleChange2 = value => {
    if (value) {
      if (this.state.downloadOptions.length === 0) {
        message.info("无数据不可使用！", 1);
      }
    }
  };

  render() {
    const firstMenu = (
      <Menu>
        <div className="checkbox-container-table-title">
          <div className="checkbox-all-content">
            {this.state.plainOptions.length !== 0 ? (
              <Checkbox
                indeterminate={this.state.indeterminate}
                onChange={this.onCheckAllChange}
                checked={this.state.checkAll}
              >
                全选
              </Checkbox>
            ) : null}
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
    const secondMenu = (
      <Menu>
        {this.state.downloadOptions.map(item => {
          return (
            <Menu.Item key={item.down_format}>
              <a onClick={() => this.downloadButton(item.down_url)}>
                下载 {item.down_format} 文件
              </a>
            </Menu.Item>
          );
        })}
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
          <Dropdown
            overlay={firstMenu}
            placement="bottomCenter"
            onVisibleChange={this.handleVisibleChange1}
          >
            <div className="drop-tips">
              <IconFont
                icon="icon-select"
                style={{ marginRight: "3px", fontSize: "10px" }}
              />
              <Icon type="down" />
            </div>
          </Dropdown>
          <Dropdown
            overlay={secondMenu}
            placement="bottomCenter"
            onVisibleChange={this.handleVisibleChange2}
          >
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
