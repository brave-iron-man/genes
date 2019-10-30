import React, { Component } from "react";
import { Input, Table, Icon } from "antd";
import { handleFetchGet } from "../../../request/request";
import api from "../../../fetch/fetch";
import "../../../style/itemWrapCommon";
import "../../../style/analyseProject";

const columns = [
  {
    title: "项目编号",
    dataIndex: "plot_project_id",
    sorter: true
  },
  {
    title: "应用名称",
    dataIndex: "plot_name"
    // sorter: true,
  },
  {
    title: "所属类别",
    dataIndex: "plot_class"
    // sorter: true,
  },
  {
    title: "创建时间",
    dataIndex: "plot_project_starttime",
    sorter: true
  },
  {
    title: "结束时间",
    dataIndex: "plot_project_endtime",
    sorter: true
  },
  {
    title: (
      <span>
        状态
        <Icon type="filter" />
      </span>
    ),
    dataIndex: "plot_project_state"
  }
];
const status = {
  failed: <span className="fail-color">失败</span>,
  successed: "完成"
};

export default class AnalyseProject extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRowKeys: "", //keys
      pageSize: 10, //每页10
      page: 1, //第几页
      total: 0, //总数
      checked: false, //删除
      loading: false, //加载
      data: [], //表格数据
      order: null, //排序
      filed: null, //哪个字段排序
      nodata: false //无数据状态
    };
  }

  componentDidMount() {
    // this.plotprojectFn();
  }

  // 绘图项目
  plotprojectFn = () => {
    this.setState({
      loading: true
    });

    var params = {
      page_size: this.state.pageSize,
      page: this.state.page
    };
    if (this.state.order) {
      params.order_regulation = this.state.order;
    }
    if (this.state.filed) {
      params.order_fileds = this.state.filed;
    }
    handleFetchGet(
      `${api.plotproject}?page=${params.page}&page_size=${params.page_size}`,
      params
    )
      .then(res => {
        var data = [];
        res.data.results.forEach((val, index) => {
          data.push({
            key: val.plot_project_id,
            plot_project_id: val.plot_project_id,
            plot_name: val.plot_type.plot_name,
            plot_class: val.plot_type.plot_class,
            plot_project_starttime: val.plot_project_starttime,
            plot_project_endtime: val.plot_project_endtime,
            plot_project_state: status[val.plot_project_state]
          });
        });
        this.setState({
          loading: false,
          total: res.data.count,
          data: data,
          nodata: data.length ? false : true
        });
      })
      .catch(err => {});
  };

  // 删除checkbox
  checkedFn = e => {
    this.setState({
      checked: e.target.checked,
      selectedRowKeys: e.target.checked
        ? this.state.data.map((item, index) => item.key)
        : ""
    });
  };

  // selectedRowKeys
  onSelectChange = (selectedRowKeys, selectedRows) => {
    this.setState({
      selectedRowKeys: selectedRowKeys,
      checked: selectedRowKeys.length ? true : false
    });
  };

  //翻页
  pageNumChange = (page, pageSize) => {
    this.setState({
      page: page,
      pageSize: pageSize
    });
  };

  // 改变每页数据条数
  pageSizeFn = (current, size) => {
    this.setState({
      page: current,
      pageSize: size
    });
  };
  //排序
  handleTableChange = (pagination, filters, sorter) => {
    if (sorter.field) {
      this.setState(
        {
          filed: sorter.field,
          order: sorter.order === "descend" ? "desc" : "asc "
        },
        () => {
          this.plotprojectFn();
        }
      );
    } else {
      this.setState(
        {
          filed: null,
          order: null
        },
        () => {
          this.plotprojectFn();
        }
      );
    }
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
          <Table
            onRow={(record, index) => {
              return {
                onClick: e => {}
              };
            }}
            rowSelection={rowSelection}
            columns={columns}
            dataSource={this.state.data}
            loading={this.state.loading}
            onChange={this.handleTableChange}
            pagination={{
              simple: false,
              total: this.state.total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: count => {
                return (
                  "共有 " + count + " 条，每页 " + this.state.pageSize + " 条"
                );
              },
              onChange: this.pageNumChange,
              onShowSizeChange: this.pageSizeFn
            }}
            className="hide"
            // className={`${this.state.data.length ? ' show': ' hide'}`}
          />
          {/* <div className={`delete${this.state.data.length ? ' show-flex': ' hide'}`}>
                        <Checkbox 
                        className="delete-item1"
                        indeterminate={this.state.data.length !== this.state.selectedRowKeys.length && this.state.selectedRowKeys.length !== 0}
                        checked={this.state.data.length === this.state.selectedRowKeys.length} 
                        onChange={this.checkedFn} />
                        <div className={`delete-item2${this.state.checked ? ' delete-item2--acitve': ' delete-item2--gray'}`}>删除</div>
                    </div> */}
          <div
            className="nodata show-flex"
            // className={`nodata${this.state.nodata ? " show-flex" : " hide"}`}
          >
            <div className="nodata-item">
              <img
                src={require("../../../image/analysis-nodata.png")}
                className="nodata-item-img"
                alt=""
              />
              <div className="nodata-item-txt">暂无记录</div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
