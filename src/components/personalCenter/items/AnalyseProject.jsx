import React, { Component, Fragment } from "react";
import {
  Input,
  Table,
  Checkbox,
  ConfigProvider,
  message,
  Popconfirm
} from "antd";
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
const paramsObj = {
  ordinary: {
    data: "data",
    total: "total",
    order: "order",
    field: "field",
    page: "page",
    checked: "checked",
    loading: "loading",
    pageSize: "pageSize",
    selectedRowKeys: "selectedRowKeys",
    api: api.analysis_project
  },
  internal: {
    data: "dataIn",
    total: "totalIn",
    order: "orderIn",
    field: "fieldIn",
    page: "pageIn",
    checked: "checkedIn",
    loading: "loadingIn",
    pageSize: "pageSizeIn",
    selectedRowKeys: "selectedRowKeysIn",
    api: api.inner_analysis_project
  }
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
// 普通用户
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

// 内容用户
const columnsIn = [
  {
    title: "项目编号",
    dataIndex: "project_id"
  },
  {
    title: "项目名称",
    dataIndex: "project_name"
  },
  {
    title: "合同编号",
    dataIndex: "contract_id"
  },
  {
    title: "开题单号",
    dataIndex: "iproject_id"
  },
  {
    title: "所属类别",
    dataIndex: "category"
  },
  {
    title: "创建时间",
    dataIndex: "project_createtime",
    sorter: true
  },
  {
    title: "结束时间",
    dataIndex: "project_endtime"
  },
  {
    title: "状态",
    dataIndex: "project_state"
  }
];

// 整体表格封装
const TableComponent = props => {
  return (
    <Fragment>
      <ConfigProvider locale={locale}>
        <Table
          scroll={{ x: "100%" }}
          rowSelection={props.rowSelection}
          columns={props.columns}
          dataSource={props.data}
          loading={props.loading}
          onChange={(pagination, filters, sorter) =>
            props.handleTableChange(pagination, filters, sorter, props.type)
          }
          pagination={{
            total: props.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => {
              return "共有 " + total + " 条，每页 " + range[1] + " 条";
            }
          }}
          // className={`${this.state.data.length ? " show" : " hide"}`}
        />
      </ConfigProvider>
      <div className={`delete${props.data.length ? " show-flex" : " hide"}`}>
        <Checkbox
          className="delete-item1"
          indeterminate={
            props.data.length !== props.selectedRowKeys.length &&
            props.selectedRowKeys.length !== 0
          }
          checked={props.data.length === props.selectedRowKeys.length}
          onChange={e => props.checkedFn(e, props.type)}
        />
        <Popconfirm
          title="确定删除吗"
          okText="确定"
          cancelText="取消"
          onConfirm={() => props.delete(props.type)}
          disabled={props.checked ? false : true}
        >
          <div
            className={`delete-item2${
              props.checked ? " delete-item2--acitve" : " delete-item2--gray"
            }`}
            // onClick={() => props.delete(props.type)}
          >
            删除
          </div>
        </Popconfirm>
      </div>
    </Fragment>
  );
};
export default class AnalyseProject extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tab: 0,
      selectedRowKeys: [], //keys
      selectedRowKeysIn: [],
      pageSize: 10, //每页10
      pageSizeIn: 10, //每页10
      page: 1, //第几页
      pageIn: 1, //第几页
      total: 0, //总数
      totalIn: 0, //总数
      checked: false, //删除
      checkedIn: false,
      loading: false, //加载
      loadingIn: false, //加载
      data: [], //表格数据
      dataIn: [], //表格数据
      order: "", //排序
      field: "", //哪个字段排序
      orderIn: "", //排序
      fieldIn: "" //哪个字段排序
    };
  }

  componentDidMount() {
    this.plotprojectFn({
      type: "ordinary",
      page: 1,
      pageSize: 10
    });
    if (
      sessionStorage.getItem("role") !== "support" &&
      sessionStorage.getItem("role") !== "operator"
    ) {
      this.plotprojectFn({
        type: "internal",
        pageIn: 1,
        pageSizeIn: 10
      });
    }
  }

  tab = index => {
    this.setState({
      tab: index
    });
  };
  // 绘图项目
  plotprojectFn = params => {
    this.setState({
      [paramsObj[params.type].loading]: true
    });
    let query;
    let { type, sort } = params;
    query = sort
      ? `&order_regulation=${
          sorterObj[params[paramsObj[type].order]]
        }&order_fileds=${sorterObj[params[paramsObj[type].field]]}`
      : "";
    query = `page=${params[paramsObj[type].page]}&page_size=${
      params[paramsObj[type].pageSize]
    }${query}`;
    handleFetchGet(`${paramsObj[type].api}?${query}`)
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
              category: val.analysis_project_class.analysis_apply_name,
              contract_id: val.contract_id,
              iproject_id: val.iproject_id,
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
            [paramsObj[type].data]: data,
            [paramsObj[type].checked]: false,
            [paramsObj[type].loading]: false,
            [paramsObj[type].selectedRowKeys]: [],
            [paramsObj[type].total]: res.data.count
          });
        } else {
          message.error("获取数据失败");
        }
      })
      .catch(err => {});
  };

  // selectedRowKeys
  onSelectChange = (selectedRowKeys, selectedRows, type) => {
    this.setState(
      {
        [paramsObj[type].selectedRowKeys]: selectedRowKeys,
        [paramsObj[type].checked]: selectedRowKeys.length ? true : false
      },
      () => {}
    );
  };

  // 排序
  handleTableChange = (pagination, filters, sorter, type) => {
    let obj = sorter.order
      ? {
          [paramsObj[type].order]: sorter.order,
          [paramsObj[type].field]: sorter.field
        }
      : {};
    let params = {
      ...obj,
      sort: sorter.order ? true : false,
      [paramsObj[type].page]: pagination.current,
      [paramsObj[type].pageSize]: pagination.pageSize
    };
    this.setState({
      ...params
    });
    this.plotprojectFn({ ...params, type: type });
  };

  // 选中checkbox
  checkedFn = (e, type) => {
    this.setState({
      [paramsObj[type].checked]: e.target.checked,
      [paramsObj[type].selectedRowKeys]: e.target.checked
        ? this.state[paramsObj[type].data].map(item => item.key)
        : []
    });
  };

  // 删除项目
  delete = type => {
    if (!this.state[paramsObj[type].selectedRowKeys].length) return;
    this.setState({
      [paramsObj[type].loading]: true
    });
    let params = {
      del_project_id_list: this.state[paramsObj[type].selectedRowKeys]
    };
    handleFetchPatch(api.delanalyproject, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.plotprojectFn({
            type: type,
            [paramsObj[type].order]: this.state[paramsObj[type].order],
            [paramsObj[type].field]: this.state[paramsObj[type].field],
            [paramsObj[type].page]: this.state[paramsObj[type].page],
            [paramsObj[type].pageSize]: this.state[paramsObj[type].pageSize]
          });
        } else {
          message.error("删除失败");
          this.setState({
            [paramsObj[type].loading]: false
          });
        }
      })
      .catch(err => {});
  };

  // 单元格事件
  rowCell = (val, index) => {
    history.push({
      pathname: "/backend/itemWrap/drawProjectWrap/projectDetail",
      state: {
        type: this.state.tab ? "inner" : "analysis",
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
      onChange: (selectedRowKeys, selectedRows) =>
        this.onSelectChange(selectedRowKeys, selectedRows, "ordinary"),
      selectedRowKeys: this.state.selectedRowKeys
    };
    const rowSelectionIn = {
      onChange: (selectedRowKeys, selectedRows) =>
        this.onSelectChange(selectedRowKeys, selectedRows, "internal"),
      selectedRowKeys: this.state.selectedRowKeysIn
    };
    return (
      <div className="analyse-project item-wrap-common analyse-project-table">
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
          <ul className="content-user">
            <li
              className={`content-user-item1 ${
                this.state.tab ? "" : " content-user-active"
              }`}
              onClick={() => this.tab(0)}
            >
              普通项目
            </li>
            <li
              className={`content-user-item2${
                this.state.tab ? " content-user-active" : ""
              }`}
              onClick={() => this.tab(1)}
            >
              内部项目
            </li>
          </ul>
          <div className={`content-table${this.state.tab ? " hide" : ""}`}>
            <TableComponent
              {...{
                rowSelection: rowSelection,
                columns: columns,
                data: this.state.data,
                loading: this.state.loading,
                type: "ordinary",
                handleTableChange: this.handleTableChange,
                total: this.state.total,
                selectedRowKeys: this.state.selectedRowKeys,
                checkedFn: this.checkedFn,
                checked: this.state.checked,
                delete: this.delete
              }}
            />
            {/* <ConfigProvider locale={locale}>
              <Table
                scroll={{ x: "100%" }}
                rowSelection={rowSelection}
                columns={columns}
                dataSource={this.state.data}
                loading={this.state.loading}
                onChange={(pagination, filters, sorter) =>
                  this.handleTableChange(
                    pagination,
                    filters,
                    sorter,
                    "ordinary"
                  )
                }
                pagination={{
                  total: this.state.total,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => {
                    return "共有 " + total + " 条，每页 " + range[1] + " 条";
                  }
                }}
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
                  this.state.data.length !==
                    this.state.selectedRowKeys.length &&
                  this.state.selectedRowKeys.length !== 0
                }
                checked={
                  this.state.data.length === this.state.selectedRowKeys.length
                }
                onChange={e => this.checkedFn(e, "ordinary")}
              />
              <div
                className={`delete-item2${
                  this.state.checked
                    ? " delete-item2--acitve"
                    : " delete-item2--gray"
                }`}
                onClick={() => this.delete("ordinay")}
              >
                删除
              </div>
            </div> */}
          </div>
          <div className={`content-table${this.state.tab ? "" : " hide"}`}>
            <TableComponent
              {...{
                rowSelection: rowSelectionIn,
                columns: columnsIn,
                data: this.state.dataIn,
                loading: this.state.loadingIn,
                type: "internal",
                handleTableChange: this.handleTableChange,
                total: this.state.totalIn,
                selectedRowKeys: this.state.selectedRowKeysIn,
                checkedFn: this.checkedFn,
                checked: this.state.checkedIn,
                delete: this.delete
              }}
            />
            {/* <ConfigProvider locale={locale}>
              <Table
                scroll={{ x: "100%" }}
                rowSelection={rowSelectionIn}
                columns={columnsIn}
                dataSource={this.state.dataIn}
                loading={this.state.loadingIn}
                onChange={(pagination, filters, sorter) =>
                  this.handleTableChange(
                    pagination,
                    filters,
                    sorter,
                    "internal"
                  )
                }
                pagination={{
                  total: this.state.totalIn,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => {
                    return "共有 " + total + " 条，每页 " + range[1] + " 条";
                  }
                }}
              />
            </ConfigProvider>
            <div
              className={`delete${
                this.state.dataIn.length ? " show-flex" : " hide"
              }`}
            >
              <Checkbox
                className="delete-item1"
                indeterminate={
                  this.state.dataIn.length !==
                    this.state.selectedRowKeysIn.length &&
                  this.state.selectedRowKeysIn.length !== 0
                }
                checked={
                  this.state.dataIn.length ===
                  this.state.selectedRowKeysIn.length
                }
                onChange={e => this.checkedFn(e, "internal")}
              />
              <div
                className={`delete-item2${
                  this.state.checkedIn
                    ? " delete-item2--acitve"
                    : " delete-item2--gray"
                }`}
                onClick={() => this.delete("internal")}
              >
                删除
              </div>
            </div> */}
          </div>
        </div>
      </div>
    );
  }
}
