// 云端文件弹出框
import React, { Component } from "react";
import { Table, Tabs } from "antd";
import CloudFileHOC from "./HOC/CloudFileHOC";
import BreadcrumbCloud from "./BreadcrumbCloud";
import TableCloud from "./TableCloud";
import { handleFetchGet, handleFetchPostJson } from "../../request/request";
import { fileType } from "../../utils/utils";
import api from "../../fetch/cloudClass";
import "../../style/cloudFile";
// 接口
// 可选文件
const selectFiles = ["mp4"];
class CloudFile extends Component {
  state = {
    active: "", //选中当前文件
    path: "", //文件路径
    perBread: [
      {
        fname: "Home",
        path: ""
      }
    ], //个人面包屑
    perLoading: false, //个人loading
    personData: [] //个人数据
  };
  selectFiles = this.props.fileFormat ? this.props.fileFormat : selectFiles;
  componentDidMount() {
    this.perPubData();
  }

  // setState
  stateFn = obj => {
    this.setState(() => ({
      ...obj
    }));
  };

  //处理data数据
  dataFn = data => {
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
                    ? fileType[val.suffix]
                    : "unknown-icon"
                  : "unknown-icon"
              }`}
            ></span>
            <span
              onClick={e => this.rowCell(e, val)}
              className={`${
                val.type === "directory" ? "file-txt" : "file-font"
              }`}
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
    this.stateFn({
      perLoading: false,
      personData: dataArr
    });
  };

  // 单元格事件
  rowCell = (e, val) => {
    if (selectFiles.indexOf(val.suffix) === -1) {
      e.stopPropagation();
    }
    if (val.type !== "directory") return;
    let data = [...this.state.perBread];
    data.push({
      fname: val.fname,
      path: val.path
    });
    this.stateFn({
      perBread: data
    });
    this.perPubData(val);
  };

  // 个人、公共数据
  perPubData = params => {
    let obj = {};
    if (params && params.type !== "directory") {
      return;
    } else if (params) {
      obj = {
        file_path: params.path
      };
    }
    this.stateFn({
      perLoading: true
    });
    handleFetchPostJson(api.yun_path, {
      ...obj
    })
      .then(res => {
        this.dataFn(res.data.result_list);
      })
      .catch(err => {});
  };

  //选中当前行
  rowFn = record => {
    if (record.type === "file" && selectFiles.indexOf(record.suffix) !== -1) {
      this.setState({
        path: this.state.active === record.key ? "" : record.key,
        active: this.state.active === record.key ? "" : record.key
      });
    }
  };

  // 面包屑
  breadcrumbFn = (tab, index) => {
    if (
      this.state.perBread.length == 1 ||
      this.state.perBread.length - 1 == index ||
      this.state.perLoading
    )
      return;

    let data = [...this.state.perBread];
    data = data.slice(0, index + 1);
    this.setState(
      {
        path: "",
        active: "",
        perBread: data
      },
      () => {
        this.perPubData({ file_path: data[index].path, type: "directory" });
      }
    );
  };

  // 确定
  sureFn = () => {
    if (!this.state.path) return;
    this.props.cloudFile(0, this.state.path);
  };

  render() {
    return (
      <div className="cloud-file">
        <div className="file" style={{ height: 502 }}>
          <div className="title">视频选择</div>
          <div>
            <div className="bread-crumb" style={{ marginTop: 10 }}>
              <BreadcrumbCloud
                {...{
                  index: 0,
                  data: this.state.perBread,
                  breadcrumbFn: this.breadcrumbFn
                }}
              />
            </div>
            <div className="table-file">
              <TableCloud
                {...{
                  rowFn: this.rowFn,
                  active: this.state.active,
                  selectFiles: this.selectFiles,
                  columns: this.props.perColumns,
                  loading: this.state.perLoading,
                  dataSource: this.state.personData
                }}
              />
            </div>
          </div>
          <div className="sure clear">
            <div
              className="sure-item1 fr"
              onClick={() => this.props.cloudFile(0)}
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
export default CloudFileHOC(CloudFile);
