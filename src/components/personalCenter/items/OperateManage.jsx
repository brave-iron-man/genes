import React, { Component, Fragment } from "react";
import {
  Table,
  Checkbox,
  ConfigProvider,
  message,
  Icon,
  Popconfirm
} from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import {
  handleFetchGet,
  handleFetchPatch,
  handleFetchPost
} from "../../../request/request";
import FilterComponent from "../../common/FilterComponent";
import { colorStatus } from "../../../utils/utils";
import { history } from "../../../App";
import api from "../../../fetch/manageApi";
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

export default class OperateMange extends Component {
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
    this.operatorList();
  }

  dataFn = data => {
    let arr = [];
    data.length &&
      data.forEach((item, index) => {
        arr.push({
          key: item.project_id,
          project_id: item.project_id,
          contract_no: item.contract_id,
          opening_num: item.iproject_id,
          product_type: item.product_class,
          project_name: item.project_name,
          user: item.project_user,
          email: item.email,
          tec_support: item.tech_support,
          create_time: item.project_createtime,
          release_time: item.release_time ? item.release_time : "--",
          release_dir: item.release_dir ? item.release_dir : "--",
          operation_auditor: item.operator ? item.operator : "--",
          release_state: item.release_state,
          review_status: (
            <span className={`${colorStatus(item.check_state).class}`}>
              <Icon
                type={colorStatus(item.check_state).icon}
                style={{ marginRight: 2 }}
              />
              {item.check_state}
            </span>
          ),
          release_status: (
            <span className={`${colorStatus(item.release_state).class}`}>
              {item.release_state}
            </span>
          ),
          operation_note: item.operator_note ? item.operator_note : "--",
          technical_note: item.tech_note ? item.tech_note : "--",
          operate: (
            <span>
              <a className="editor" onClick={() => this.editor(item)}>
                编辑
              </a>
              <span className="vertical">|</span>
              <Popconfirm
                placement="top"
                title="确定要释放吗？"
                okText="确定"
                cancelText="取消"
                disabled={
                  item.check_state === "通过" &&
                  (item.release_state === "待释放" ||
                    item.release_state === "释放失败")
                    ? false
                    : true
                }
                onConfirm={() => {
                  // if (
                  //   !(
                  //     item.check_state === "通过" &&
                  //     (item.release_state === "释放失败" ||
                  //       item.release_state === "待释放")
                  //   )
                  // )
                  //   return;
                  this.release({
                    project_id: item.project_id,
                    username: item.project_user
                  });
                }}
              >
                <a
                  className={`${
                    item.check_state === "通过" &&
                    (item.release_state === "待释放" ||
                      item.release_state === "释放失败")
                      ? "release-active"
                      : "release"
                  }`}
                  // onClick={() => {
                  //   if (
                  //     !(
                  //       item.check_state === "通过" &&
                  //       (item.release_state === "释放失败" ||
                  //         item.release_state === "待释放")
                  //     )
                  //   )
                  //     return;
                  //   this.release({
                  //     project_id: item.project_id,
                  //     username: item.project_user
                  //   });
                  // }}
                >
                  释放
                </a>
              </Popconfirm>
            </span>
          )
        });
      });
    this.setState({
      data: arr,
      checked: false,
      loading: false,
      selectedRowKeys: []
    });
  };

  // 获取项目
  operatorList = () => {
    this.setState({
      loading: true
    });
    handleFetchGet(api.operator_list)
      .then(res => {
        this.setState({
          total: res.data.count
        });
        this.props.operateFn(res.data.count ? 2 : 1);
        this.dataFn(res.data.results);
      })
      .catch(err => {});
  };

  // operateChange = (pagination, filters, sorter) => {
  //   this.operatorList({
  //     page: pagination.current,
  //     pageSize: pagination.pageSize
  //   });
  // };

  // 编辑
  editor = params => {
    history.push({
      pathname: "/backend/itemWrap/newproject",
      state: {
        ...params,
        type: "editor",
        bread: ["项目中心", "项目管理", "编辑项目"]
      }
    });
  };

  // 释放
  release = obj => {
    handleFetchPost(api.release, {
      ...obj
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.operatorList();
        } else {
          message.error(res.data.message);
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

  // 选中checkbox
  checkedFn = e => {
    this.setState({
      checked: e.target.checked,
      selectedRowKeys: e.target.checked
        ? this.state.data.map(item => {
            if (item.release_state !== "释放中") {
              return item.key;
            }
          })
        : []
    });
  };

  // 删除项目
  delete = () => {
    if (!this.state.selectedRowKeys.length) return;
    this.setState({
      loading: true
    });
    handleFetchPatch(api.delpro, {
      pro_list: this.state.selectedRowKeys
    })
      .then(res => {
        if (res.data.code === 2000) {
          // message.success("删除成功！");
          this.operatorList();
        } else {
          message.error("删除失败！");
          this.setState({
            loading: false
          });
        }
      })
      .catch(err => {});
  };

  render() {
    // 设置rowSelection
    const rowSelection = {
      onChange: this.onSelectChange,
      getCheckboxProps: record => ({
        disabled: record.release_state === "释放中",
        release_state: record.release_state
      }),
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
          <div className="operate">
            <div
              className="operatep-item1 linear-gradient-btn-hover"
              onClick={() =>
                history.push({
                  pathname: "/backend/itemWrap/newproject",
                  state: {
                    type: "new",
                    bread: ["项目中心", "项目管理", "新建项目"]
                  }
                })
              }
            >
              添加项目
            </div>
            {/* <FilterComponent /> */}
          </div>

          <ConfigProvider locale={locale}>
            <Table
              // rowClassName={() => "editable-row"}
              scroll={{ x: "100%" }}
              rowSelection={rowSelection}
              columns={columns}
              dataSource={this.state.data}
              loading={this.state.loading}
              pagination={false}
              // onChange={this.operateChange}
              pagination={{
                total: this.state.total,
                // showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => {
                  return "共有 " + total + " 条，每页 " + range[1] + " 条";
                }
              }}
              style={{
                paddingLeft: 30,
                paddingRight: 30,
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
            <Popconfirm
              title="确定要删除吗？"
              cancelText="取消"
              okText="确定"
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
        </div>
      </Fragment>
    );
  }
}
