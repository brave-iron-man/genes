import React, { Component } from "react";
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
import { handleFetchGet, handleFetchPatch } from "../../request/request";
import { history } from "../../App";
import api from "../../fetch/fetch";
import "../../style/itemWrapCommon";
import "../../style/drawProject";

let timer = null;
const columns = [
  {
    title: "项目编号",
    dataIndex: "plot_project_id",
    sorter: true
  },
  {
    title: "应用名称",
    dataIndex: "plot_name"
  },
  {
    title: "所属类别",
    dataIndex: "plot_class"
  },
  {
    title: "创建时间",
    dataIndex: "plot_project_starttime",
    sorter: true
  },
  // {
  //   title: "结束时间",
  //   dataIndex: "plot_project_endtime",
  //   sorter: true
  // },
  {
    title: (
      <span>
        状态
        {/* <Icon type="filter" /> */}
      </span>
    ),
    dataIndex: "plot_project_state"
  }
];
// 成功失败状态
const status = {
  failed: <span className="fail-color">失败</span>,
  ongoing: <span className="ongoing">进行中</span>,
  successed: "完成"
};
export default class DrawProject extends Component {
  state = {
    selectedRowKeys: [], //keys
    total: 0, //总数
    page: 1, // 页数
    pageSize: 10, // 每页的个数
    checked: false, //删除
    loading: false, //加载
    order: null,
    field: null,
    sort: false,
    data: [], //表格数据
    nodata: false, //无数据状态
    searchValue: ""
  };

  componentDidMount() {
    this.plotprojectFn();
  }

  componentWillUnmount() {
    clearTimeout(timer);
  }

  // 绘图项目
  plotprojectFn = () => {
    let query;
    this.setState({
      loading: true
    });
    const { page, sort, order, field, pageSize, searchValue } = this.state;
    query = sort ? `&order_regulation=${order}&order_fields=${field}` : "";
    query = `page=${page}&page_size=${pageSize}${query}&app_name=${
      searchValue ? searchValue : null
    }`;
    handleFetchGet(`${api.plotproject}?${query}`)
      .then(res => {
        if (res.status === 200) {
          let data = [];
          res.data.results.forEach((val, index) => {
            data.push({
              key: val.plot_project_id,
              plot_project_id: (
                <span
                  onClick={() => this.rowCell(val, index)}
                  className="plot-project-id"
                >
                  {val.plot_project_id}
                </span>
              ),
              plot_name: val.plot_type.plot_name,
              plot_class: val.plot_type.plot_class,
              plot_project_endtime: val.plot_project_endtime,
              plot_project_state: status[val.plot_project_state],
              plot_project_starttime: val.plot_project_starttime
            });
          });

          this.setState({
            data: data,
            checked: false,
            loading: false,
            selectedRowKeys: [],
            total: res.data.count,
            selectData: res.data.results,
            nodata: data.length ? false : true
          });
        } else {
          message.error("获取数据失败");
        }
      })
      .catch(err => {});
  };

  plotProjectSearch = e => {
    this.setState(
      {
        page: 1,
        pageSize: 10,
        searchValue: e.target.value
      },
      () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          this.plotprojectFn();
        }, 1000);
      }
    );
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
    this.setState(
      {
        order: sorter.order,
        field: sorter.field,
        page: pagination.current,
        pageSize: pagination.pageSize,
        sort: sorter.order ? true : false
      },
      () => {
        this.plotprojectFn();
      }
    );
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
    handleFetchPatch(api.delplotproject, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.plotprojectFn();
        } else {
          message.error("删除失败");
        }
      })
      .catch(err => {});
  };

  // 单元格事件
  rowCell = (val, index) => {
    history.push({
      pathname: "/project/projectList/detail",
      state: {
        type: "plot",
        project_id: val.plot_project_id,
        project_state: val.plot_project_state,
        en_name: val.plot_type.plot_en_name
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
      <div className="draw-project-wrap" style={{ height: "100%" }}>
        <div className="draw-project item-wrap-common">
          <div className="top">
            <div className="title">
              <span className="title-item1">项目列表</span>
              <span className="title-item2">/</span>
              <span className="title-item3">云图汇</span>
            </div>
            <div className="search">
              <img
                src={require("../../image/search_icon.png")}
                className="search-item1"
              />
              <Input
                allowClear={true}
                className="search-item2"
                onChange={this.plotProjectSearch}
                onPressEnter={this.plotProjectSearch}
              />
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
                className={`${this.state.data.length ? " show" : " hide"}`}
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
                onChange={this.checkedFn}
              />
              <Popconfirm
                title="确定删除吗"
                okText="确定"
                cancelText="取消"
                onConfirm={this.delete}
                disabled={this.state.checked ? false : true}
              >
                <div
                  className={`delete-item2${
                    this.state.checked
                      ? " delete-item2--acitve"
                      : " delete-item2--gray"
                  }`}
                  // onClick={this.delete}
                >
                  删除
                </div>
              </Popconfirm>
            </div>
            <div
              className={`nodata${this.state.nodata ? " show-flex" : " hide"}`}
            >
              <div className="nodata-item">
                <img
                  src={require("../../image/draw-tool.png")}
                  className="nodata-item-img"
                />
                <div className="nodata-item-txt">暂无记录</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
