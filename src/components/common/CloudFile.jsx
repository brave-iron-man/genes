// 云端文件弹出框
import React, { Component } from "react";
import { Table, Tabs } from "antd";
import CloudFileHOC from "./HOC/CloudFileHOC";
import BreadcrumbCloud from "./BreadcrumbCloud";
import { handleFetchGet, handleFetchPostJson } from "../../request/request";
import { fileType } from "../../utils/utils";
import api from "../../fetch/fetch";
import "../../style/cloudFile";
const { TabPane } = Tabs;
// 接口数组
const arrApi = [api.person_data, api.public_data];
// 可选文件
const selectFiles = ["txt", "tsv", "csv"];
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

// 满足tsv、csv、txt文件加手形
const cursorFn = suffix => {
  return selectFiles.indexOf(suffix) === -1 ? "" : " cursor";
};
// 表格数据
const TableDataCloud = props => {
  return (
    <Table
      pagination={false}
      loading={props.loading}
      columns={props.columns}
      dataSource={props.dataSource}
      rowClassName={record => {
        return record.key === props.active
          ? `row-active${cursorFn(record.suffix)}`
          : cursorFn(record.suffix);
      }}
      onRow={record => {
        return {
          onClick: () => props.rowFn(record)
        };
      }}
    />
  );
};
class CloudFile extends Component {
  state = {
    tab: 0, //tab切换
    active: "", //选中当前文件
    path: "", //文件路径
    pubBread: [
      {
        fname: "Home",
        path: ""
      }
    ], //公共面包屑
    perBread: [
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
    this.perPubData(0);
    this.perPubData(1);
  }

  //个人数据和公共数据
  cloudTab = key => {
    this.setState(() => ({
      tab: key
    }));
  };

  // setState
  stateFn = obj => {
    this.setState(() => ({
      ...obj
    }));
  };

  //处理data数据
  dataFn = (data, tab) => {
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
              onClick={e => this.rowCell(e, val, tab)}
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
      [tab ? "pubLoading" : "perLoading"]: false,
      [tab ? "publicData" : "personData"]: dataArr
    });
  };

  // 单元格事件
  rowCell = (e, val, index) => {
    if (selectFiles.indexOf(val.suffix) === -1) {
      e.stopPropagation();
    }
    if (val.type !== "directory") return;
    let data = [...this.state[index ? "pubBread" : "perBread"]];
    data.push({
      fname: val.fname,
      path: val.path
    });
    this.stateFn({
      [index ? "pubBread" : "perBread"]: data
    });
    this.getFileinfo(val, index);
  };

  // 个人、公共数据
  perPubData = index => {
    this.stateFn({
      [index ? "pubLoading" : "perLoading"]: true
    });
    handleFetchGet(arrApi[index])
      .then(res => {
        this.dataFn(res.data.result_list, index);
      })
      .catch(err => {});
  };

  // 根据路径获取文件信息
  getFileinfo = (val, index) => {
    if (val.type !== "directory") return;
    this.stateFn({
      [index ? "pubLoading" : "perLoading"]: true
    });
    let params = {
      file_path: val.path
    };
    handleFetchPostJson(api.get_fileinfo, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.dataFn(res.data.result_list, index);
        } else {
          this.stateFn({
            [index ? "publicData" : "personData"]: [],
            [index ? "pubLoading" : "perLoading"]: false
          });
        }
      })
      .catch(err => {});
  };

  //选中txt、tsv、csv当前行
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
      this.state[tab ? "pubBread" : "perBread"].length == 1 ||
      this.state[tab ? "pubBread" : "perBread"].length - 1 == index ||
      this.state[tab ? "pubLoading" : "perLoading"]
    )
      return;

    let data = [...this.state[tab ? "pubBread" : "perBread"]];
    data = data.slice(0, index + 1);
    this.setState(
      {
        path: "",
        [tab ? "pubBread" : "perBread"]: data
      },
      () => {
        if (index) {
          this.getFileinfo({ path: data[index].path, type: "directory" }, tab);
        } else {
          this.perPubData(tab);
        }
      }
    );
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
            <Tabs
              defaultActiveKey="0"
              tabBarGutter={46}
              onChange={this.cloudTab}
            >
              <TabPane tab="个人数据" key="0">
                <div className="bread-crumb">
                  <BreadcrumbCloud
                    {...{
                      index: 0,
                      data: this.state.perBread,
                      breadcrumbFn: this.breadcrumbFn
                    }}
                  />
                </div>
                <div className="table-file">
                  <TableDataCloud
                    {...{
                      rowFn: this.rowFn,
                      columns: perColumns,
                      active: this.state.active,
                      loading: this.state.perLoading,
                      dataSource: this.state.personData
                    }}
                  />
                </div>
              </TabPane>
              <TabPane tab="公共数据" key="1">
                <div className="bread-crumb">
                  <BreadcrumbCloud
                    {...{
                      index: 1,
                      data: this.state.pubBread,
                      breadcrumbFn: this.breadcrumbFn
                    }}
                  />
                </div>
                <div className="table-file">
                  <TableDataCloud
                    {...{
                      rowFn: this.rowFn,
                      columns: pubColumns,
                      active: this.state.active,
                      loading: this.state.pubLoading,
                      dataSource: this.state.publicData
                    }}
                  />
                </div>
              </TabPane>
            </Tabs>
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
