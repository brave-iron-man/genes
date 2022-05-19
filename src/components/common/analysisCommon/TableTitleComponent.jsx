import React, { Component } from "react";
import { Input, Icon, Menu, Dropdown, Checkbox, message, Tooltip } from "antd";
import { IconFont } from "../IconFontComponent";
import { Parser } from "json2csv";
import "../../../style/tableTitleComponent";

const CheckboxGroup = Checkbox.Group;

class TableTitleComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      checkedList: [],
      indeterminate: false,
      checkAll: true,
      plainOptions: [],
      downloadOptions: [],
      dataSource: [],
      columns: []
    };
  }

  componentDidMount() {
    this.setState({
      checkedList: this.props.plainOptions,
      plainOptions: this.props.plainOptions,
      downloadOptions: this.props.downloadOptions || [],
      dataSource: this.props.dataSource,
      columns: this.props.columns
    });
  }

  static getDerivedStateFromProps(nextProps) {
    if (nextProps.reSet) {
      return {
        indeterminate: false,
        checkAll: true,
        checkedList: nextProps.plainOptions,
        plainOptions: nextProps.plainOptions,
        downloadOptions: nextProps.downloadOptions || [],
        dataSource: nextProps.dataSource,
        columns: nextProps.columns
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

  downloadButton1 = value => {
    window.location.href = value;
  };

  downloadButton = value => {
    let fields = [];
    if (this.state.dataSource.length === 0) {
      message.info("无数据不可使用！", 1);
      return;
    }
    this.state.columns.forEach(item => {
      fields.push(item.dataIndex);
    });
    let json2csvParser = new Parser({ delimiter: "\t" });
    const data = json2csvParser.parse(this.state.dataSource);
    let blob = new Blob([data.replace(/\"/g, "")], { type: `text/${value}` });
    let pom = document.createElement("a");
    pom.setAttribute("href", URL.createObjectURL(blob));
    pom.setAttribute("download", this.props.fileName + `.${value}`);
    if (document.createEvent) {
      var event = document.createEvent("MouseEvents");
      event.initEvent("click", true, true);
      pom.dispatchEvent(event);
    } else {
      pom.click();
    }
  };

  handleVisibleChange1 = value => {
    if (value) {
      if (this.state.plainOptions.length === 0) {
        message.info("无数据不可使用！", 1);
      }
    }
  };

  handleVisibleChange2 = () => {};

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
        <Menu.Item>
          <a onClick={() => this.downloadButton("tsv")}>下载 tsv 文件</a>
        </Menu.Item>
        <Menu.Item>
          <a onClick={() => this.downloadButton("xls")}>下载 xls 文件</a>
        </Menu.Item>
      </Menu>
    );

    const otherMenu = (
      <Menu>
        {this.state.downloadOptions.map(item => {
          return (
            <Menu.Item key={item.down_format}>
              <a onClick={() => this.downloadButton1(item.down_url)}>
                {item.down_txt
                  ? item.down_txt
                  : `下载 ${item.down_format} 文件`}
              </a>
            </Menu.Item>
          );
        })}
      </Menu>
    );
    return (
      <div className="table-titles-container">
        <div className="title-text">
          {this.props.isBsa && (
            <span
              style={{
                fontWeight: 600,
                fontSize: "20px",
                marginRight: "10px",
                color: "#000000"
              }}
            >
              表
            </span>
          )}
          {this.props.title ? this.props.title : "样本表格"}
        </div>
        <div className="search-content">
          {this.props.isQuestion && (
            <div
              style={{
                marginRight: "10px",
                position: "relative",
                top: "5px",
                cursor: "pointer"
              }}
            >
              <Tooltip title="本表仅展示部分数据，可点击下载全部数据">
                <div className="ascs-content-group">
                  <Icon type="question" />
                </div>
              </Tooltip>
            </div>
          )}
          <Input
            placeholder="搜索内容"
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
            overlay={
              this.state.downloadOptions.length != 0 ? otherMenu : secondMenu
            }
            placement="bottomCenter"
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
