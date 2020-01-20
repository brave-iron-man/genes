import React, { Component, Fragment } from "react";
import { Table, Checkbox, ConfigProvider, message, Icon } from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import { handleFetchGet, handleFetchPatch } from "../../../request/request";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
const colorStatus = params => {
  let obj = {};
  if (params === "success") {
    obj = {
      class: "project-success",
      icon: "check-circle"
    };
  } else if (params === "going") {
    obj = {
      class: "project-going",
      icon: ""
    };
  } else if (params === "wait") {
    obj = {
      class: "project-wait",
      icon: "clock-circle"
    };
  } else {
    obj = {
      class: "project-fail",
      icon: "close-circle"
    };
  }
  return obj;
};
const columns = [
  {
    title: "项目编号",
    dataIndex: "project_id",
    fixed: "left"
    // sorter: true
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
    title: "产品类型",
    dataIndex: "product_type"
    // sorter: true
  },
  {
    title: "项目名称",
    dataIndex: "project_name"
  },
  {
    title: "上传路径",
    dataIndex: "upload_path"
  },
  {
    title: "用户名",
    dataIndex: "user"
  },
  {
    title: "邮箱",
    dataIndex: "email"
  },
  {
    title: "技术支持",
    dataIndex: "tec_support"
  },
  {
    title: "创建时间",
    dataIndex: "create_time"
  },
  {
    title: "释放时间",
    dataIndex: "release_time"
  },
  {
    title: "释放目录",
    dataIndex: "release_dir"
  },
  {
    title: "运营审核人",
    dataIndex: "operation_auditor"
  },
  {
    title: "审核状态",
    dataIndex: "review_status"
  },
  {
    title: "释放状态",
    dataIndex: "release_status"
  },
  {
    title: "运营备注",
    dataIndex: "operation_note"
  },
  {
    title: "技术备注",
    dataIndex: "technical_note"
  },
  {
    title: "操作",
    dataIndex: "operate",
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
          project_id: "项目编号",
          contract_no: "合同编号",
          opening_num: "开题单号",
          product_type: "产品类型",
          project_name: "项目名称",
          upload_path: "上传路径",
          user: "用户名",
          email: "邮箱",
          tec_support: "技术支持",
          create_time: "创建时间",
          release_time: "释放时间",
          release_dir: "释放目录",
          operation_auditor: "运营审核人",
          review_status: (
            <span className={`${colorStatus("success").class}`}>
              <Icon type={colorStatus("success").icon} />
              审核状态
            </span>
          ),
          release_status: (
            <span className={`${colorStatus("success").class}`}>释放状态</span>
          ),
          operation_note: "运营备注",
          technical_note: "技术备注",
          operate: (
            <span className="release">
              <a className="editor">编辑</a>
              <span className="vertical">|</span>
              <a className="release-active">释放</a>
            </span>
          )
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
  handleSave = row => {
    const newData = [...this.state.data];
    const index = newData.findIndex(item => row.key === item.key);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row
    });
    this.setState({ data: newData });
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
      <Fragment>
        <div
          className="content"
          style={{
            position: "absolute",
            width: "100%",
            height: "auto",
            marginBottom: 30
          }}
        >
          <ConfigProvider locale={locale}>
            <Table
              rowClassName={() => "editable-row"}
              scroll={{ x: "100%" }}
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
              style={{
                paddingLeft: 30,
                paddingRight: 30,
                // marginBottom: 30,
                background: "#fff"
              }}
              className="manage-table"
              // className={`${this.state.data.length ? " show" : " hide"}`}
            />
          </ConfigProvider>
          <div
            style={{ paddingLeft: 27 }}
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
            <div className="delete-item2 delete-item3 linear-gradient-btn-hover">
              添加项目
            </div>
          </div>
        </div>
      </Fragment>
    );
  }
}
