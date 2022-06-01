import React, { useState, useEffect, useCallback, Component } from "react";
import { Modal, Table, Breadcrumb, Select } from "antd";
import { handleFetchGet, handleFetchPost } from "../../request/request";
import api from "../../fetch/manageApi";
import { fileType } from "../../utils/utils";
const { Option } = Select;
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
    sourceOrigin: [],
    loading: false,
    bread: ["home"]
  };
  timer = null;
  componentDidMount() {
    this.getFile();
  }
  componentWillUnmount() {
    clearTimeout(this.timer);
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
          suffix: item.suffix,
          searchValue: item.fname
        });
      });
    this.setState({
      path: "",
      source: arr,
      sourceOrigin: [...JSON.parse(JSON.stringify(data))],
      loading: false
    });
  };
  dataOriginFn = data => {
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
      source: arr
    });
  };
  // 获取列别
  getFile = path => {
    const { product_class, project_id } = this.props;
    let url = api.trans_file;
    // product_class === "微生物群落多样性组成谱分析"
    //   ? api.file_info
    //   : api.trans_file;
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
    params.project_id = project_id;
    handleFetchPost(url, { ...params })
      .then(res => {
        this.dataFn(res.data.result_list);
      })
      .catch(err => {});
  };

  selectChange = value => {
    let { sourceOrigin } = this.state;
    if (!value) {
      this.dataOriginFn(sourceOrigin);
    }
  };

  selectSearch = value => {
    let { sourceOrigin } = this.state;
    if (value.length) {
      let source = [];
      let arr = [...JSON.parse(JSON.stringify(sourceOrigin))];
      source = arr.filter((item, index) => item.fname.indexOf(value) !== -1);
      if (!source.length) {
        this.setState({
          source
        });
      } else {
        this.dataOriginFn(source);
      }
    } else if (!value.length) {
      this.dataOriginFn(sourceOrigin);
    }
  };

  selectShow = value => {
    let { sourceOrigin } = this.state;
    let source = [];
    let arr = [...JSON.parse(JSON.stringify(sourceOrigin))];
    source = arr.filter((item, index) => item.fname.indexOf(value) !== -1);
    if (!source.length) {
      this.setState({
        source
      });
    } else {
      this.dataOriginFn(source);
    }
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
        {/* <span>
          <span>
            合同编号：
            <span style={{ color: "#1d6af2" }}>{this.props.contract_id}</span>
          </span>
          <span style={{ marginLeft: 5 }}>
            开题单号：
            <span style={{ color: "#1d6af2" }}>{this.props.iproject_id}</span>
          </span>
        </span> */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            position: "relative",
            top: -10
          }}
        >
          <Select
            showSearch
            allowClear={true}
            style={{ width: 250 }}
            placeholder="请选择"
            notFoundContent=""
            optionFilterProp="children"
            onChange={this.selectChange}
            onSearch={this.selectSearch}
            onSelect={this.selectShow}
          >
            <Option value={this.props.contract_id}>
              合同编号：{this.props.contract_id}
            </Option>
            <Option value={this.props.iproject_id}>
              开题单号：{this.props.iproject_id}
            </Option>
          </Select>
        </div>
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
