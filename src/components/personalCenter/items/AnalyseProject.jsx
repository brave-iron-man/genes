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
    dataIndex: "project_id",
    sorter: true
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
    title: "描述信息",
    dataIndex: "analysis_project_description"
  },
  {
    title: "创建时间",
    dataIndex: "project_createtime",
    sorter: true
  },
  {
    title: "结束时间",
    dataIndex: "project_endtime"
    // sorter: true
  },
  {
    title: (
      <span>
        状态
        {/* <Icon type="filter" /> */}
      </span>
    ),
    dataIndex: "project_state"
  }
];

export default class AnalyseProject extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRowKeys: [], //keys
      pageSize: 10, //每页10
      page: 1, //第几页
      total: 0, //总数
      checked: false, //删除
      loading: false, //加载
      data: [], //表格数据
      order: "", //排序
      filed: "", //哪个字段排序
      nodata: false //无数据状态
    };
  }

  componentDidMount() {
    this.plotprojectFn({
      page: 1,
      pageSize: 10
    });
  }

  // 绘图项目
  plotprojectFn = params => {
    this.setState({
      loading: true
    });
    let { page, pageSize, sort, order, field } = params;
    let query = sort
      ? `&order_regulation=${sorterObj[order]}&order_fileds=${sorterObj[field]}`
      : "";
    query = `page=${page}&page_size=${pageSize}${query}`;
    handleFetchGet(`${api.analysis_project}?${query}`)
      .then(res => {
        if (res.status === 200) {
          let data = [];
          res.data.results.forEach((val, index) => {
            data.push({
              key: val.analysis_project_id,
              project_id: (
                <span
                  onClick={() => this.rowCell(val, index)}
                  className="plot-project-id"
                >
                  {val.analysis_project_id}
                </span>
              ),
              project_name: (
                <span
                  style={{
                    display: "block",
                    maxWidth: 150,
                    overflow: "hidden",
                    textOverflow: "ellipsis"
                  }}
                >
                  {val.analysis_project_name}
                </span>
              ),
              apply_name: val.analysis_project_class.analysis_apply_name,
              analysis_project_description: (
                <span
                  style={{
                    display: "block",
                    maxWidth: 100,
                    overflow: "hidden",
                    textOverflow: "ellipsis"
                  }}
                >
                  {val.analysis_project_description
                    ? val.analysis_project_description
                    : "--"}
                </span>
              ),
              project_endtime: val.analysis_project_endtime
                ? val.analysis_project_endtime
                : "--",
              project_state: (
                <span className={`${status(val.analysis_project_state).class}`}>
                  {val.analysis_project_state}
                </span>
              ),
              project_createtime: val.analysis_project_createtime
            });
          });

          this.setState({
            data: data,
            checked: false,
            loading: false,
            selectedRowKeys: [],
            total: res.data.count,
            nodata: data.length ? false : true
          });
        } else {
          message.error("获取数据失败");
        }
      })
      .catch(err => {});
  };

  // selectedRowKeys
  onSelectChange = (selectedRowKeys, selectedRows) => {
    this.setState({
      selectedRowKeys: selectedRowKeys,
      checked: selectedRowKeys.length ? true : false
    });
  };

  // 排序
  handleTableChange = (pagination, filters, sorter) => {
    let obj = sorter.order
      ? {
          order: sorter.order,
          field: sorter.field
        }
      : {};
    let params = {
      sort: sorter.order ? true : false,
      ...obj,
      page: pagination.current,
      pageSize: pagination.pageSize
    };
    this.setState({
      ...params
    });
    this.plotprojectFn(params);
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
    let params = {
      del_project_id_list: this.state.selectedRowKeys
    };
    handleFetchPatch(api.delanalyproject, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.plotprojectFn({
            order: this.state.order,
            field: this.state.field,
            page: this.state.page,
            pageSize: this.state.pageSize
          });
        } else {
          message.error("删除失败");
        }
      })
      .catch(err => {});
  };

  // 单元格事件
  rowCell = (val, index) => {
    history.push({
      pathname: "/backend/itemWrap/drawProjectWrap/projectDetail",
      state: {
        type: "analysis",
        project_id: val.analysis_project_id,
        dataSource: val.analysis_project_datasource,
        project_state: status(val.analysis_project_state).alias,
        img: val.analysis_project_class.applysis_apply_pngpath
      }
    });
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
            <span className="title-item3">分析项目</span>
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
              onChange={this.handleTableChange}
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
          {/* <div
            className={`nodata${this.state.nodata ? " show-flex" : " hide"}`}
          >
            <div className="nodata-item">
              <img
                src={require("../../../image/analysis-nodata.png")}
                className="nodata-item-img"
                alt=""
              />
              <div className="nodata-item-txt">暂无记录</div>
            </div>
          </div> */}
        </div>
      </div>
    );
  }
}
