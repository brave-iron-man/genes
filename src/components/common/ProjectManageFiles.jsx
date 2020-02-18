import React, { useState, useEffect, useCallback, Component } from "react";
import { Modal, Table, Breadcrumb } from "antd";
import { handleFetchGet, handleFetchPost } from "../../request/request";
import api from "../../fetch/manageApi";
import { fileType } from "../../utils/utils";
const format = ["zip", "tar", "gz"];
// 转换路径
const pathReplace = params => {
  let str;
  let arr = params.split("/");
  if (arr.length === 1) {
    str = arr[0];
  } else if (!arr[arr.length - 1]) {
    str = arr[arr.length - 2];
  } else {
    str = arr[arr.length - 1];
  }
  return str;
};
const columns = [
  {
    title: "文件名称",
    dataIndex: "fname"
  },
  {
    title: "大小",
    dataIndex: "fsize"
  },
  {
    title: "日期",
    dataIndex: "ftime"
  }
];

export default class AddNotes extends Component {
  state = {
    path: "",
    source: [],
    loading: false,
    bread: ["home"]
  };
  componentDidMount() {
    this.getFile();
  }
  dataFn = data => {
    let arr = [];
    data.length &&
      data.forEach((item, index) => {
        arr.push({
          key: item.path,
          fname: (
            <span
              className={`${item.type === "directory" ? " name" : ""}`}
              onClick={e => {
                if (format.indexOf(item.suffix) === -1) {
                  e.stopPropagation();
                }
                if (item.type !== "directory") return;
                this.getFile(item.path);
              }}
            >
              <span
                className={`file ${
                  item.type === "directory"
                    ? " directory-icon"
                    : item.suffix
                    ? fileType[item.suffix]
                      ? fileType[item.suffix]
                      : " unknown-icon"
                    : " unknown-icon"
                }`}
              ></span>
              <span style={{ verticalAlign: 2, marginLeft: 5 }}>
                {item.fname}
              </span>
            </span>
          ),
          fsize: item.fsize,
          ftime: item.ftime,
          type: item.type,
          suffix: item.suffix
        });
      });
    this.setState({
      path: "",
      source: arr,
      loading: false
    });
  };
  // 获取列别
  getFile = path => {
    this.setState({
      loading: true
    });
    let arr = [...this.state.bread];
    let params = path ? { file_path: path } : {};
    if (!path) {
      arr = ["home"];
    } else if (arr.indexOf(path) !== -1) {
      arr.splice(arr.indexOf(path) + 1);
    } else {
      arr.push(path);
    }
    this.setState({
      bread: arr
    });
    handleFetchPost(api.file_info, { ...params })
      .then(res => {
        this.dataFn(res.data.result_list);
      })
      .catch(err => {});
  };

  render() {
    return (
      <Modal
        title="选择文件"
        visible={true}
        // visible={this.props.visible}
        onOk={() => {
          if (!this.state.path) return;
          this.props.hideModal({
            file_path: this.state.path
          });
        }}
        onCancel={this.props.hideModal}
        okText="确认"
        cancelText="取消"
        maskClosable={false}
        centered={true}
        className="select-file-modal"
      >
        <Breadcrumb className="breadcrumb" separator=">">
          {this.state.bread.map((val, index) => (
            <Breadcrumb.Item
              key={val}
              className={`${
                this.state.bread.length === 1 ||
                this.state.bread.length - 1 === index
                  ? ""
                  : "breadcrumb-hover"
              }`}
              onClick={() => {
                this.getFile(val === "home" ? "" : val);
              }}
            >
              {pathReplace(val)}
            </Breadcrumb.Item>
          ))}
        </Breadcrumb>
        <span>
          <span>
            合同编号：
            <span style={{ color: "#1d6af2" }}>{this.props.contract_id}</span>
          </span>
          <span style={{ marginLeft: 5 }}>
            开题单号：
            <span style={{ color: "#1d6af2" }}>{this.props.iproject_id}</span>
          </span>
        </span>
        <div className="sf-modal-table">
          <Table
            columns={columns}
            loading={this.state.loading}
            dataSource={this.state.source}
            pagination={false}
            rowClassName={record => {
              return record.key === this.state.path
                ? "row-active cursor"
                : format.indexOf(record.suffix) !== -1
                ? "cursor"
                : "";
            }}
            onRow={record => {
              return {
                onClick: event => {
                  if (format.indexOf(record.suffix) === -1) return;
                  this.setState(state => ({
                    path: state.path === record.key ? "" : record.key
                  }));
                }
              };
            }}
          />
        </div>
      </Modal>
    );
  }
}
