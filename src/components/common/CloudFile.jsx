// 云端文件弹出框
import React, { Component } from "react";
import { Input, Breadcrumb, Table } from "antd";
import { handleFetchGet, handleFetchPostJson } from "../../request/request";
import { fileType } from "../../utils/utils";
import api from "../../fetch/fetch";
import "../../style/cloudFile";

// 公共表头
const pubColumns = [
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
// 个人表格头
const perColumns = [
  ...pubColumns,
  {
    title: "创建者",
    dataIndex: "user"
  }
];
export default class CloudFile extends Component {
  state = {
    tab: 0, //tab切换
    active: "", //选中当前文件
    path: "", //文件路径
    pubBreadcrumb: [
      {
        fname: "Home",
        path: ""
      }
    ], //公共面包屑
    perBreadcrumb: [
      {
        fname: "Home",
        path: ""
      }
    ], //个人面包屑
    perLoading: false, //个人loading
    pubLoading: false, //公共loading
    personData: [], //个人数据
    publicData: [] //公共数据
  };

  componentDidMount() {
    this.personData();
    this.publicData();
  }

  //处理data数据
  dataFn = (data, name, loading, bread) => {
    let dataArr = [];
    data.forEach((val, index) => {
      dataArr.push({
        key: val.path,
        fname: (
          <span>
            <span
              className={`file-style ${
                val.type === "directory"
                  ? "directory-icon"
                  : val.suffix
                  ? fileType[val.suffix]
                  : "unknown-icon"
                // fileType[val.type] ? fileType[val.type] : " unknown-icon"
              }`}
            ></span>
            <span
              onClick={e => this.rowCell(e, val, name, loading, bread)}
              className="file-txt"
            >
              {val.fname}
            </span>
          </span>
        ),
        fsize: val.fsize,
        ftime: val.ftime,
        user: val.user ? val.user : "",
        type: val.type,
        suffix: val.suffix
      });
    });
    this.setState({
      [loading]: false,
      [name]: dataArr
    });
  };
  // 单元格事件
  rowCell = (e, val, name, loading, bread) => {
    e.stopPropagation();
    if (val.type != "directory") return;
    let data = [...this.state[bread]];
    data.push({
      fname: val.fname,
      path: val.path
    });
    this.setState({
      [bread]: data
    });
    this.getFileinfo(val, name, loading, bread);
  };
  // 个人云端数据
  personData = () => {
    this.setState({
      perLoading: true
    });
    handleFetchGet(api.person_data)
      .then(res => {
        this.dataFn(
          res.data.result_list,
          "personData",
          "perLoading",
          "perBreadcrumb"
        );
      })
      .catch(err => {});
  };
  // 个人云端数据
  publicData = () => {
    this.setState({
      pubLoading: true
    });
    handleFetchGet(api.public_data)
      .then(res => {
        if (res.data.code === 2000) {
          this.dataFn(
            res.data.result_list,
            "publicData",
            "pubLoading",
            "pubBreadcrumb"
          );
        }
      })
      .catch(err => {});
  };

  // 根据路径获取文件信息
  getFileinfo = (val, name, loading, bread) => {
    if (val.type !== "directory") return;
    this.setState({
      [loading]: true
    });
    let params = {
      file_path: val.path
    };
    handleFetchPostJson(api.get_fileinfo, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.dataFn(res.data.result_list, name, loading, bread);
        } else {
          this.setState({
            [name]: [],
            [loading]: false
          });
        }
      })
      .catch(err => {});
  };

  //选中txt、tsv、csv当前行
  rowFn = record => {
    if (
      record.type === "file" &&
      (record.suffix === "txt" ||
        record.suffix === "csv" ||
        record.suffix === "tsv")
    ) {
      this.setState({
        path: this.state.active === record.key ? "" : record.key,
        active: this.state.active === record.key ? "" : record.key
      });
    }
  };

  // 面包屑
  breadcrumbFn = (name, loading, bread, index) => {
    if (this.state[bread].length == 1 || this.state[bread].length - 1 == index)
      return;
    let data = [...this.state[bread]];
    data = data.slice(0, index + 1);
    this.setState(
      {
        path: "",
        [bread]: data
      },
      () => {
        if (index) {
          this.getFileinfo(
            { path: data[index].path, type: "directory" },
            name,
            loading,
            bread
          );
        } else {
          if (bread === "perBreadcrumb") {
            this.personData();
          } else {
            this.publicData();
          }
        }
      }
    );
  };

  //个人数据和公共数据
  cloudTab = index => {
    this.setState(() => ({
      tab: index
    }));
  };

  // 确定
  sureFn = () => {
    this.props.cloudFile(0, this.state.path);
  };

  render() {
    return (
      <div className="cloud-file">
        <div className="file">
          <div className="title">文件选择</div>
          <div className="tab">
            <div className="tab-item1">
              <div className="tab-personal">
                <div
                  onClick={() => this.cloudTab(0)}
                  className={`tab-personal-item1${
                    !this.state.tab ? " tab-active" : ""
                  }`}
                >
                  个人数据
                </div>
              </div>
              <div className="tab-common">
                <div
                  onClick={() => this.cloudTab(1)}
                  className={`tab-common-item1${
                    this.state.tab ? " tab-active" : ""
                  }`}
                >
                  公共数据
                </div>
              </div>
            </div>
            <div className="tab-item2">
              <img
                src={require("../../image/search_icon.png")}
                className="tab-img"
              />
              <Input placeholder="搜索" className="tab-in" />
            </div>
          </div>
          <div className={`bread-crumb${!this.state.tab ? " show" : " hide"}`}>
            <Breadcrumb separator=">">
              {this.state.perBreadcrumb.map((item, index) => (
                <Breadcrumb.Item
                  key={item}
                  onClick={() =>
                    this.breadcrumbFn(
                      "personData",
                      "perLoading",
                      "perBreadcrumb",
                      index
                    )
                  }
                  className={`${
                    this.state.perBreadcrumb.length == 1 ||
                    this.state.perBreadcrumb.length - 1 == index
                      ? ""
                      : "breadcrumb-hover"
                  }`}
                >
                  {item.fname}
                  {/* {index ? item.substr(item.lastIndexOf("/") + 1) : item} */}
                </Breadcrumb.Item>
              ))}
            </Breadcrumb>
          </div>
          <div className={`bread-crumb${this.state.tab ? " show" : " hide"}`}>
            <Breadcrumb separator=">">
              {this.state.pubBreadcrumb.map((item, index) => (
                <Breadcrumb.Item
                  key={item}
                  onClick={() =>
                    this.breadcrumbFn(
                      "publicData",
                      "pubLoading",
                      "pubBreadcrumb",
                      index
                    )
                  }
                  className={`${
                    this.state.pubBreadcrumb.length == 1 ||
                    this.state.pubBreadcrumb.length - 1 == index
                      ? ""
                      : "breadcrumb-hover"
                  }`}
                >
                  {item.fname}
                  {/* {index ? item.substr(item.lastIndexOf("/") + 1) : item} */}
                </Breadcrumb.Item>
              ))}
            </Breadcrumb>
          </div>
          <div className="table-file">
            <Table
              pagination={false}
              loading={this.state.perLoading}
              columns={perColumns}
              dataSource={this.state.personData}
              className={`${!this.state.tab ? " show" : " hide"}`}
              rowClassName={record => {
                // console.log(record);
                return record.key == this.state.active ? "row-active" : "";
              }}
              onRow={record => {
                return {
                  onClick: () => this.rowFn(record)
                };
              }}
            />
            <Table
              pagination={false}
              loading={this.state.pubLoading}
              columns={pubColumns}
              dataSource={this.state.publicData}
              className={`${this.state.tab ? " show" : " hide"}`}
              rowClassName={record => {
                // console.log(record);
                return record.key == this.state.active ? "row-active" : "";
              }}
              onRow={record => {
                return {
                  onClick: () => this.rowFn(record)
                };
              }}
            />
          </div>
          <div className="sure clear">
            <div
              onClick={() => this.props.cloudFile(0)}
              className="sure-item1 fr"
            >
              取消
            </div>
            <div
              onClick={this.sureFn}
              className={`sure-item2 fr ${
                this.state.path
                  ? " linear-gradient-btn-hover"
                  : " sure-unactive"
              }`}
            >
              确定
            </div>
          </div>
        </div>
      </div>
    );
  }
}
