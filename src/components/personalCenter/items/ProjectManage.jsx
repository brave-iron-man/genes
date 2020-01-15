import React, { Component } from "react";
import { Input, Table, Checkbox, ConfigProvider, message } from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import { handleFetchGet, handleFetchPatch } from "../../../request/request";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import "../../../style/itemWrapCommon";
import "../../../style/analyseProject";

// 排序参数
const sorterObj = {
  ascend: "asc",
  descend: "desc",
  project_id: "analysis_project_id",
  project_createtime: "analysis_project_createtime"
};
// 状态
const status = state => {
  let result;
  if (state === "待运行") {
    result = {
      class: "waiting",
      alias: "waiting"
    };
  } else if (state === "失败") {
    result = {
      class: "fail-color",
      alias: "failed"
    };
  } else if (state === "运行中") {
    result = {
      class: "ongoing",
      alias: "ongoing"
    };
  } else if (state === "完成") {
    result = {
      class: "",
      alias: "successed"
    };
  }
  return result;
};

const columns = [
  {
    title: "项目编号",
    dataIndex: "project_id"
    // sorter: true
  },
  {
    title: "项目名称",
    dataIndex: "project_name"
  },
  {
    title: "应用名称",
    dataIndex: "apply_name"
    // sorter: true,
  },
  {
    title: "合同编号",
    dataIndex: "contract_no"
    // sorter: true,
  },
  {
    title: "开题单号",
    dataIndex: "opening_num"
    // sorter: true,
  },
  {
    title: "释放时间",
    dataIndex: "release_time"
    // sorter: true
  },
  {
    title: "状态",
    dataIndex: "project_state"
  },
  {
    title: "上传路径",
    dataIndex: "upload_path"
  },
  {
    title: "释放目录",
    dataIndex: "release_dir"
  },
  {
    title: "备份目录",
    dataIndex: "backup_dir"
  },
  {
    title: "创建人",
    dataIndex: "creator"
  },
  {
    title: "操作",
    dataIndex: "operation",
    fixed: "right"
  }
];

export default class ProjectManage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRowKeys: [], //keys
      pageSize: 10, //每页10
      page: 1, //第几页
      total: 0, //总数
      checked: false, //删除
      loading: false, //加载
      data: [
        {
          key: 0,
          project_id: "项目编号项目编号",
          project_name: "项目名称项目名称",
          apply_name: "应用名称应用名称",
          contract_no: "合同编号合同编号",
          opening_num: "开题单号开题单号",
          release_time: "释放时间释放时间",
          project_state: "状态",
          upload_path: "上传路径上传路径",
          release_dir: "释放目录释放目录",
          backup_dir: "备份目录备份目录",
          creator: "创建人",
          operation: "释放"
        },
        {
          key: 1,
          project_id: "项目编号",
          project_name: "项目名称",
          apply_name: "应用名称",
          contract_no: "合同编号",
          opening_num: "开题单号",
          release_time: "释放时间",
          project_state: "状态",
          upload_path: "上传路径",
          release_dir: "释放目录",
          backup_dir: "备份目录",
          creator: "创建人",
          operation: "释放"
        }
      ], //表格数据
      order: "", //排序
      filed: "", //哪个字段排序
      nodata: false //无数据状态
    };
  }

  componentDidMount() {}

  // selectedRowKeys
  onSelectChange = (selectedRowKeys, selectedRows) => {
    this.setState({
      selectedRowKeys: selectedRowKeys,
      checked: selectedRowKeys.length ? true : false
    });
  };

  // 选中checkbox
  checkedFn = e => {
    this.setState({
      checked: e.target.checked,
      selectedRowKeys: e.target.checked
        ? this.state.data.map(item => item.key)
        : []
    });
  };

  // 删除项目
  delete = () => {
    if (!this.state.selectedRowKeys.length) return;
    this.setState({
      loading: true
    });
  };

  // 单元格事件
  rowCell = (val, index) => {
    // history.push({
    //   pathname: "/backend/itemWrap/drawProjectWrap/projectDetail",
    //   state: {
    //     type: "analysis",
    //     project_id: val.analysis_project_id,
    //     dataSource: val.analysis_project_datasource,
    //     project_state: status(val.analysis_project_state).alias,
    //     img: val.analysis_project_class.applysis_apply_pngpath
    //   }
    // });
  };

  render() {
    // 设置rowSelection
    const rowSelection = {
      onChange: this.onSelectChange,
      selectedRowKeys: this.state.selectedRowKeys
    };
    return (
      <div className="analyse-project item-wrap-common">
        <div className="top">
          <div className="title">
            <span className="title-item1">项目中心</span>
            <span className="title-item2">/</span>
            <span className="title-item3">项目管理</span>
          </div>
          <div className="search">
            <img
              src={require("../../../image/search_icon.png")}
              className="search-item1"
              alt=""
            />
            <Input className="search-item2" />
            <div className="search-item3">搜索</div>
          </div>
        </div>
        <div className="content">
          <ConfigProvider locale={locale}>
            <Table
              rowSelection={rowSelection}
              columns={columns}
              dataSource={this.state.data}
              loading={this.state.loading}
              pagination={{
                total: this.state.total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => {
                  return "共有 " + total + " 条，每页 " + range[1] + " 条";
                }
              }}
              // className={`${this.state.data.length ? " show" : " hide"}`}
            />
          </ConfigProvider>
          <div
            className={`delete${
              this.state.data.length ? " show-flex" : " hide"
            }`}
          >
            <Checkbox
              className="delete-item1"
              indeterminate={
                this.state.data.length !== this.state.selectedRowKeys.length &&
                this.state.selectedRowKeys.length !== 0
              }
              checked={
                this.state.data.length === this.state.selectedRowKeys.length
              }
              onChange={this.checkedFn}
            />
            <div
              className={`delete-item2${
                this.state.checked
                  ? " delete-item2--acitve"
                  : " delete-item2--gray"
              }`}
              onClick={this.delete}
            >
              删除
            </div>
          </div>
        </div>
      </div>
    );
  }
}
